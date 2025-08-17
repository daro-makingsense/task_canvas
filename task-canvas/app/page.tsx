'use client'

import { useEffect, useState } from 'react'
import { MainLayout } from '@/components/layout/MainLayout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useApp } from '@/lib/contexts/AppContext'
import { Task, User, Novelty, DayOfWeek } from '@/types'
import { format, startOfWeek, addDays, isWithinInterval, parseISO, isSameDay, addWeeks, subWeeks } from 'date-fns'
import { es } from 'date-fns/locale'
import { ChevronLeft, ChevronRight, AlertCircle } from 'lucide-react'
import { DndContext, DragEndEvent, DragOverlay, DragStartEvent } from '@dnd-kit/core'
import { useDraggable, useDroppable } from '@dnd-kit/core'
import { CSS } from '@dnd-kit/utilities'
import { cn } from '@/lib/utils'

const weekDays: DayOfWeek[] = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday']
const weekDayLabels = {
  monday: 'Lunes',
  tuesday: 'Martes',
  wednesday: 'Miércoles',
  thursday: 'Jueves',
  friday: 'Viernes'
}

interface TaskCardProps {
  task: Task
  user: User
  isDragging?: boolean
}

function TaskCard({ task, user, isDragging = false }: TaskCardProps) {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id: task.id,
    data: { task, user }
  })

  const style = transform ? {
    transform: CSS.Translate.toString(transform),
  } : undefined

  const priorityColors = {
    low: 'bg-blue-100 text-blue-800',
    medium: 'bg-yellow-100 text-yellow-800',
    high: 'bg-orange-100 text-orange-800',
    urgent: 'bg-red-100 text-red-800'
  }

  const statusColors = {
    'todo': 'border-gray-300',
    'in-progress': 'border-blue-500',
    'completed': 'border-green-500',
    'cancelled': 'border-red-500'
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={cn(
        "p-3 rounded-lg border-2 bg-white cursor-move transition-all",
        statusColors[task.status],
        isDragging && "opacity-50 shadow-lg"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1">
          <h4 className="font-medium text-sm line-clamp-2">{task.title}</h4>
          {task.description && (
            <p className="text-xs text-gray-600 mt-1 line-clamp-2">{task.description}</p>
          )}
        </div>
        <span className={cn(
          "px-2 py-1 rounded text-xs font-medium whitespace-nowrap",
          priorityColors[task.priority]
        )}>
          {task.priority}
        </span>
      </div>
      {task.schedule.startTime && (
        <div className="mt-2 text-xs text-gray-500">
          {task.schedule.startTime}
          {task.schedule.duration && ` (${task.schedule.duration} min)`}
        </div>
      )}
    </div>
  )
}

interface DayColumnProps {
  day: DayOfWeek
  date: Date
  tasks: Task[]
  users: User[]
}

function DayColumn({ day, date, tasks, users }: DayColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: `${day}-${format(date, 'yyyy-MM-dd')}`,
    data: { day, date }
  })

  const tasksByUser = users.reduce((acc, user) => {
    acc[user.id] = tasks.filter(task => task.assignedUserId === user.id)
    return acc
  }, {} as Record<string, Task[]>)

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "min-h-[400px] bg-gray-50 rounded-lg p-4 transition-colors",
        isOver && "bg-blue-50 ring-2 ring-blue-400"
      )}
    >
      <h3 className="font-semibold text-center mb-4">
        {weekDayLabels[day]}
        <span className="block text-sm font-normal text-gray-600">
          {format(date, 'd MMM', { locale: es })}
        </span>
      </h3>
      
      <div className="space-y-4">
        {users.map(user => {
          const userTasks = tasksByUser[user.id] || []
          const schedule = user.workSchedule[day]
          
          if (!schedule.isActive && userTasks.length === 0) return null
          
          return (
            <div key={user.id} className="space-y-2">
              <div 
                className="flex items-center gap-2 px-2 py-1 rounded"
                style={{ backgroundColor: `${user.identifierColor}20` }}
              >
                <div 
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: user.identifierColor }}
                />
                <span className="text-sm font-medium">{user.name}</span>
                {schedule.isActive && (
                  <span className="text-xs text-gray-500 ml-auto">
                    {schedule.isRemote ? '🏠' : '🏢'} {schedule.startTime}-{schedule.endTime}
                  </span>
                )}
              </div>
              
              <div className="space-y-2 pl-5">
                {userTasks.map(task => (
                  <TaskCard key={task.id} task={task} user={user} />
                ))}
                {userTasks.length === 0 && schedule.isActive && (
                  <div className="text-xs text-gray-400 italic p-2">
                    Sin tareas asignadas
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default function AgendaPage() {
  const { users, tasks, novelties, fetchUsers, fetchTasks, fetchNovelties, updateTask, authUser } = useApp()
  const [currentWeek, setCurrentWeek] = useState(new Date())
  const [activeId, setActiveId] = useState<string | null>(null)
  const [draggedTask, setDraggedTask] = useState<{ task: Task; user: User } | null>(null)
  
  const weekStart = startOfWeek(currentWeek, { weekStartsOn: 1 })
  const weekEnd = addDays(weekStart, 4)
  
  useEffect(() => {
    fetchUsers()
    fetchTasks()
    fetchNovelties()
  }, [fetchUsers, fetchTasks, fetchNovelties])
  
  // Filter active novelties for current week
  const activeNovelties = novelties.filter(novelty => {
    const startDate = parseISO(novelty.startDate)
    const endDate = parseISO(novelty.endDate)
    return isWithinInterval(weekStart, { start: startDate, end: endDate }) ||
           isWithinInterval(weekEnd, { start: startDate, end: endDate })
  })
  
  // Get tasks for each day
  const getTasksForDay = (day: DayOfWeek, date: Date) => {
    return tasks.filter(task => {
      // Recurring tasks
      if (task.schedule.type === 'recurring' && task.schedule.recurringDays?.includes(day)) {
        return task.status !== 'completed' && task.status !== 'cancelled'
      }
      
      // Specific date tasks
      if (task.schedule.type === 'specific' && task.schedule.specificDate) {
        const taskDate = parseISO(task.schedule.specificDate)
        return isSameDay(taskDate, date)
      }
      
      // Pending tasks from previous week
      if (task.schedule.type === 'specific' && task.schedule.specificDate) {
        const taskDate = parseISO(task.schedule.specificDate)
        if (taskDate < weekStart && (task.status === 'todo' || task.status === 'in-progress')) {
          // Show on Monday
          return day === 'monday'
        }
      }
      
      return false
    })
  }
  
  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string)
    const data = event.active.data.current as { task: Task; user: User }
    setDraggedTask(data)
  }
  
  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event
    setActiveId(null)
    setDraggedTask(null)
    
    if (!over || !authUser || (authUser.role !== 'admin' && authUser.role !== 'owner')) return
    
    const taskData = active.data.current as { task: Task; user: User }
    const dropData = over.data.current as { day: DayOfWeek; date: Date }
    
    // Update task with new specific date
    await updateTask(taskData.task.id, {
      schedule: {
        type: 'specific',
        specificDate: format(dropData.date, 'yyyy-MM-dd'),
        startTime: taskData.task.schedule.startTime,
        duration: taskData.task.schedule.duration
      }
    })
  }
  
  const isAdmin = authUser?.role === 'admin' || authUser?.role === 'owner'
  
  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Agenda Semanal</h1>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setCurrentWeek(subWeeks(currentWeek, 1))}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="font-medium px-4">
              {format(weekStart, 'd MMM', { locale: es })} - {format(weekEnd, 'd MMM yyyy', { locale: es })}
            </span>
            <Button
              variant="outline"
              size="icon"
              onClick={() => setCurrentWeek(addWeeks(currentWeek, 1))}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
        
        {/* Active Novelties */}
        {activeNovelties.length > 0 && (
          <Card className="border-orange-200 bg-orange-50">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-orange-600" />
                Novedades Activas
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {activeNovelties.map(novelty => (
                  <div key={novelty.id} className="p-3 bg-white rounded-lg">
                    <h4 className="font-medium">{novelty.title}</h4>
                    {novelty.description && (
                      <p className="text-sm text-gray-600 mt-1">{novelty.description}</p>
                    )}
                    <p className="text-xs text-gray-500 mt-2">
                      Válido del {format(parseISO(novelty.startDate), 'd MMM', { locale: es })} al{' '}
                      {format(parseISO(novelty.endDate), 'd MMM', { locale: es })}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
        
        {/* Weekly Grid */}
        <DndContext
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {weekDays.map((day, index) => {
              const date = addDays(weekStart, index)
              const dayTasks = getTasksForDay(day, date)
              
              return (
                <DayColumn
                  key={day}
                  day={day}
                  date={date}
                  tasks={dayTasks}
                  users={users}
                />
              )
            })}
          </div>
          
          <DragOverlay>
            {activeId && draggedTask && (
              <TaskCard
                task={draggedTask.task}
                user={draggedTask.user}
                isDragging
              />
            )}
          </DragOverlay>
        </DndContext>
        
        {!isAdmin && (
          <p className="text-sm text-muted-foreground text-center mt-4">
            Solo los administradores pueden mover tareas entre días
          </p>
        )}
      </div>
    </MainLayout>
  )
}
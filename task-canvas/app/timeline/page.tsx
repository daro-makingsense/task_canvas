'use client'

import { useEffect, useState } from 'react'
import { MainLayout } from '@/components/layout/MainLayout'
import { Button } from '@/components/ui/button'
import { useApp } from '@/lib/contexts/AppContext'
import { Task, User, DayOfWeek } from '@/types'
import { format, parseISO, isSameDay, addDays, subDays, getDay } from 'date-fns'
import { es } from 'date-fns/locale'
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react'
import { cn } from '@/lib/utils'

const dayOfWeekMap: Record<number, DayOfWeek> = {
  0: 'sunday',
  1: 'monday',
  2: 'tuesday',
  3: 'wednesday',
  4: 'thursday',
  5: 'friday',
  6: 'saturday'
}

const hours = Array.from({ length: 24 }, (_, i) => i)

interface TimelineTaskProps {
  task: Task
  hourHeight: number
  startHour: number
}

function TimelineTask({ task, hourHeight, startHour }: TimelineTaskProps) {
  if (!task.schedule.startTime) {
    return (
      <div className="p-2 mb-1 bg-gray-100 rounded text-xs">
        <div className="font-medium line-clamp-1">{task.title}</div>
      </div>
    )
  }

  const [taskHour, taskMinute] = task.schedule.startTime.split(':').map(Number)
  const duration = task.schedule.duration || 60
  const topOffset = ((taskHour - startHour) + (taskMinute / 60)) * hourHeight
  const height = (duration / 60) * hourHeight

  const priorityColors = {
    low: 'bg-blue-200 border-blue-400',
    medium: 'bg-yellow-200 border-yellow-400',
    high: 'bg-orange-200 border-orange-400',
    urgent: 'bg-red-200 border-red-400'
  }

  return (
    <div
      className={cn(
        "absolute left-0 right-0 mx-1 p-2 rounded border-2 overflow-hidden",
        priorityColors[task.priority]
      )}
      style={{
        top: `${topOffset}px`,
        height: `${height}px`,
        minHeight: '40px'
      }}
    >
      <div className="text-xs font-medium line-clamp-1">{task.title}</div>
      <div className="text-xs opacity-75">
        {task.schedule.startTime} ({duration} min)
      </div>
    </div>
  )
}

interface UserColumnProps {
  user: User
  tasks: Task[]
  daySchedule: any
  hourHeight: number
  startHour: number
  endHour: number
}

function UserColumn({ user, tasks, daySchedule, hourHeight, startHour, endHour }: UserColumnProps) {
  const scheduleStart = daySchedule.startTime ? parseInt(daySchedule.startTime.split(':')[0]) : 0
  const scheduleEnd = daySchedule.endTime ? parseInt(daySchedule.endTime.split(':')[0]) : 0

  const timedTasks = tasks.filter(t => t.schedule.startTime)
  const untimedTasks = tasks.filter(t => !t.schedule.startTime)

  return (
    <div className="flex-1 relative border-r last:border-r-0">
      {/* Header */}
      <div 
        className="sticky top-0 bg-white z-10 p-3 border-b text-center"
        style={{ backgroundColor: `${user.identifierColor}15` }}
      >
        <div 
          className="w-3 h-3 rounded-full mx-auto mb-1"
          style={{ backgroundColor: user.identifierColor }}
        />
        <div className="font-medium text-sm">{user.name}</div>
        {daySchedule.isActive && (
          <div className="text-xs text-gray-600 mt-1">
            {daySchedule.isRemote ? '🏠' : '🏢'} {daySchedule.startTime}-{daySchedule.endTime}
          </div>
        )}
      </div>

      {/* Schedule block */}
      {daySchedule.isActive && scheduleStart >= startHour && scheduleEnd <= endHour && (
        <div
          className="absolute left-0 right-0 opacity-10"
          style={{
            top: `${(scheduleStart - startHour) * hourHeight}px`,
            height: `${(scheduleEnd - scheduleStart) * hourHeight}px`,
            backgroundColor: user.identifierColor
          }}
        />
      )}

      {/* Untimed tasks in schedule block */}
      {daySchedule.isActive && untimedTasks.length > 0 && (
        <div
          className="absolute left-0 right-0 p-2 space-y-1"
          style={{
            top: `${(scheduleStart - startHour) * hourHeight}px`,
          }}
        >
          {untimedTasks.map(task => (
            <TimelineTask
              key={task.id}
              task={task}
              hourHeight={hourHeight}
              startHour={startHour}
            />
          ))}
        </div>
      )}

      {/* Timed tasks */}
      {timedTasks.map(task => (
        <TimelineTask
          key={task.id}
          task={task}
          hourHeight={hourHeight}
          startHour={startHour}
        />
      ))}
    </div>
  )
}

export default function TimelinePage() {
  const { users, tasks, fetchUsers, fetchTasks } = useApp()
  const [currentDate, setCurrentDate] = useState(new Date())
  const [showDatePicker, setShowDatePicker] = useState(false)
  
  const dayOfWeek = dayOfWeekMap[getDay(currentDate)]
  const hourHeight = 60 // pixels per hour
  
  useEffect(() => {
    fetchUsers()
    fetchTasks()
  }, [fetchUsers, fetchTasks])

  // Get tasks for current day
  const dayTasks = tasks.filter(task => {
    if (task.schedule.type === 'recurring' && task.schedule.recurringDays?.includes(dayOfWeek)) {
      return task.status !== 'completed' && task.status !== 'cancelled'
    }
    
    if (task.schedule.type === 'specific' && task.schedule.specificDate) {
      return isSameDay(parseISO(task.schedule.specificDate), currentDate)
    }
    
    return false
  })

  // Get active users for the day
  const activeUsers = users.filter(user => {
    const schedule = user.workSchedule[dayOfWeek]
    const userTasks = dayTasks.filter(t => t.assignedUserId === user.id)
    return schedule.isActive || userTasks.length > 0
  })

  // Calculate active hours range
  let startHour = 24
  let endHour = 0

  activeUsers.forEach(user => {
    const schedule = user.workSchedule[dayOfWeek]
    if (schedule.isActive && schedule.startTime) {
      const scheduleStart = parseInt(schedule.startTime.split(':')[0])
      const scheduleEnd = parseInt(schedule.endTime.split(':')[0])
      startHour = Math.min(startHour, scheduleStart)
      endHour = Math.max(endHour, scheduleEnd)
    }
  })

  dayTasks.forEach(task => {
    if (task.schedule.startTime) {
      const taskHour = parseInt(task.schedule.startTime.split(':')[0])
      const duration = task.schedule.duration || 60
      const taskEndHour = Math.ceil(taskHour + duration / 60)
      startHour = Math.min(startHour, taskHour)
      endHour = Math.max(endHour, taskEndHour)
    }
  })

  // Add padding
  startHour = Math.max(0, startHour - 1)
  endHour = Math.min(24, endHour + 1)

  const visibleHours = hours.slice(startHour, endHour)

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Timeline Diario</h1>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setCurrentDate(subDays(currentDate, 1))}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            
            <div className="relative">
              <Button
                variant="outline"
                className="min-w-[200px]"
                onClick={() => setShowDatePicker(!showDatePicker)}
              >
                <Calendar className="h-4 w-4 mr-2" />
                {format(currentDate, 'EEEE, d MMMM yyyy', { locale: es })}
              </Button>
              
              {showDatePicker && (
                <input
                  type="date"
                  className="absolute top-full left-0 mt-2 p-2 border rounded"
                  value={format(currentDate, 'yyyy-MM-dd')}
                  onChange={(e) => {
                    setCurrentDate(parseISO(e.target.value))
                    setShowDatePicker(false)
                  }}
                />
              )}
            </div>
            
            <Button
              variant="outline"
              size="icon"
              onClick={() => setCurrentDate(addDays(currentDate, 1))}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
            
            <Button
              variant="outline"
              onClick={() => setCurrentDate(new Date())}
            >
              Hoy
            </Button>
          </div>
        </div>

        {/* Timeline */}
        <div className="border rounded-lg overflow-hidden">
          <div className="flex">
            {/* Time column */}
            <div className="w-20 border-r bg-gray-50">
              <div className="sticky top-0 bg-white z-10 p-3 border-b text-center font-medium">
                Hora
              </div>
              {visibleHours.map(hour => (
                <div
                  key={hour}
                  className="border-b text-center text-sm text-gray-600"
                  style={{ height: `${hourHeight}px`, lineHeight: `${hourHeight}px` }}
                >
                  {hour.toString().padStart(2, '0')}:00
                </div>
              ))}
            </div>

            {/* User columns */}
            <div className="flex-1 flex">
              {activeUsers.length > 0 ? (
                activeUsers.map(user => {
                  const userTasks = dayTasks.filter(t => t.assignedUserId === user.id)
                  const schedule = user.workSchedule[dayOfWeek]
                  
                  return (
                    <UserColumn
                      key={user.id}
                      user={user}
                      tasks={userTasks}
                      daySchedule={schedule}
                      hourHeight={hourHeight}
                      startHour={startHour}
                      endHour={endHour}
                    />
                  )
                })
              ) : (
                <div className="flex-1 flex items-center justify-center py-20 text-gray-500">
                  No hay actividad programada para este día
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="text-sm text-muted-foreground">
          <p>💡 Mostrando horas activas desde las {startHour}:00 hasta las {endHour}:00</p>
          <p>Las tareas sin hora específica se muestran al inicio del horario laboral del usuario.</p>
        </div>
      </div>
    </MainLayout>
  )
}
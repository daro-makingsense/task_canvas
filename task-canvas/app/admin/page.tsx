'use client'

import { useEffect, useState } from 'react'
import { MainLayout } from '@/components/layout/MainLayout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { useApp } from '@/lib/contexts/AppContext'
import { CreateTaskForm, DayOfWeek, TaskPriority } from '@/types'
import { format } from 'date-fns'
import { Plus, Save } from 'lucide-react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'

const taskSchema = z.object({
  title: z.string().min(1, 'El título es requerido'),
  description: z.string().optional(),
  assignedUserId: z.string().min(1, 'Debes asignar un usuario'),
  priority: z.enum(['low', 'medium', 'high', 'urgent']),
  scheduleType: z.enum(['recurring', 'specific']),
  recurringDays: z.array(z.enum(['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'])).optional(),
  specificDate: z.string().optional(),
  startTime: z.string().optional(),
  duration: z.number().min(15).max(480).optional(),
}).refine((data) => {
  if (data.scheduleType === 'recurring' && (!data.recurringDays || data.recurringDays.length === 0)) {
    return false
  }
  if (data.scheduleType === 'specific' && !data.specificDate) {
    return false
  }
  return true
}, {
  message: "Debes seleccionar días para tareas recurrentes o una fecha para tareas específicas",
  path: ["scheduleType"],
})

type TaskFormData = z.infer<typeof taskSchema>

const weekDays: { value: DayOfWeek; label: string }[] = [
  { value: 'monday', label: 'Lunes' },
  { value: 'tuesday', label: 'Martes' },
  { value: 'wednesday', label: 'Miércoles' },
  { value: 'thursday', label: 'Jueves' },
  { value: 'friday', label: 'Viernes' },
  { value: 'saturday', label: 'Sábado' },
  { value: 'sunday', label: 'Domingo' },
]

const priorities: { value: TaskPriority; label: string; color: string }[] = [
  { value: 'low', label: 'Baja', color: 'text-blue-600' },
  { value: 'medium', label: 'Media', color: 'text-yellow-600' },
  { value: 'high', label: 'Alta', color: 'text-orange-600' },
  { value: 'urgent', label: 'Urgente', color: 'text-red-600' },
]

export default function AdminPage() {
  const { users, fetchUsers, createTask, authUser } = useApp()
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  const {
    register,
    control,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<TaskFormData>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: '',
      description: '',
      assignedUserId: '',
      priority: 'medium',
      scheduleType: 'specific',
      recurringDays: [],
      specificDate: format(new Date(), 'yyyy-MM-dd'),
      startTime: '',
      duration: 60,
    }
  })
  
  const scheduleType = watch('scheduleType')
  
  useEffect(() => {
    fetchUsers()
  }, [fetchUsers])
  
  const onSubmit = async (data: TaskFormData) => {
    if (!authUser) return
    
    setIsSubmitting(true)
    try {
      await createTask({
        title: data.title,
        description: data.description,
        assignedUserId: data.assignedUserId,
        priority: data.priority,
        status: 'todo',
        schedule: {
          type: data.scheduleType,
          recurringDays: data.scheduleType === 'recurring' ? data.recurringDays : undefined,
          specificDate: data.scheduleType === 'specific' ? data.specificDate : undefined,
          startTime: data.startTime,
          duration: data.duration,
        },
        createdBy: authUser.id,
      })
      
      // Reset form after successful creation
      reset()
      alert('Tarea creada exitosamente')
    } catch (error) {
      console.error('Error creating task:', error)
      alert('Error al crear la tarea')
    } finally {
      setIsSubmitting(false)
    }
  }
  
  if (authUser?.role !== 'admin' && authUser?.role !== 'owner') {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <Card>
            <CardContent className="p-10">
              <p className="text-muted-foreground">No tienes permisos para acceder a esta sección.</p>
            </CardContent>
          </Card>
        </div>
      </MainLayout>
    )
  }
  
  return (
    <MainLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Administración</h1>
          <p className="text-muted-foreground">Panel de administración para crear nuevas tareas</p>
        </div>
        
        <Card>
          <CardHeader>
            <CardTitle>Crear Nueva Tarea</CardTitle>
            <CardDescription>
              Complete el formulario para crear una nueva tarea y asignarla a un usuario
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Title */}
              <div className="space-y-2">
                <Label htmlFor="title">Título de la tarea *</Label>
                <Input
                  id="title"
                  {...register('title')}
                  placeholder="Ej: Revisar informes mensuales"
                />
                {errors.title && (
                  <p className="text-sm text-red-600">{errors.title.message}</p>
                )}
              </div>
              
              {/* Description */}
              <div className="space-y-2">
                <Label htmlFor="description">Descripción</Label>
                <Textarea
                  id="description"
                  {...register('description')}
                  placeholder="Descripción detallada de la tarea (opcional)"
                  rows={3}
                />
              </div>
              
              {/* User Assignment */}
              <div className="space-y-2">
                <Label htmlFor="assignedUserId">Asignar a *</Label>
                <Controller
                  name="assignedUserId"
                  control={control}
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecciona un usuario" />
                      </SelectTrigger>
                      <SelectContent>
                        {users.map(user => (
                          <SelectItem key={user.id} value={user.id}>
                            <div className="flex items-center gap-2">
                              <div 
                                className="w-3 h-3 rounded-full"
                                style={{ backgroundColor: user.identifierColor }}
                              />
                              {user.name} - {user.jobPositions[0]?.title || 'Sin cargo'}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.assignedUserId && (
                  <p className="text-sm text-red-600">{errors.assignedUserId.message}</p>
                )}
              </div>
              
              {/* Priority */}
              <div className="space-y-2">
                <Label htmlFor="priority">Prioridad</Label>
                <Controller
                  name="priority"
                  control={control}
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {priorities.map(priority => (
                          <SelectItem key={priority.value} value={priority.value}>
                            <span className={priority.color}>{priority.label}</span>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
              
              {/* Schedule Type */}
              <div className="space-y-2">
                <Label>Tipo de programación</Label>
                <Controller
                  name="scheduleType"
                  control={control}
                  render={({ field }) => (
                    <div className="flex gap-4">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          value="specific"
                          checked={field.value === 'specific'}
                          onChange={() => field.onChange('specific')}
                          className="w-4 h-4"
                        />
                        <span>Fecha específica</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          value="recurring"
                          checked={field.value === 'recurring'}
                          onChange={() => field.onChange('recurring')}
                          className="w-4 h-4"
                        />
                        <span>Días recurrentes</span>
                      </label>
                    </div>
                  )}
                />
              </div>
              
              {/* Schedule Details */}
              {scheduleType === 'specific' ? (
                <div className="space-y-2">
                  <Label htmlFor="specificDate">Fecha específica *</Label>
                  <Input
                    id="specificDate"
                    type="date"
                    {...register('specificDate')}
                  />
                </div>
              ) : (
                <div className="space-y-2">
                  <Label>Días recurrentes *</Label>
                  <div className="grid grid-cols-2 gap-3">
                    <Controller
                      name="recurringDays"
                      control={control}
                      render={({ field }) => (
                        <>
                          {weekDays.map(day => (
                            <label key={day.value} className="flex items-center gap-2 cursor-pointer">
                              <Checkbox
                                checked={field.value?.includes(day.value)}
                                onCheckedChange={(checked) => {
                                  const current = field.value || []
                                  if (checked) {
                                    field.onChange([...current, day.value])
                                  } else {
                                    field.onChange(current.filter(d => d !== day.value))
                                  }
                                }}
                              />
                              <span className="text-sm">{day.label}</span>
                            </label>
                          ))}
                        </>
                      )}
                    />
                  </div>
                </div>
              )}
              
              {errors.scheduleType && (
                <p className="text-sm text-red-600">{errors.scheduleType.message}</p>
              )}
              
              {/* Time Details */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="startTime">Hora de inicio</Label>
                  <Input
                    id="startTime"
                    type="time"
                    {...register('startTime')}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="duration">Duración (minutos)</Label>
                  <Input
                    id="duration"
                    type="number"
                    min="15"
                    max="480"
                    step="15"
                    {...register('duration', { valueAsNumber: true })}
                  />
                </div>
              </div>
              
              {/* Submit Button */}
              <div className="flex justify-end gap-4 pt-4">
                <Button type="button" variant="outline" onClick={() => reset()}>
                  Limpiar
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>Creando...</>
                  ) : (
                    <>
                      <Save className="h-4 w-4 mr-2" />
                      Crear Tarea
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  )
}
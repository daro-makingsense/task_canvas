'use client'

import { useEffect, useState } from 'react'
import { MainLayout } from '@/components/layout/MainLayout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { useApp } from '@/lib/contexts/AppContext'
import { Novelty, CreateNoveltyForm } from '@/types'
import { format, parseISO, isAfter, isBefore, isToday, isWithinInterval } from 'date-fns'
import { es } from 'date-fns/locale'
import { Plus, Edit, Trash2, Calendar, AlertCircle } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'

const noveltySchema = z.object({
  title: z.string().min(1, 'El título es requerido'),
  description: z.string().optional(),
  startDate: z.string().min(1, 'La fecha de inicio es requerida'),
  endDate: z.string().min(1, 'La fecha de fin es requerida'),
}).refine((data) => {
  const start = new Date(data.startDate)
  const end = new Date(data.endDate)
  return end >= start
}, {
  message: "La fecha de fin debe ser posterior o igual a la fecha de inicio",
  path: ["endDate"],
})

type NoveltyFormData = z.infer<typeof noveltySchema>

interface NoveltyFormProps {
  novelty?: Novelty
  onSubmit: (data: NoveltyFormData) => Promise<void>
  onCancel: () => void
}

function NoveltyForm({ novelty, onSubmit, onCancel }: NoveltyFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<NoveltyFormData>({
    resolver: zodResolver(noveltySchema),
    defaultValues: {
      title: novelty?.title || '',
      description: novelty?.description || '',
      startDate: novelty?.startDate || format(new Date(), 'yyyy-MM-dd'),
      endDate: novelty?.endDate || format(new Date(), 'yyyy-MM-dd'),
    }
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="title">Título *</Label>
        <Input
          id="title"
          {...register('title')}
          placeholder="Título de la novedad"
        />
        {errors.title && (
          <p className="text-sm text-red-600">{errors.title.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Descripción</Label>
        <Textarea
          id="description"
          {...register('description')}
          placeholder="Descripción detallada (opcional)"
          rows={3}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="startDate">Fecha de inicio *</Label>
          <Input
            id="startDate"
            type="date"
            {...register('startDate')}
          />
          {errors.startDate && (
            <p className="text-sm text-red-600">{errors.startDate.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="endDate">Fecha de fin *</Label>
          <Input
            id="endDate"
            type="date"
            {...register('endDate')}
          />
          {errors.endDate && (
            <p className="text-sm text-red-600">{errors.endDate.message}</p>
          )}
        </div>
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Guardando...' : (novelty ? 'Actualizar' : 'Crear')}
        </Button>
      </DialogFooter>
    </form>
  )
}

export default function NovedadesPage() {
  const { novelties, fetchNovelties, createNovelty, updateNovelty, deleteNovelty, authUser } = useApp()
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [editingNovelty, setEditingNovelty] = useState<Novelty | null>(null)
  
  const isAdmin = authUser?.role === 'admin' || authUser?.role === 'owner'
  
  useEffect(() => {
    fetchNovelties()
  }, [fetchNovelties])

  const handleCreateNovelty = async (data: NoveltyFormData) => {
    if (!authUser) return
    
    await createNovelty({
      title: data.title,
      description: data.description,
      startDate: data.startDate,
      endDate: data.endDate,
      createdBy: authUser.id,
    })
    
    setIsCreateDialogOpen(false)
  }

  const handleUpdateNovelty = async (data: NoveltyFormData) => {
    if (!editingNovelty) return
    
    await updateNovelty(editingNovelty.id, {
      title: data.title,
      description: data.description,
      startDate: data.startDate,
      endDate: data.endDate,
    })
    
    setEditingNovelty(null)
  }

  const handleDeleteNovelty = async (id: string) => {
    if (confirm('¿Estás seguro de eliminar esta novedad?')) {
      await deleteNovelty(id)
    }
  }

  // Categorize novelties
  const activeNovelties = novelties.filter(n => {
    const now = new Date()
    const start = parseISO(n.startDate)
    const end = parseISO(n.endDate)
    return isWithinInterval(now, { start, end })
  })

  const upcomingNovelties = novelties.filter(n => {
    const start = parseISO(n.startDate)
    return isAfter(start, new Date())
  })

  const pastNovelties = novelties.filter(n => {
    const end = parseISO(n.endDate)
    return isBefore(end, new Date())
  })

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Novedades</h1>
            <p className="text-muted-foreground">Gestión de anuncios y comunicaciones importantes</p>
          </div>
          {isAdmin && (
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Nueva Novedad
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Crear Nueva Novedad</DialogTitle>
                  <DialogDescription>
                    Crea un anuncio que será visible durante el período especificado.
                  </DialogDescription>
                </DialogHeader>
                <NoveltyForm
                  onSubmit={handleCreateNovelty}
                  onCancel={() => setIsCreateDialogOpen(false)}
                />
              </DialogContent>
            </Dialog>
          )}
        </div>

        {/* Active Novelties */}
        {activeNovelties.length > 0 && (
          <div>
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-orange-600" />
              Novedades Activas
            </h2>
            <div className="grid gap-4">
              {activeNovelties.map(novelty => (
                <Card key={novelty.id} className="border-orange-200 bg-orange-50">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg">{novelty.title}</CardTitle>
                        <CardDescription>
                          <Calendar className="inline h-3 w-3 mr-1" />
                          {format(parseISO(novelty.startDate), 'd MMM', { locale: es })} - 
                          {format(parseISO(novelty.endDate), 'd MMM yyyy', { locale: es })}
                        </CardDescription>
                      </div>
                      {isAdmin && (
                        <div className="flex gap-2">
                          <Dialog open={editingNovelty?.id === novelty.id} onOpenChange={(open) => !open && setEditingNovelty(null)}>
                            <DialogTrigger asChild>
                              <Button size="icon" variant="ghost" onClick={() => setEditingNovelty(novelty)}>
                                <Edit className="h-4 w-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>Editar Novedad</DialogTitle>
                                <DialogDescription>
                                  Modifica los detalles de la novedad.
                                </DialogDescription>
                              </DialogHeader>
                              <NoveltyForm
                                novelty={novelty}
                                onSubmit={handleUpdateNovelty}
                                onCancel={() => setEditingNovelty(null)}
                              />
                            </DialogContent>
                          </Dialog>
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => handleDeleteNovelty(novelty.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </CardHeader>
                  {novelty.description && (
                    <CardContent>
                      <p className="text-sm">{novelty.description}</p>
                    </CardContent>
                  )}
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Upcoming Novelties */}
        {upcomingNovelties.length > 0 && (
          <div>
            <h2 className="text-xl font-semibold mb-4">Próximas Novedades</h2>
            <div className="grid gap-4">
              {upcomingNovelties.map(novelty => (
                <Card key={novelty.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg">{novelty.title}</CardTitle>
                        <CardDescription>
                          <Calendar className="inline h-3 w-3 mr-1" />
                          Inicia el {format(parseISO(novelty.startDate), 'd MMMM yyyy', { locale: es })}
                        </CardDescription>
                      </div>
                      {isAdmin && (
                        <div className="flex gap-2">
                          <Dialog open={editingNovelty?.id === novelty.id} onOpenChange={(open) => !open && setEditingNovelty(null)}>
                            <DialogTrigger asChild>
                              <Button size="icon" variant="ghost" onClick={() => setEditingNovelty(novelty)}>
                                <Edit className="h-4 w-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>Editar Novedad</DialogTitle>
                                <DialogDescription>
                                  Modifica los detalles de la novedad.
                                </DialogDescription>
                              </DialogHeader>
                              <NoveltyForm
                                novelty={novelty}
                                onSubmit={handleUpdateNovelty}
                                onCancel={() => setEditingNovelty(null)}
                              />
                            </DialogContent>
                          </Dialog>
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => handleDeleteNovelty(novelty.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </CardHeader>
                  {novelty.description && (
                    <CardContent>
                      <p className="text-sm text-muted-foreground">{novelty.description}</p>
                    </CardContent>
                  )}
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Past Novelties */}
        {pastNovelties.length > 0 && (
          <div>
            <h2 className="text-xl font-semibold mb-4 text-muted-foreground">Historial de Novedades</h2>
            <div className="grid gap-4">
              {pastNovelties.map(novelty => (
                <Card key={novelty.id} className="opacity-60">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg">{novelty.title}</CardTitle>
                        <CardDescription>
                          <Calendar className="inline h-3 w-3 mr-1" />
                          {format(parseISO(novelty.startDate), 'd MMM', { locale: es })} - 
                          {format(parseISO(novelty.endDate), 'd MMM yyyy', { locale: es })}
                        </CardDescription>
                      </div>
                      {isAdmin && (
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => handleDeleteNovelty(novelty.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </CardHeader>
                  {novelty.description && (
                    <CardContent>
                      <p className="text-sm text-muted-foreground">{novelty.description}</p>
                    </CardContent>
                  )}
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Empty state */}
        {novelties.length === 0 && (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-10">
              <AlertCircle className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No hay novedades creadas aún.</p>
              {isAdmin && (
                <Button
                  className="mt-4"
                  onClick={() => setIsCreateDialogOpen(true)}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Crear Primera Novedad
                </Button>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </MainLayout>
  )
}
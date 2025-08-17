'use client'

import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react'
import { User, Task, CalendarEvent, Case, Novelty, AuthUser } from '@/types'
import { createClient } from '@/lib/supabase/client'

interface AppContextType {
  // Auth state
  authUser: AuthUser | null
  setAuthUser: (user: AuthUser | null) => void
  
  // Users state
  users: User[]
  setUsers: (users: User[]) => void
  fetchUsers: () => Promise<void>
  
  // Tasks state
  tasks: Task[]
  setTasks: (tasks: Task[]) => void
  fetchTasks: () => Promise<void>
  createTask: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>
  updateTask: (id: string, updates: Partial<Task>) => Promise<void>
  deleteTask: (id: string) => Promise<void>
  
  // Calendar events state
  calendarEvents: CalendarEvent[]
  setCalendarEvents: (events: CalendarEvent[]) => void
  fetchCalendarEvents: () => Promise<void>
  
  // Cases state
  cases: Case[]
  setCases: (cases: Case[]) => void
  fetchCases: () => Promise<void>
  
  // Novelties state
  novelties: Novelty[]
  setNovelties: (novelties: Novelty[]) => void
  fetchNovelties: () => Promise<void>
  createNovelty: (novelty: Omit<Novelty, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>
  updateNovelty: (id: string, updates: Partial<Novelty>) => Promise<void>
  deleteNovelty: (id: string) => Promise<void>
  
  // Loading states
  loading: {
    users: boolean
    tasks: boolean
    calendarEvents: boolean
    cases: boolean
    novelties: boolean
  }
}

const AppContext = createContext<AppContextType | undefined>(undefined)

export function AppProvider({ children }: { children: ReactNode }) {
  const supabase = createClient()
  
  // State
  const [authUser, setAuthUser] = useState<AuthUser | null>(null)
  const [users, setUsers] = useState<User[]>([])
  const [tasks, setTasks] = useState<Task[]>([])
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>([])
  const [cases, setCases] = useState<Case[]>([])
  const [novelties, setNovelties] = useState<Novelty[]>([])
  const [loading, setLoading] = useState({
    users: false,
    tasks: false,
    calendarEvents: false,
    cases: false,
    novelties: false,
  })
  
  // Fetch functions
  const fetchUsers = useCallback(async () => {
    try {
      setLoading(prev => ({ ...prev, users: true }))
      const { data, error } = await supabase
        .from('users')
        .select(`
          *,
          job_positions (*),
          work_schedules (*),
          frequent_tasks (*)
        `)
      
      if (error) throw error
      
      // Transform the data to match our User type
      const transformedUsers: User[] = data?.map(user => ({
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        identifierColor: user.identifier_color,
        createdAt: user.created_at,
        updatedAt: user.updated_at,
        jobPositions: user.job_positions || [],
        frequentTasks: user.frequent_tasks?.map((ft: any) => ft.task_name) || [],
        workSchedule: {
          monday: user.work_schedules?.find((s: any) => s.day === 'monday') || { isActive: false, isRemote: false, startTime: '', endTime: '' },
          tuesday: user.work_schedules?.find((s: any) => s.day === 'tuesday') || { isActive: false, isRemote: false, startTime: '', endTime: '' },
          wednesday: user.work_schedules?.find((s: any) => s.day === 'wednesday') || { isActive: false, isRemote: false, startTime: '', endTime: '' },
          thursday: user.work_schedules?.find((s: any) => s.day === 'thursday') || { isActive: false, isRemote: false, startTime: '', endTime: '' },
          friday: user.work_schedules?.find((s: any) => s.day === 'friday') || { isActive: false, isRemote: false, startTime: '', endTime: '' },
          saturday: user.work_schedules?.find((s: any) => s.day === 'saturday') || { isActive: false, isRemote: false, startTime: '', endTime: '' },
          sunday: user.work_schedules?.find((s: any) => s.day === 'sunday') || { isActive: false, isRemote: false, startTime: '', endTime: '' },
        }
      })) || []
      
      setUsers(transformedUsers)
    } catch (error) {
      console.error('Error fetching users:', error)
    } finally {
      setLoading(prev => ({ ...prev, users: false }))
    }
  }, [supabase])
  
  const fetchTasks = useCallback(async () => {
    try {
      setLoading(prev => ({ ...prev, tasks: true }))
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .order('created_at', { ascending: false })
      
      if (error) throw error
      
      // Transform the data to match our Task type
      const transformedTasks: Task[] = data?.map(task => ({
        id: task.id,
        title: task.title,
        description: task.description,
        assignedUserId: task.assigned_user_id,
        priority: task.priority,
        status: task.status,
        schedule: {
          type: task.schedule_type,
          recurringDays: task.recurring_days,
          specificDate: task.specific_date,
          startTime: task.start_time,
          duration: task.duration,
        },
        createdBy: task.created_by,
        createdAt: task.created_at,
        updatedAt: task.updated_at,
        completedAt: task.completed_at,
      })) || []
      
      setTasks(transformedTasks)
    } catch (error) {
      console.error('Error fetching tasks:', error)
    } finally {
      setLoading(prev => ({ ...prev, tasks: false }))
    }
  }, [supabase])
  
  const createTask = useCallback(async (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      const { error } = await supabase
        .from('tasks')
        .insert({
          title: task.title,
          description: task.description,
          assigned_user_id: task.assignedUserId,
          priority: task.priority,
          status: task.status,
          schedule_type: task.schedule.type,
          recurring_days: task.schedule.recurringDays,
          specific_date: task.schedule.specificDate,
          start_time: task.schedule.startTime,
          duration: task.schedule.duration,
          created_by: task.createdBy,
        })
      
      if (error) throw error
      
      await fetchTasks()
    } catch (error) {
      console.error('Error creating task:', error)
      throw error
    }
  }, [supabase, fetchTasks])
  
  const updateTask = useCallback(async (id: string, updates: Partial<Task>) => {
    try {
      const updateData: any = {}
      
      if (updates.title !== undefined) updateData.title = updates.title
      if (updates.description !== undefined) updateData.description = updates.description
      if (updates.assignedUserId !== undefined) updateData.assigned_user_id = updates.assignedUserId
      if (updates.priority !== undefined) updateData.priority = updates.priority
      if (updates.status !== undefined) updateData.status = updates.status
      if (updates.completedAt !== undefined) updateData.completed_at = updates.completedAt
      
      if (updates.schedule) {
        if (updates.schedule.type !== undefined) updateData.schedule_type = updates.schedule.type
        if (updates.schedule.recurringDays !== undefined) updateData.recurring_days = updates.schedule.recurringDays
        if (updates.schedule.specificDate !== undefined) updateData.specific_date = updates.schedule.specificDate
        if (updates.schedule.startTime !== undefined) updateData.start_time = updates.schedule.startTime
        if (updates.schedule.duration !== undefined) updateData.duration = updates.schedule.duration
      }
      
      const { error } = await supabase
        .from('tasks')
        .update(updateData)
        .eq('id', id)
      
      if (error) throw error
      
      await fetchTasks()
    } catch (error) {
      console.error('Error updating task:', error)
      throw error
    }
  }, [supabase, fetchTasks])
  
  const deleteTask = useCallback(async (id: string) => {
    try {
      const { error } = await supabase
        .from('tasks')
        .delete()
        .eq('id', id)
      
      if (error) throw error
      
      await fetchTasks()
    } catch (error) {
      console.error('Error deleting task:', error)
      throw error
    }
  }, [supabase, fetchTasks])
  
  const fetchCalendarEvents = useCallback(async () => {
    try {
      setLoading(prev => ({ ...prev, calendarEvents: true }))
      const { data, error } = await supabase
        .from('calendar_events')
        .select('*')
        .order('start_date', { ascending: true })
      
      if (error) throw error
      
      const transformedEvents: CalendarEvent[] = data?.map(event => ({
        id: event.id,
        title: event.title,
        description: event.description,
        startDate: event.start_date,
        endDate: event.end_date,
        allDay: event.all_day,
        createdBy: event.created_by,
        createdAt: event.created_at,
        updatedAt: event.updated_at,
      })) || []
      
      setCalendarEvents(transformedEvents)
    } catch (error) {
      console.error('Error fetching calendar events:', error)
    } finally {
      setLoading(prev => ({ ...prev, calendarEvents: false }))
    }
  }, [supabase])
  
  const fetchCases = useCallback(async () => {
    try {
      setLoading(prev => ({ ...prev, cases: true }))
      const { data, error } = await supabase
        .from('cases')
        .select('*')
        .order('created_at', { ascending: false })
      
      if (error) throw error
      
      const transformedCases: Case[] = data?.map(caseItem => ({
        id: caseItem.id,
        title: caseItem.title,
        description: caseItem.description,
        type: caseItem.type,
        status: caseItem.status,
        assignedUserId: caseItem.assigned_user_id,
        reportedBy: caseItem.reported_by,
        priority: caseItem.priority,
        createdAt: caseItem.created_at,
        updatedAt: caseItem.updated_at,
        resolvedAt: caseItem.resolved_at,
      })) || []
      
      setCases(transformedCases)
    } catch (error) {
      console.error('Error fetching cases:', error)
    } finally {
      setLoading(prev => ({ ...prev, cases: false }))
    }
  }, [supabase])
  
  const fetchNovelties = useCallback(async () => {
    try {
      setLoading(prev => ({ ...prev, novelties: true }))
      const { data, error } = await supabase
        .from('novelties')
        .select('*')
        .order('start_date', { ascending: false })
      
      if (error) throw error
      
      const transformedNovelties: Novelty[] = data?.map(novelty => ({
        id: novelty.id,
        title: novelty.title,
        description: novelty.description,
        startDate: novelty.start_date,
        endDate: novelty.end_date,
        createdBy: novelty.created_by,
        createdAt: novelty.created_at,
        updatedAt: novelty.updated_at,
      })) || []
      
      setNovelties(transformedNovelties)
    } catch (error) {
      console.error('Error fetching novelties:', error)
    } finally {
      setLoading(prev => ({ ...prev, novelties: false }))
    }
  }, [supabase])
  
  const createNovelty = useCallback(async (novelty: Omit<Novelty, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      const { error } = await supabase
        .from('novelties')
        .insert({
          title: novelty.title,
          description: novelty.description,
          start_date: novelty.startDate,
          end_date: novelty.endDate,
          created_by: novelty.createdBy,
        })
      
      if (error) throw error
      
      await fetchNovelties()
    } catch (error) {
      console.error('Error creating novelty:', error)
      throw error
    }
  }, [supabase, fetchNovelties])
  
  const updateNovelty = useCallback(async (id: string, updates: Partial<Novelty>) => {
    try {
      const updateData: any = {}
      
      if (updates.title !== undefined) updateData.title = updates.title
      if (updates.description !== undefined) updateData.description = updates.description
      if (updates.startDate !== undefined) updateData.start_date = updates.startDate
      if (updates.endDate !== undefined) updateData.end_date = updates.endDate
      
      const { error } = await supabase
        .from('novelties')
        .update(updateData)
        .eq('id', id)
      
      if (error) throw error
      
      await fetchNovelties()
    } catch (error) {
      console.error('Error updating novelty:', error)
      throw error
    }
  }, [supabase, fetchNovelties])
  
  const deleteNovelty = useCallback(async (id: string) => {
    try {
      const { error } = await supabase
        .from('novelties')
        .delete()
        .eq('id', id)
      
      if (error) throw error
      
      await fetchNovelties()
    } catch (error) {
      console.error('Error deleting novelty:', error)
      throw error
    }
  }, [supabase, fetchNovelties])
  
  const value: AppContextType = {
    authUser,
    setAuthUser,
    users,
    setUsers,
    fetchUsers,
    tasks,
    setTasks,
    fetchTasks,
    createTask,
    updateTask,
    deleteTask,
    calendarEvents,
    setCalendarEvents,
    fetchCalendarEvents,
    cases,
    setCases,
    fetchCases,
    novelties,
    setNovelties,
    fetchNovelties,
    createNovelty,
    updateNovelty,
    deleteNovelty,
    loading,
  }
  
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const context = useContext(AppContext)
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider')
  }
  return context
}
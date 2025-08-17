'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { 
  CalendarDays, 
  Clock, 
  Users, 
  ListTodo, 
  Calendar, 
  Newspaper, 
  Settings,
  ChevronLeft,
  ChevronRight,
  Menu
} from 'lucide-react'

interface NavItem {
  title: string
  href: string
  icon: React.ReactNode
  adminOnly?: boolean
}

const navItems: NavItem[] = [
  {
    title: 'Agenda',
    href: '/',
    icon: <CalendarDays className="h-4 w-4" />
  },
  {
    title: 'Timeline',
    href: '/timeline',
    icon: <Clock className="h-4 w-4" />
  },
  {
    title: 'Novedades',
    href: '/novedades',
    icon: <Newspaper className="h-4 w-4" />
  },
  {
    title: 'Usuarios',
    href: '/usuarios',
    icon: <Users className="h-4 w-4" />,
    adminOnly: true
  },
  {
    title: 'Tareas',
    href: '/tasks',
    icon: <ListTodo className="h-4 w-4" />
  },
  {
    title: 'Calendario',
    href: '/calendar',
    icon: <Calendar className="h-4 w-4" />
  },
  {
    title: 'Admin',
    href: '/admin',
    icon: <Settings className="h-4 w-4" />,
    adminOnly: true
  }
]

interface SidebarProps {
  userRole?: 'owner' | 'admin' | 'user'
}

export function Sidebar({ userRole = 'user' }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const pathname = usePathname()
  
  const filteredNavItems = navItems.filter(item => {
    if (item.adminOnly && userRole === 'user') {
      return false
    }
    return true
  })
  
  return (
    <>
      {/* Mobile menu button */}
      <Button
        variant="ghost"
        size="icon"
        className="fixed top-4 left-4 z-50 md:hidden"
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        <Menu className="h-5 w-5" />
      </Button>
      
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}
      
      {/* Sidebar */}
      <div
        className={cn(
          "fixed left-0 top-0 z-40 h-full bg-card border-r transition-all duration-300",
          collapsed ? "w-16" : "w-64",
          mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        )}
      >
        <div className="flex h-full flex-col">
          {/* Header */}
          <div className="flex h-16 items-center justify-between px-4 border-b">
            {!collapsed && (
              <h2 className="text-lg font-semibold">Task Canvas</h2>
            )}
            <Button
              variant="ghost"
              size="icon"
              className="hidden md:flex"
              onClick={() => setCollapsed(!collapsed)}
            >
              {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
            </Button>
          </div>
          
          {/* Navigation */}
          <nav className="flex-1 space-y-1 p-2">
            {filteredNavItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  pathname === item.href
                    ? "bg-secondary text-secondary-foreground"
                    : "hover:bg-secondary/50 hover:text-secondary-foreground",
                  collapsed && "justify-center"
                )}
                onClick={() => setMobileOpen(false)}
              >
                {item.icon}
                {!collapsed && <span>{item.title}</span>}
              </Link>
            ))}
          </nav>
          
          {/* Footer */}
          <div className="border-t p-4">
            {!collapsed && (
              <div className="text-xs text-muted-foreground">
                © 2024 Task Canvas
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
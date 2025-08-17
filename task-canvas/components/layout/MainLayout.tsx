'use client'

import { ReactNode } from 'react'
import { Sidebar } from '@/components/ui/sidebar'
import { useApp } from '@/lib/contexts/AppContext'

interface MainLayoutProps {
  children: ReactNode
}

export function MainLayout({ children }: MainLayoutProps) {
  const { authUser } = useApp()
  
  return (
    <div className="min-h-screen bg-background">
      <Sidebar userRole={authUser?.role || 'user'} />
      <main className="md:ml-64 transition-all duration-300">
        <div className="container mx-auto p-6 pt-16 md:pt-6">
          {children}
        </div>
      </main>
    </div>
  )
}
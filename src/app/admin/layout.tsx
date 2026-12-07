import React from 'react'
import { AdminNavigation } from '@/components/admin/AdminNavigation'

export const metadata = {
  title: 'Panel Administrativo | 4 Elements Contadora Island',
  description: 'Portal de administración y gestión de reservas exclusivas para 4 Elements Contadora Island',
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-[#fbf7f0] text-[#1a2421] pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row gap-8 items-start">
          {/* Navigation Sidebar */}
          <AdminNavigation />

          {/* Main Content Area */}
          <main className="flex-1 min-w-0 w-full">
            {children}
          </main>
        </div>
      </div>
    </div>
  )
}

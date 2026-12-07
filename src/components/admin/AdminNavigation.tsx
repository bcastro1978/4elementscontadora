'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  Home,
  Calendar,
  Building,
  Tag,
  Users,
  Compass,
  ArrowLeft,
  BarChart3,
  LogOut,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

interface NavItem {
  title: string
  href: string
  icon: React.ComponentType<{ className?: string }>
  badge?: string
}

const NAV_ITEMS: NavItem[] = [
  {
    title: 'Panel Principal',
    href: '/admin',
    icon: Home,
  },
  {
    title: 'Reservas Contadora',
    href: '/admin/reservations',
    icon: Calendar,
  },
  {
    title: 'Reportes',
    href: '/admin/reports',
    icon: BarChart3,
  },
  {
    title: 'Monitor de Villas',
    href: '/admin/properties-dashboard',
    icon: Building,
  },
  {
    title: 'Villas & Alojamientos',
    href: '/admin/stays',
    icon: Compass,
  },
  {
    title: 'Descuentos & Promos',
    href: '/admin/coupons',
    icon: Tag,
  },
  {
    title: 'Huéspedes & Usuarios',
    href: '/admin/users',
    icon: Users,
  },
]

export function AdminNavigation() {
  const pathname = usePathname()
  const router = useRouter()
  const [signingOut, setSigningOut] = useState(false)

  const handleSignOut = async () => {
    setSigningOut(true)
    try {
      const supabase = createClient()
      await supabase.auth.signOut()
    } catch {
      // Proceed to login even if remote signOut fails
    }
    router.push('/login')
    router.refresh()
  }

  return (
    <aside className="w-full md:w-64 shrink-0">
      <div className="bg-white rounded-2xl border border-neutral-200 p-5 shadow-xs sticky top-28 space-y-6">
        
        {/* Branding header */}
        <div className="flex items-center gap-3 pb-4 border-b border-neutral-200">
          <div className="w-10 h-10 rounded-xl bg-[#1d3a32] flex items-center justify-center text-[#e0b56a] font-serif font-bold text-lg shadow-xs">
            4E
          </div>
          <div>
            <span className="font-serif font-semibold text-[#1d3a32] block text-base leading-tight">
              4 Elements
            </span>
            <span className="text-[11px] font-medium text-[#c26a45] uppercase tracking-wider block">
              Admin Portal
            </span>
          </div>
        </div>

        {/* Navigation list */}
        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href
            const Icon = item.icon
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-[#1d3a32] text-white shadow-xs'
                    : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100/70'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-[#e0b56a]' : 'text-neutral-400'}`} />
                  <span>{item.title}</span>
                </div>
                {item.badge && (
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-neutral-100 text-neutral-600'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            )
          })}
        </nav>

        {/* Return to website & Sign Out */}
        <div className="pt-3 border-t border-neutral-200 space-y-3">
          <Link
            href="/"
            className="flex items-center gap-2 text-xs font-semibold text-[#1d3a32] hover:text-[#c26a45] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Volver al sitio 4 Elements</span>
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className="w-full flex items-center gap-2 text-xs font-semibold text-neutral-500 hover:text-red-600 transition-colors cursor-pointer disabled:opacity-50"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{signingOut ? 'Cerrando sesión...' : 'Cerrar sesión'}</span>
          </button>
        </div>

      </div>
    </aside>
  )
}

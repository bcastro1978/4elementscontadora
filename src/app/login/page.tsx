'use client'

import React, { Suspense, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { Lock, Mail, ArrowLeft, AlertTriangle, Loader2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const rawNext = searchParams.get('next') || '/admin'
  const safeNext =
    rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : '/admin'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(
    searchParams.get('error') === 'auth_callback_failed'
      ? 'El enlace de autenticación expiró o no es válido.'
      : null
  )

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const supabase = createClient()
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      })

      if (signInError) {
        setError(signInError.message || 'Credenciales inválidas.')
        setLoading(false)
        return
      }

      router.push(safeNext)
      router.refresh()
    } catch (err) {
      setError(
        err instanceof Error
          ? `No se pudo conectar con Supabase Auth (${err.message}). Verifica que el proyecto de Supabase esté activo en .env.local.`
          : 'Error inesperado al iniciar sesión.'
      )
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#fbf7f0] flex items-center justify-center px-4 pt-28 pb-16">
      <div className="w-full max-w-md bg-white rounded-3xl border border-[#e8dcc7] shadow-sm p-8 space-y-6">
        <div className="flex items-center gap-3 pb-4 border-b border-neutral-200">
          <div className="w-11 h-11 rounded-xl bg-[#1d3a32] flex items-center justify-center text-[#e0b56a] font-serif font-bold text-lg">
            4E
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#c26a45] block">
              Portal Administrativo
            </span>
            <h1 className="font-serif text-xl font-semibold text-[#1d3a32]">
              Iniciar Sesión
            </h1>
          </div>
        </div>

        <p className="text-xs text-neutral-500 leading-relaxed">
          Accede con tu cuenta autorizada de <strong>4 Elements Contadora</strong> para
          gestionar reservas, reportes y propiedades.
        </p>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-900 flex gap-2.5"
          >
            <AlertTriangle className="w-4 h-4 shrink-0 text-red-600 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="login-email"
              className="block text-xs font-semibold text-neutral-700"
            >
              Correo electrónico
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@4elementscontadora.com"
                className="w-full rounded-xl border border-neutral-300 bg-neutral-50 pl-10 pr-4 py-2.5 text-sm text-neutral-900 outline-none focus:border-[#3f8f8a] focus:bg-white transition-colors"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="login-password"
              className="block text-xs font-semibold text-neutral-700"
            >
              Contraseña
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="login-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-neutral-300 bg-neutral-50 pl-10 pr-4 py-2.5 text-sm text-neutral-900 outline-none focus:border-[#3f8f8a] focus:bg-white transition-colors"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#1d3a32] hover:bg-[#142a24] text-white py-3 text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{loading ? 'Verificando...' : 'Entrar al Panel'}</span>
          </button>
        </form>

        <div className="pt-4 border-t border-neutral-200 flex items-center justify-between text-xs">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-semibold text-[#1d3a32] hover:text-[#c26a45] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Volver al sitio</span>
          </Link>
        </div>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#fbf7f0] flex items-center justify-center text-xs text-neutral-500">
          Cargando...
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  )
}

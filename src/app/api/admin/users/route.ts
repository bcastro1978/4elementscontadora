import { NextResponse } from 'next/server'
import { GET as getReservations } from '../reservations/route'

export const dynamic = 'force-dynamic'

export async function GET() {
  const res = await getReservations()
  const data = (await res.json()) as {
    reservations: Array<{
      guestName: string
      guestEmail: string
      guestPhone: string
      totalPrice: number
      status: string
      createdAt: string
      checkIn: string
    }>
    sources: { hostfullyOk: boolean; supabaseOk: boolean }
    warnings: string[]
  }

  const byEmail = new Map<
    string,
    {
      id: string
      name: string
      email: string
      phone: string
      totalBookings: number
      totalSpent: number
      firstSeen: string
      lastCheckIn: string
    }
  >()

  for (const r of data.reservations || []) {
    if (r.status === 'cancelled') continue
    const key = (r.guestEmail && r.guestEmail !== '—'
      ? r.guestEmail
      : r.guestName
    )
      .trim()
      .toLowerCase()
    if (!key) continue

    const existing = byEmail.get(key)
    const created = (r.createdAt || r.checkIn || '').slice(0, 10)
    if (!existing) {
      byEmail.set(key, {
        id: key,
        name: r.guestName,
        email: r.guestEmail,
        phone: r.guestPhone,
        totalBookings: 1,
        totalSpent: Number(r.totalPrice) || 0,
        firstSeen: created,
        lastCheckIn: r.checkIn,
      })
    } else {
      existing.totalBookings += 1
      existing.totalSpent += Number(r.totalPrice) || 0
      if (r.guestPhone && r.guestPhone !== '—' && existing.phone === '—') {
        existing.phone = r.guestPhone
      }
      if (created && (!existing.firstSeen || created < existing.firstSeen)) {
        existing.firstSeen = created
      }
      if (r.checkIn && r.checkIn > existing.lastCheckIn) {
        existing.lastCheckIn = r.checkIn
      }
    }
  }

  const users = Array.from(byEmail.values()).sort(
    (a, b) => b.totalSpent - a.totalSpent
  )

  return NextResponse.json({
    users,
    sources: data.sources,
    warnings: data.warnings,
  })
}

import { NextResponse } from 'next/server'
import {
  HOSTFULLY_SCOPED_UIDS,
  PROPERTIES_INVENTORY,
} from '@/lib/constants/properties'
import { addDaysYYYYMMDD, getTodayYYYYMMDD } from '@/lib/date-utils'
import {
  fetchHostfullyCalendarsBatch,
  type HostfullyCalendarEntry,
  getPropertyBookingSettings,
  isHostfullyConfigured,
} from '@/lib/hostfully/client'
import { getPropertyPricingRules } from '@/lib/hostfully/pricing-rules-service'
import { createAdminClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

export async function GET() {
  const today = getTodayYYYYMMDD()
  const plus30 = addDaysYYYYMMDD(today, 30)
  const warnings: string[] = []
  let hostfullyOk = false
  let supabaseOk = false

  const [calendarsRes, settingsRes, rulesRes, dbPropsRes] =
    await Promise.allSettled([
      isHostfullyConfigured()
        ? fetchHostfullyCalendarsBatch(HOSTFULLY_SCOPED_UIDS, today, plus30)
        : Promise.resolve({} as Record<string, HostfullyCalendarEntry[]>),
      Promise.all(
        HOSTFULLY_SCOPED_UIDS.map((uid) => getPropertyBookingSettings(uid))
      ),
      Promise.all(
        HOSTFULLY_SCOPED_UIDS.map((uid) => getPropertyPricingRules(uid))
      ),
      (async () => {
        const supabase = createAdminClient()
        const { data, error } = await supabase
          .from('properties')
          .select(
            'hostfully_uid, daily_rate, cleaning_fee, minimum_stay, max_guests'
          )
          .in('hostfully_uid', HOSTFULLY_SCOPED_UIDS)
        if (error) throw new Error(error.message)
        return data || []
      })(),
    ])

  const calendarsMap: Record<string, HostfullyCalendarEntry[]> =
    calendarsRes.status === 'fulfilled'
      ? ((hostfullyOk =
          isHostfullyConfigured() &&
          Object.values(calendarsRes.value as Record<string, HostfullyCalendarEntry[]>).some((e) => e && e.length > 0)),
        (calendarsRes.value as Record<string, HostfullyCalendarEntry[]>))
      : (warnings.push(
          `Hostfully calendario: ${calendarsRes.reason instanceof Error ? calendarsRes.reason.message : 'no disponible'}`
        ),
        {})

  const settingsList =
    settingsRes.status === 'fulfilled' ? settingsRes.value : []
  const rulesList = rulesRes.status === 'fulfilled' ? rulesRes.value : []
  const dbProps =
    dbPropsRes.status === 'fulfilled'
      ? ((supabaseOk = true), dbPropsRes.value)
      : (warnings.push(
          `Supabase properties: ${dbPropsRes.reason instanceof Error ? dbPropsRes.reason.message : 'no disponible'}`
        ),
        [])

  const dbByUid = new Map(dbProps.map((p) => [p.hostfully_uid, p]))

  const properties = PROPERTIES_INVENTORY.map((inv, idx) => {
    const entries = calendarsMap[inv.hostfullyUid] || []
    const settings = settingsList[idx] || null
    const rules = rulesList[idx] || null
    const dbRow = dbByUid.get(inv.hostfullyUid) || null

    const todayEntry = entries.find((e) => e.date === today) || entries[0]
    const liveRate =
      todayEntry?.pricing?.value && Number(todayEntry.pricing.value) > 0
        ? Number(todayEntry.pricing.value)
        : dbRow?.daily_rate && Number(dbRow.daily_rate) > 0
          ? Number(dbRow.daily_rate)
          : null

    const cleaningFee =
      settings?.cleaningFee !== null && settings?.cleaningFee !== undefined
        ? settings.cleaningFee
        : dbRow?.cleaning_fee && Number(dbRow.cleaning_fee) > 0
          ? Number(dbRow.cleaning_fee)
          : null

    const maxGuests =
      settings?.maxGuests ??
      (dbRow?.max_guests ? Number(dbRow.max_guests) : null) ??
      inv.maxPax

    const minStay =
      todayEntry?.availability?.minimumStayLength ||
      settings?.minimumStay ||
      (dbRow?.minimum_stay ? Number(dbRow.minimum_stay) : null) ||
      null

    const availableToday =
      entries.length > 0
        ? !Boolean(todayEntry?.availability?.unavailable)
        : null

    const occupiedNext30Days = entries.filter(
      (e) => e.availability?.unavailable
    ).length
    const totalDaysEvaluated = entries.length

    return {
      uid: inv.hostfullyUid,
      key: inv.groupKey,
      slug: inv.slug,
      name: inv.name,
      element: inv.element,
      type: inv.type,
      unitLabelKey: inv.unitLabelKey ?? null,
      bedrooms: inv.bedrooms,
      maxGuests,
      todayRate: liveRate,
      cleaningFee,
      minStay,
      availableToday,
      occupiedNext30Days,
      totalDaysEvaluated,
      pricingRules: rules,
      source:
        entries.length > 0
          ? 'hostfully_live'
          : dbRow
            ? 'supabase_cache'
            : 'unavailable',
    }
  })

  const withDays = properties.filter((p) => p.totalDaysEvaluated > 0)
  const avgOccupancy30d =
    withDays.length > 0
      ? Math.round(
          (withDays.reduce(
            (acc, p) => acc + p.occupiedNext30Days / p.totalDaysEvaluated,
            0
          ) /
            withDays.length) *
            1000
        ) / 10
      : null

  return NextResponse.json({
    properties,
    avgOccupancy30d,
    sources: { hostfullyOk, supabaseOk },
    warnings,
  })
}

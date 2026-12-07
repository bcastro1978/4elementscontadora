import { expect, Locator, Page, Route } from '@playwright/test'

export type LocaleCode = 'es' | 'en' | 'pt'
export type VillaFilterKey = 'any' | 'compound' | 'water' | 'fire' | 'air' | 'earth'

export const SCOPED_UIDS = {
  compound: '63aeba5c-3c83-4a87-8a95-841cd49ce714',
  water: 'cf77d3b1-cb29-44f3-a917-6ece6c0df17b',
  fire: '53f369c9-1cfe-4a7f-bc7c-2096620d015f',
  airUpper: 'c078846a-eef9-49a4-b560-0f9c8a6ea8d3',
  airLower: 'b8018404-b3e5-4076-8800-68b421f0ed22',
  earthUpper: '1d952167-8801-4f7c-b526-94a5d51b5269',
  earthLower: '8c3dd3f4-dc41-4965-ab29-fee621765665',
} as const

export const ALL_SCOPED_UID_LIST = [
  SCOPED_UIDS.compound,
  SCOPED_UIDS.water,
  SCOPED_UIDS.fire,
  SCOPED_UIDS.airUpper,
  SCOPED_UIDS.airLower,
  SCOPED_UIDS.earthUpper,
  SCOPED_UIDS.earthLower,
] as const

export const DEFAULT_RATES = {
  master: { rate: 2800, cleaning: 350, maxPax: 26 },
  villa: { rate: 750, cleaning: 120, maxPax: 7 },
  flat: { rate: 320, cleaning: 65, maxPax: 3 },
} as const

export const PANAMA_LODGING_TAX_RATE = 0.1

/**
 * Generates deterministic future ISO date strings (YYYY-MM-DD) relative to today.
 */
export function futureIsoDate(offsetDays: number): string {
  const d = new Date()
  d.setHours(12, 0, 0, 0)
  d.setDate(d.getDate() + offsetDays)
  return d.toISOString().split('T')[0]
}

export function futureWindow(startOffsetDays = 45, nights = 5): {
  checkIn: string
  checkOut: string
  nights: number
} {
  return {
    checkIn: futureIsoDate(startOffsetDays),
    checkOut: futureIsoDate(startOffsetDays + nights),
    nights,
  }
}

export function getBookingForm(page: Page): Locator {
  return page.locator('form#bk, form.bk').first()
}

export function getResultsPanel(page: Page): Locator {
  return page.locator('.bk-res').first()
}

export function getStep1Cards(page: Page): Locator {
  return page.locator('.bk-res .bk-grid .bk-card')
}

export function getStep2Summary(page: Page): Locator {
  return page.locator('.bk-res .bk-step .bk-sum').first()
}

export function getStep2Form(page: Page): Locator {
  return page.locator('.bk-res .bk-step .bk-form').first()
}

export function getConfirmationView(page: Page): Locator {
  return page.locator('.bk-res .bk-done').first()
}

/**
 * Navigates to homepage and waits for BookingBar to be hydrated and interactive.
 */
export async function gotoHome(page: Page): Promise<void> {
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  await expect(getBookingForm(page)).toBeVisible()
  await expect(getBookingForm(page).locator('.bk-btn')).toBeVisible()
}

/**
 * Switches locale safely on either desktop header or mobile drawer.
 */
export async function switchLocale(
  page: Page,
  locale: LocaleCode,
  isMobile = false
): Promise<void> {
  const label = locale.toUpperCase()
  const desktopGroup = page.getByRole('group', { name: /language selector/i })

  if (!isMobile && (await desktopGroup.isVisible().catch(() => false))) {
    await desktopGroup.getByRole('button', { name: label, exact: true }).click()
  } else {
    const menuBtn = page.locator('#hb, button[aria-label="Menu"]').first()
    await menuBtn.click()
    const drawer = page.locator('nav.drawer')
    await expect(drawer).toBeVisible()
    await drawer.getByRole('button', { name: label, exact: true }).click()
  }

  await expect
    .poll(async () => page.evaluate(() => localStorage.getItem('4elements_locale')))
    .toBe(locale)
  await expect
    .poll(async () => page.evaluate(() => document.documentElement.lang))
    .toBe(locale)
}

/**
 * Opens the Stay Dates popover or focuses native date inputs.
 */
export async function openDatesPopover(page: Page): Promise<Locator> {
  const form = getBookingForm(page)
  const datesBtn = form.locator('.bk-dates').first()
  await expect(datesBtn).toBeVisible()
  await datesBtn.click()
  const picker = page.locator('.react-datepicker').first()
  await expect(picker).toBeVisible()
  return picker
}

/**
 * Selects a contiguous available N-night range inside react-datepicker.
 * Advances to the next month if insufficient contiguous unblocked days remain in the visible month.
 */
export async function selectDateRangeNights(page: Page, nights: number): Promise<void> {
  const form = getBookingForm(page)
  const nativeInputs = form.locator('.bk-dates input[type="date"]')
  if ((await nativeInputs.count()) >= 2) {
    const win = futureWindow(40, nights)
    await nativeInputs.nth(0).fill(win.checkIn)
    await nativeInputs.nth(1).fill(win.checkOut)
    return
  }

  const picker = await openDatesPopover(page)

  // Advance 1 month ahead via the visible Next Month button to avoid current-month edge dates
  const firstMonth = picker.locator('.react-datepicker__month-container').first()
  const monthHeader = firstMonth.locator('.react-datepicker__current-month').first()
  const beforeHeaderText = (await monthHeader.innerText()).trim()
  const nextBtn = picker.locator('.react-datepicker__navigation--next:visible').first()
  await expect(nextBtn).toBeVisible()
  await nextBtn.click()
  await expect(monthHeader).not.toHaveText(beforeHeaderText)

  const enabledDays = firstMonth.locator(
    '.react-datepicker__day:not(.react-datepicker__day--disabled):not(.react-datepicker__day--outside-month)'
  )
  const count = await enabledDays.count()
  expect(count).toBeGreaterThan(nights)

  // Pick a clean run of consecutive unblocked calendar days
  let startIdx = -1
  let endIdx = -1
  for (let i = 0; i < count - nights; i++) {
    const startNum = Number((await enabledDays.nth(i).innerText()).trim().split(/\s+/)[0])
    const endNum = Number((await enabledDays.nth(i + nights).innerText()).trim().split(/\s+/)[0])
    if (endNum - startNum === nights) {
      startIdx = i
      endIdx = i + nights
      break
    }
  }

  if (startIdx === -1) {
    startIdx = 0
    endIdx = Math.min(nights, count - 1)
  }

  await enabledDays.nth(startIdx).click()
  await enabledDays.nth(endIdx).click()
}

/**
 * Selects a villa filter option in BookingBar across native <select> or HeadlessUI Popover.
 */
export async function selectVillaFilter(
  page: Page,
  villa: VillaFilterKey
): Promise<void> {
  const form = getBookingForm(page)
  const villaSelect = form.locator('.bk-villa select')
  if ((await villaSelect.count()) > 0) {
    await villaSelect.first().selectOption(villa)
    return
  }

  const villaBtn = form.locator('.bk-villa').first()
  await villaBtn.click()

  const patternMap: Record<VillaFilterKey, RegExp> = {
    any: /any villa|cualquier villa|qualquer villa|all villas|todas/i,
    compound: /complejo entero|full compound|complexo completo|4 elements/i,
    water: /\bwater\b/i,
    fire: /\bfire\b/i,
    air: /\bair\b/i,
    earth: /\bearth\b/i,
  }

  const optionBtn = form
    .locator('button')
    .filter({ hasText: patternMap[villa] })
    .filter({ hasNot: form.locator('.bk-villa') })
    .last()

  // Prefer buttons inside the popover/listbox panel adjacent to .bk-villa (HeadlessUI v2 data-open or v1 data-headlessui-state)
  const popoverOption = page
    .locator(
      '[role="listbox"] button, [role="listbox"] [role="option"], [role="dialog"] button, div[data-open] button, [data-headlessui-state="open"] button, .bk-villa ~ div button'
    )
    .filter({ hasText: patternMap[villa] })
    .first()

  if (await popoverOption.isVisible().catch(() => false)) {
    await popoverOption.click()
  } else {
    await optionBtn.click()
  }
}

/**
 * Selects guest count in BookingBar across native <select>, HeadlessUI Popover, or stepper.
 */
export async function selectGuests(page: Page, count: number): Promise<void> {
  const form = getBookingForm(page)
  const guestSelect = form.locator('.bk-guests select')
  if ((await guestSelect.count()) > 0) {
    await guestSelect.first().selectOption(String(count))
    return
  }

  const guestsBtn = form.locator('.bk-guests').first()
  await guestsBtn.click()

  const exactGuestBtn = page
    .locator(
      '[role="listbox"] button, [role="listbox"] [role="option"], [role="dialog"] button, div[data-open] button, [data-headlessui-state="open"] button, .bk-guests ~ div button'
    )
    .filter({ hasText: new RegExp(`^\\s*${count}\\s*(guest|guests|huésped|huéspedes|hóspede|hóspedes)?\\s*$`, 'i') })
    .first()

  await expect(exactGuestBtn).toBeVisible()
  await exactGuestBtn.click()
}

/**
 * Fills optional promo code input in BookingBar if rendered.
 */
export function getPromoInput(page: Page): Locator {
  const form = getBookingForm(page)
  return form
    .locator(
      'input[name*="promo" i], input[id*="promo" i], input[placeholder*="promo" i], input[placeholder*="código" i], input[placeholder*="codigo" i], input[aria-label*="promo" i]'
    )
    .first()
}

export async function fillPromoCode(page: Page, code: string): Promise<void> {
  const promo = getPromoInput(page)
  await expect(promo).toBeVisible()
  await promo.fill(code)
}

/**
 * Clicks CHECK AVAILABILITY CTA inside BookingBar and optionally waits for .bk-res.
 */
export async function submitAvailabilitySearch(
  page: Page,
  waitForPanel = true
): Promise<void> {
  const submitBtn = getBookingForm(page).locator('.bk-btn, button[type="submit"]').first()
  await submitBtn.click()
  if (waitForPanel) {
    await expect(getResultsPanel(page)).toBeVisible({ timeout: 25_000 })
    await expect(getResultsPanel(page)).not.toHaveAttribute('hidden', '')
  }
}

/**
 * Selects a Step 1 villa card by regex and transitions to Step 2.
 */
export async function selectStep1Villa(page: Page, villaPattern: RegExp): Promise<void> {
  const card = getStep1Cards(page).filter({ hasText: villaPattern }).first()
  await expect(card).toBeVisible()
  const selectBtn = card.locator('.bk-sel, button').first()
  await expect(selectBtn).toBeEnabled()
  await selectBtn.click()
  await expect(getStep2Form(page)).toBeVisible({ timeout: 20_000 })
}

export interface Step2FormInput {
  firstName?: string
  lastName?: string
  email?: string
  phone?: string
  arrivingBy?: string | RegExp
  specialRequests?: string
}

/**
 * Locates Step 2 form fields resiliently across ES / EN / PT labels.
 */
export function getStep2Fields(page: Page) {
  const form = getStep2Form(page)
  return {
    firstName: form
      .locator(
        'input[name="firstName"], input[name*="first" i], .bk-fl:has-text(/first name|nombre|nome/i) input'
      )
      .first(),
    lastName: form
      .locator(
        'input[name="lastName"], input[name*="last" i], .bk-fl:has-text(/last name|apellido|sobrenome/i) input'
      )
      .first(),
    email: form
      .locator(
        'input[type="email"], input[name="email"], .bk-fl:has-text(/email|correo|e-mail/i) input'
      )
      .first(),
    phone: form
      .locator(
        'input[type="tel"], input[name*="phone" i], .bk-fl:has-text(/phone|teléfono|telefone|whatsapp/i) input'
      )
      .first(),
    arrivingBy: form.locator('select').first(),
    specialRequests: form.locator('textarea').first(),
    submitBtn: form.locator('button[type="submit"], .bk-btn').first(),
    errorBox: form.locator('.bk-err').first(),
  }
}

export async function fillStep2Form(page: Page, data: Step2FormInput): Promise<void> {
  const fields = getStep2Fields(page)

  if (data.firstName !== undefined) {
    await fields.firstName.fill(data.firstName)
  }
  if (data.lastName !== undefined) {
    await fields.lastName.fill(data.lastName)
  }
  if (data.email !== undefined) {
    await fields.email.fill(data.email)
  }
  if (data.phone !== undefined) {
    await fields.phone.fill(data.phone)
  }
  if (data.arrivingBy !== undefined) {
    if (typeof data.arrivingBy === 'string') {
      const options = fields.arrivingBy.locator('option')
      const count = await options.count()
      let matched = false
      for (let i = 0; i < count; i++) {
        const val = (await options.nth(i).getAttribute('value')) || ''
        const txt = (await options.nth(i).innerText()).trim()
        if (
          val.toLowerCase() === data.arrivingBy.toLowerCase() ||
          txt.toLowerCase().includes(data.arrivingBy.toLowerCase())
        ) {
          await fields.arrivingBy.selectOption({ index: i })
          matched = true
          break
        }
      }
      if (!matched) {
        await fields.arrivingBy.selectOption(data.arrivingBy)
      }
    } else {
      const options = fields.arrivingBy.locator('option')
      const count = await options.count()
      for (let i = 0; i < count; i++) {
        const txt = (await options.nth(i).innerText()).trim()
        const val = (await options.nth(i).getAttribute('value')) || ''
        if (data.arrivingBy.test(txt) || data.arrivingBy.test(val)) {
          await fields.arrivingBy.selectOption({ index: i })
          break
        }
      }
    }
  }
  if (data.specialRequests !== undefined) {
    await fields.specialRequests.fill(data.specialRequests)
  }
}

export async function submitStep2Form(page: Page): Promise<void> {
  const { submitBtn } = getStep2Fields(page)
  await submitBtn.click()
}

export interface CapturedBookingPayload {
  propertyUid?: string
  villaKey?: string
  checkIn?: string
  checkOut?: string
  guests?: number
  firstName?: string
  lastName?: string
  email?: string
  phone?: string
  arrivingBy?: string
  specialRequests?: string
  promoCode?: string
  locale?: string
  [key: string]: unknown
}

export interface InterceptBookingPricingOverride {
  propertyName?: string
  nights?: number
  dailyRate?: number
  nominalBasePrice?: number
  basePrice?: number
  discountAmount?: number
  discountPercent?: number
  discountLabel?: string | null
  shortStayFee?: number
  cleaningFee?: number
  serviceFee?: number
  taxes?: number
  totalPrice?: number
  currency?: string
}

export interface InterceptBookingOptions {
  reservationCode?: string
  status?: number
  onceFailStatus?: number
  onceFailError?: string
  delayMs?: number
  pricing?: InterceptBookingPricingOverride
}

/**
 * Intercepts POST /api/bookings/create so E2E tests never create spam leads or DB rows.
 */
export async function interceptBookingCreate(
  page: Page,
  options: InterceptBookingOptions = {}
): Promise<{
  payloads: CapturedBookingPayload[]
}> {
  const payloads: CapturedBookingPayload[] = []
  let callCount = 0

  await page.route('**/api/bookings/create', async (route: Route) => {
    callCount += 1
    const req = route.request()
    let body: CapturedBookingPayload = {}
    try {
      body = req.postDataJSON() as CapturedBookingPayload
    } catch {
      body = {}
    }
    payloads.push(body)

    if (options.delayMs) {
      await new Promise((r) => setTimeout(r, options.delayMs))
    }

    if (options.onceFailStatus && callCount === 1) {
      await route.fulfill({
        status: options.onceFailStatus,
        contentType: 'application/json',
        body: JSON.stringify({
          error: options.onceFailError || 'Temporary booking gateway error. Please retry.',
        }),
      })
      return
    }

    if (options.status && options.status >= 400) {
      await route.fulfill({
        status: options.status,
        contentType: 'application/json',
        body: JSON.stringify({
          error: options.onceFailError || 'Dates are no longer available for booking.',
        }),
      })
      return
    }

    const code = options.reservationCode || '4EL-RES-88421'
    const p = options.pricing || {}
    const nights = p.nights ?? 5
    const basePrice = p.basePrice ?? 1500
    const discountAmount = p.discountAmount ?? 0
    const discountPercent = p.discountPercent ?? 0
    const discountLabel = p.discountLabel ?? null
    const nominalBasePrice = p.nominalBasePrice ?? Math.round((basePrice + discountAmount) * 100) / 100
    const shortStayFee = p.shortStayFee ?? 0
    const cleaningFee = p.cleaningFee ?? 120
    const serviceFee = p.serviceFee ?? 0
    const taxes =
      p.taxes ??
      Math.round((basePrice + shortStayFee) * PANAMA_LODGING_TAX_RATE * 100) / 100
    const totalPrice =
      p.totalPrice ??
      Math.round((basePrice + shortStayFee + cleaningFee + serviceFee + taxes) * 100) / 100
    const dailyRate =
      p.dailyRate ?? Math.round((basePrice / Math.max(1, nights)) * 100) / 100

    await route.fulfill({
      status: options.status || 201,
      contentType: 'application/json',
      body: JSON.stringify({
        success: true,
        reservationCode: code,
        reservationId: 'mock-e2e-reservation-id',
        hostfullyLeadUid: null,
        status: 'pendiente',
        paymentStatus: 'pendiente',
        paymentMethod: 'pasarela_pendiente',
        paymentGatewayConfigured: false,
        propertyUid: body.propertyUid || SCOPED_UIDS.water,
        checkIn: body.checkIn || futureIsoDate(45),
        checkOut: body.checkOut || futureIsoDate(50),
        nights,
        guests: body.guests ?? 2,
        guest: {
          firstName: body.firstName || 'Guest',
          lastName: body.lastName || 'User',
          email: body.email || 'guest@example.com',
          phone: body.phone || null,
        },
        arrivingBy: body.arrivingBy || 'not_sure',
        specialRequests: body.specialRequests || null,
        pricing: {
          propertyUid: body.propertyUid || SCOPED_UIDS.water,
          propertyName: p.propertyName || 'WATER - Villa',
          checkIn: body.checkIn || futureIsoDate(45),
          checkOut: body.checkOut || futureIsoDate(50),
          guests: body.guests ?? 2,
          nights,
          dailyRate,
          nominalBasePrice,
          basePrice,
          discountAmount,
          discountPercent,
          discountLabel,
          shortStayFee,
          cleaningFee,
          serviceFee,
          taxes,
          totalPrice,
          currency: p.currency || 'USD',
          minStay: 1,
          maxPax: 7,
          available: true,
          isAvailable: true,
          canBook: true,
          source: 'default_rates',
        },
      }),
    })
  })

  return { payloads }
}

export interface MockAvailabilityOptionOverrides {
  compound?: Partial<{ available: boolean; canBook: boolean; minStay: number; unavailableReason: string }>
  water?: Partial<{ available: boolean; canBook: boolean; minStay: number; unavailableReason: string }>
  fire?: Partial<{ available: boolean; canBook: boolean; minStay: number; unavailableReason: string }>
  airUpperAvailable?: boolean
  airLowerAvailable?: boolean
  earthUpperAvailable?: boolean
  earthLowerAvailable?: boolean
  promoDiscountPercent?: number
}

export function buildMockAvailabilityPayload(
  checkIn: string,
  checkOut: string,
  guests: number,
  overrides: MockAvailabilityOptionOverrides = {}
) {
  const nights = Math.max(
    1,
    Math.round(
      (new Date(`${checkOut}T12:00:00`).getTime() -
        new Date(`${checkIn}T12:00:00`).getTime()) /
        864e5
    )
  )

  const makePricing = (
    propertyUid: string,
    propertyName: string,
    rate: number,
    cleaningFee: number,
    canBook: boolean,
    isAvailable: boolean,
    minStay: number,
    maxPax: number
  ) => {
    const rawBase = Math.round(rate * nights * 100) / 100
    const discountPercent = overrides.promoDiscountPercent ?? 0
    const discountAmount = discountPercent
      ? Math.round(rawBase * (discountPercent / 100) * 100) / 100
      : 0
    const discountLabel = discountAmount > 0 ? `Promo discount (${discountPercent}%)` : null
    const basePrice = Math.round((rawBase - discountAmount) * 100) / 100
    const shortStayFee = 0
    const serviceFee = 0
    const taxes = Math.round((basePrice + shortStayFee) * PANAMA_LODGING_TAX_RATE * 100) / 100
    const totalPrice =
      Math.round((basePrice + shortStayFee + cleaningFee + serviceFee + taxes) * 100) / 100
    return {
      propertyUid,
      propertyName,
      checkIn,
      checkOut,
      guests,
      nights,
      dailyRate: nights > 0 ? Math.round((basePrice / nights) * 100) / 100 : rate,
      nominalBasePrice: rawBase,
      basePrice,
      discountAmount,
      discountPercent,
      discountLabel,
      extraGuestFees: 0,
      shortStayFee,
      cleaningFee,
      serviceFee,
      taxes,
      totalPrice,
      currency: 'USD',
      minStay,
      maxPax,
      available: isAvailable,
      isAvailable,
      canBook,
      unavailableReason: canBook ? null : 'Unavailable',
      unavailableDates: isAvailable ? [] : [checkIn],
      errors: canBook ? [] : ['Unavailable'],
      source: 'default_rates' as const,
      nightlyBreakdown: [],
    }
  }

  const airUpperAvail = overrides.airUpperAvailable ?? true
  const airLowerAvail = overrides.airLowerAvailable ?? true
  const earthUpperAvail = overrides.earthUpperAvailable ?? true
  const earthLowerAvail = overrides.earthLowerAvailable ?? true

  const compoundMin = overrides.compound?.minStay ?? 1
  const compoundAvail = overrides.compound?.available ?? true
  const compoundCanBook =
    overrides.compound?.canBook ?? (compoundAvail && guests <= 26 && nights >= compoundMin)

  const waterMin = overrides.water?.minStay ?? 1
  const waterAvail = overrides.water?.available ?? true
  const waterCanBook =
    overrides.water?.canBook ?? (waterAvail && guests <= 7 && nights >= waterMin)

  const fireMin = overrides.fire?.minStay ?? 1
  const fireAvail = overrides.fire?.available ?? true
  const fireCanBook =
    overrides.fire?.canBook ?? (fireAvail && guests <= 7 && nights >= fireMin)

  const airUnits = [
    {
      propertyUid: SCOPED_UIDS.airUpper,
      labelKey: 'upper' as const,
      maxPax: 3,
      available: airUpperAvail,
      canBook: airUpperAvail && guests <= 3,
      ...(airUpperAvail && guests <= 3
        ? {}
        : {
            reason: !airUpperAvail
              ? 'Fechas ocupadas en el calendario.'
              : 'La capacidad máxima de AIR - Upper Flat es de 3 huéspedes.',
          }),
      pricing: makePricing(
        SCOPED_UIDS.airUpper,
        'AIR - Upper Flat',
        320,
        65,
        airUpperAvail && guests <= 3,
        airUpperAvail,
        1,
        3
      ),
    },
    {
      propertyUid: SCOPED_UIDS.airLower,
      labelKey: 'lower' as const,
      maxPax: 2,
      available: airLowerAvail,
      canBook: airLowerAvail && guests <= 2,
      ...(airLowerAvail && guests <= 2
        ? {}
        : {
            reason: !airLowerAvail
              ? 'Fechas ocupadas en el calendario.'
              : 'La capacidad máxima de AIR - Lower Flat es de 2 huéspedes.',
          }),
      pricing: makePricing(
        SCOPED_UIDS.airLower,
        'AIR - Lower Flat',
        320,
        65,
        airLowerAvail && guests <= 2,
        airLowerAvail,
        1,
        2
      ),
    },
  ]

  const airAvailableUnitUids = airUnits
    .filter((u) => u.available && guests <= u.maxPax)
    .map((u) => u.propertyUid)
  const airSelected =
    airUnits.find((u) => u.canBook) ??
    airUnits.find((u) => u.available && guests <= u.maxPax) ??
    airUnits.find((u) => guests <= u.maxPax) ??
    airUnits[0]
  const airMaxPax = Math.max(...airUnits.map((u) => u.maxPax))
  const airCanBook = airUnits.some((u) => u.canBook)
  const airAnyFitsAndAvail = airAvailableUnitUids.length > 0

  const earthUnits = [
    {
      propertyUid: SCOPED_UIDS.earthUpper,
      labelKey: 'upper' as const,
      maxPax: 3,
      available: earthUpperAvail,
      canBook: earthUpperAvail && guests <= 3,
      ...(earthUpperAvail && guests <= 3
        ? {}
        : {
            reason: !earthUpperAvail
              ? 'Fechas ocupadas en el calendario.'
              : 'La capacidad máxima de EARTH - Upper Flat es de 3 huéspedes.',
          }),
      pricing: makePricing(
        SCOPED_UIDS.earthUpper,
        'EARTH - Upper Flat',
        320,
        65,
        earthUpperAvail && guests <= 3,
        earthUpperAvail,
        1,
        3
      ),
    },
    {
      propertyUid: SCOPED_UIDS.earthLower,
      labelKey: 'lower' as const,
      maxPax: 2,
      available: earthLowerAvail,
      canBook: earthLowerAvail && guests <= 2,
      ...(earthLowerAvail && guests <= 2
        ? {}
        : {
            reason: !earthLowerAvail
              ? 'Fechas ocupadas en el calendario.'
              : 'La capacidad máxima de EARTH - Lower Flat es de 2 huéspedes.',
          }),
      pricing: makePricing(
        SCOPED_UIDS.earthLower,
        'EARTH - Lower Flat',
        320,
        65,
        earthLowerAvail && guests <= 2,
        earthLowerAvail,
        1,
        2
      ),
    },
  ]

  const earthAvailableUnitUids = earthUnits
    .filter((u) => u.available && guests <= u.maxPax)
    .map((u) => u.propertyUid)
  const earthSelected =
    earthUnits.find((u) => u.canBook) ??
    earthUnits.find((u) => u.available && guests <= u.maxPax) ??
    earthUnits.find((u) => guests <= u.maxPax) ??
    earthUnits[0]
  const earthMaxPax = Math.max(...earthUnits.map((u) => u.maxPax))
  const earthCanBook = earthUnits.some((u) => u.canBook)
  const earthAnyFitsAndAvail = earthAvailableUnitUids.length > 0

  return {
    checkIn,
    checkOut,
    nights,
    guests,
    options: [
      {
        key: 'compound',
        propertyUid: SCOPED_UIDS.compound,
        availableUnitUids: compoundAvail && guests <= 26 ? [SCOPED_UIDS.compound] : [],
        maxPax: 26,
        available: compoundAvail,
        canBook: compoundCanBook,
        unavailableReason: overrides.compound?.unavailableReason,
        minStay: compoundMin,
        pricing: makePricing(
          SCOPED_UIDS.compound,
          '4 Elements - Contadora Island (Full Complex)',
          2800,
          350,
          compoundCanBook,
          compoundAvail,
          compoundMin,
          26
        ),
        source: 'default_rates',
      },
      {
        key: 'water',
        propertyUid: SCOPED_UIDS.water,
        availableUnitUids: waterAvail && guests <= 7 ? [SCOPED_UIDS.water] : [],
        maxPax: 7,
        available: waterAvail,
        canBook: waterCanBook,
        unavailableReason:
          overrides.water?.unavailableReason ??
          (guests > 7
            ? 'Exceeds max capacity (7 guests)'
            : nights < waterMin
            ? `Minimum stay ${waterMin} nights`
            : undefined),
        minStay: waterMin,
        pricing: makePricing(
          SCOPED_UIDS.water,
          'WATER - Villa',
          750,
          120,
          waterCanBook,
          waterAvail,
          waterMin,
          7
        ),
        source: 'default_rates',
      },
      {
        key: 'fire',
        propertyUid: SCOPED_UIDS.fire,
        availableUnitUids: fireAvail && guests <= 7 ? [SCOPED_UIDS.fire] : [],
        maxPax: 7,
        available: fireAvail,
        canBook: fireCanBook,
        unavailableReason:
          overrides.fire?.unavailableReason ??
          (guests > 7 ? 'Exceeds max capacity (7 guests)' : undefined),
        minStay: fireMin,
        pricing: makePricing(
          SCOPED_UIDS.fire,
          'FIRE - Villa',
          750,
          120,
          fireCanBook,
          fireAvail,
          fireMin,
          7
        ),
        source: 'default_rates',
      },
      {
        key: 'air',
        propertyUid: airSelected.propertyUid,
        availableUnitUids: airAvailableUnitUids,
        units: airUnits,
        maxPax: airMaxPax,
        available: airAnyFitsAndAvail,
        canBook: airCanBook,
        unavailableReason:
          !airCanBook
            ? guests > airMaxPax
              ? 'Exceeds max capacity (3 guests)'
              : 'No Air suites available for selected dates'
            : undefined,
        minStay: 1,
        pricing: airSelected.pricing,
        source: 'default_rates',
      },
      {
        key: 'earth',
        propertyUid: earthSelected.propertyUid,
        availableUnitUids: earthAvailableUnitUids,
        units: earthUnits,
        maxPax: earthMaxPax,
        available: earthAnyFitsAndAvail,
        canBook: earthCanBook,
        unavailableReason:
          !earthCanBook
            ? guests > earthMaxPax
              ? 'Exceeds max capacity (3 guests)'
              : 'No Earth suites available for selected dates'
            : undefined,
        minStay: 1,
        pricing: earthSelected.pricing,
        source: 'default_rates',
      },
    ],
  }
}

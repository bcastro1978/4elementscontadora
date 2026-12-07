import { test, expect } from '@playwright/test'
import {
  SCOPED_UIDS,
  fillStep2Form,
  futureIsoDate,
  getBookingForm,
  getConfirmationView,
  getResultsPanel,
  getStep1Cards,
  getStep2Fields,
  getStep2Form,
  getStep2Summary,
  gotoHome,
  interceptBookingCreate,
  openDatesPopover,
  selectDateRangeNights,
  selectGuests,
  selectStep1Villa,
  selectVillaFilter,
  submitAvailabilitySearch,
  submitStep2Form,
  switchLocale,
} from './helpers/booking-helpers'

test.describe('Tier 4 — Real-World Guest Journeys (6 scenarios)', () => {
  test('T4-01 Couple Weekend Escape (EN, Desktop): 3-night Air Suite with Ferry Express arrival', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop couple journey runs on desktop-chrome')
    const { payloads } = await interceptBookingCreate(page, {
      reservationCode: '4EL-RES-10101',
    })

    await gotoHome(page)
    await selectDateRangeNights(page, 3)
    await selectVillaFilter(page, 'any')
    await selectGuests(page, 2)
    await submitAvailabilitySearch(page)

    await expect(getStep1Cards(page)).toHaveCount(5)
    await selectStep1Villa(page, /\bair\b/i)

    const sum = getStep2Summary(page)
    await expect(sum.locator('.bk-meta')).toContainText(/butler|transfer|airport|dock/i)

    await fillStep2Form(page, {
      firstName: 'Oliver',
      lastName: 'Bennett',
      email: 'oliver.bennett@example.com',
      phone: '+1 305 555 0144',
      arrivingBy: /ferry/i,
      specialRequests: 'Anniversary weekend — sunset champagne setup',
    })
    await submitStep2Form(page)

    await expect(getConfirmationView(page)).toContainText(/4EL-RES-10101/)
    await expect(getConfirmationView(page)).toContainText(/concierge|pending|payment/i)
    expect(payloads).toHaveLength(1)
    expect([SCOPED_UIDS.airUpper, SCOPED_UIDS.airLower]).toContain(
      payloads[0].propertyUid
    )
    expect(String(payloads[0].arrivingBy || '')).toMatch(/ferry/i)
  })

  test('T4-02 Family Vacation Switching Villas (ES, Desktop): 5 guests compare Water vs Fire and book Fire with Charter Flight', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop family journey runs on desktop-chrome')
    const { payloads } = await interceptBookingCreate(page, {
      reservationCode: '4EL-RES-20202',
    })

    await gotoHome(page)
    await switchLocale(page, 'es', false)
    await selectVillaFilter(page, 'any')
    await selectGuests(page, 5)
    await submitAvailabilitySearch(page)

    const airCard = getStep1Cards(page).filter({ hasText: /\bair\b/i }).first()
    await expect(airCard).toContainText(
      /[23]\s*(guests|huéspedes|hóspedes|pax)|(capacity|capacidad|capacidade|unavailable|no disponible|indisponível)/i
    )
    const airBtn = airCard.locator('.bk-sel, button').first()
    await expect(airBtn).toBeDisabled()

    await selectStep1Villa(page, /water/i)
    await getResultsPanel(page)
      .locator('.bk-rh-a .bk-link, button')
      .filter({ hasText: /volver a villas/i })
      .first()
      .click()

    await selectStep1Villa(page, /fire/i)
    await fillStep2Form(page, {
      firstName: 'Mariana',
      lastName: 'Castillo',
      email: 'mariana.castillo@example.com',
      arrivingBy: /charter|vuelo/i,
      specialRequests: 'Necesitamos cuna para bebé en habitación principal',
    })
    await submitStep2Form(page)

    await expect(getConfirmationView(page)).toContainText(/4EL-RES-20202/)
    expect(payloads).toHaveLength(1)
    expect(payloads[0].propertyUid).toBe(SCOPED_UIDS.fire)
    expect(payloads[0].locale).toBe('es')
  })

  test('T4-03 Wedding / Retreat Buyout (PT, Desktop): Full Compound for large group with Helicopter arrival', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop buyout journey runs on desktop-chrome')
    const { payloads } = await interceptBookingCreate(page, {
      reservationCode: '4EL-RES-30303',
    })

    await gotoHome(page)
    await switchLocale(page, 'pt', false)
    await selectDateRangeNights(page, 4)
    await selectVillaFilter(page, 'compound')

    // Select highest available guest count in BookingBar (8 or 16/18/26 depending on selector cap)
    const guestSelect = getBookingForm(page).locator('.bk-guests select')
    if ((await guestSelect.count()) > 0) {
      const opts = guestSelect.first().locator('option')
      const optCount = await opts.count()
      const lastVal = (await opts.nth(optCount - 1).getAttribute('value')) || ''
      await guestSelect.first().selectOption(lastVal)
    } else {
      await getBookingForm(page).locator('.bk-guests').first().click()
      const guestBtns = page.locator(
        '[role="listbox"] button, [role="listbox"] [role="option"], div[data-open] button, [data-headlessui-state="open"] button, .bk-guests ~ div button'
      )
      const count = await guestBtns.count()
      expect(count).toBeGreaterThanOrEqual(8)
      await guestBtns.nth(count - 1).click()
    }

    await submitAvailabilitySearch(page)
    await selectStep1Villa(page, /complejo|compound|complexo/i)

    const sumText = await getStep2Summary(page).locator('dl').innerText()
    expect(sumText).toMatch(/10%|imposto|tax/i)
    expect(sumText).toMatch(/total/i)

    await fillStep2Form(page, {
      firstName: 'Fernanda',
      lastName: 'Almeida',
      email: 'fernanda.almeida@example.com',
      arrivingBy: /helic/i,
      specialRequests: 'Retiro corporativo e recepção ao pôr do sol',
    })
    await submitStep2Form(page)

    await expect(getConfirmationView(page)).toContainText(/4EL-RES-30303/)
    expect(payloads).toHaveLength(1)
    expect(payloads[0].propertyUid).toBe(SCOPED_UIDS.compound)
    expect(payloads[0].locale).toBe('pt')
  })

  test('T4-04 Mobile Traveler Correcting Search (EN, Mobile 390x844): CHANGE SEARCH + drawer locale + Private Yacht', async ({
    page,
    isMobile,
  }) => {
    if (!isMobile) {
      await page.setViewportSize({ width: 390, height: 844 })
    }
    const { payloads } = await interceptBookingCreate(page, {
      reservationCode: '4EL-RES-40404',
    })

    await gotoHome(page)
    await selectVillaFilter(page, 'water')
    await submitAvailabilitySearch(page)
    await selectStep1Villa(page, /water/i)

    await getResultsPanel(page)
      .locator('.bk-rh-a .bk-link, button')
      .filter({ hasText: /change search/i })
      .first()
      .click()

    await selectDateRangeNights(page, 4)
    await switchLocale(page, 'es', true)
    await switchLocale(page, 'en', true)
    await submitAvailabilitySearch(page)
    await selectStep1Villa(page, /water/i)

    // Verify 1-column mobile layout & zero horizontal overflow
    const sumBox = await getStep2Summary(page).boundingBox()
    const formBox = await getStep2Form(page).boundingBox()
    expect(sumBox!.y + sumBox!.height).toBeLessThanOrEqual(formBox!.y + 5)
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)
    ).toBe(true)

    await fillStep2Form(page, {
      firstName: 'Liam',
      lastName: 'Turner',
      email: 'liam.turner@example.com',
      arrivingBy: /yacht/i,
    })
    await submitStep2Form(page)
    await expect(getConfirmationView(page)).toContainText(/4EL-RES-40404/)
    expect(payloads).toHaveLength(1)
    expect(String(payloads[0].arrivingBy || '')).toMatch(/yacht/i)
  })

  test('T4-05 Validation & Transient 500 Error Recovery (ES, Desktop): preserves form inputs and succeeds on retry', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop recovery journey runs on desktop-chrome')
    const { payloads } = await interceptBookingCreate(page, {
      reservationCode: '4EL-RES-50505',
      onceFailStatus: 500,
      onceFailError: 'Error temporal del servidor. Intenta de nuevo.',
    })

    await gotoHome(page)
    await switchLocale(page, 'es', false)
    await selectVillaFilter(page, 'fire')
    await submitAvailabilitySearch(page)
    await selectStep1Villa(page, /fire/i)

    // 1. Trigger client-side validation error (missing lastName + invalid email)
    await fillStep2Form(page, {
      firstName: 'Gabriela',
      lastName: '',
      email: 'invalid-email',
    })
    await submitStep2Form(page)
    expect(payloads).toHaveLength(0)
    await expect(getStep2Fields(page).errorBox).toBeVisible()

    // 2. Fix inputs -> hit transient 500 once -> inputs stay preserved
    await fillStep2Form(page, {
      lastName: 'Navarro',
      email: 'gabriela.navarro@example.com',
      specialRequests: 'Llegada en la tarde',
    })
    await submitStep2Form(page)
    expect(payloads).toHaveLength(1)
    await expect(getStep2Fields(page).errorBox).toContainText(/error|intenta/i)
    await expect(getStep2Fields(page).firstName).toHaveValue('Gabriela')
    await expect(getStep2Fields(page).lastName).toHaveValue('Navarro')
    await expect(getStep2Fields(page).specialRequests).toHaveValue('Llegada en la tarde')

    // 3. Retry -> succeeds with 201 and Confirmation
    await submitStep2Form(page)
    expect(payloads).toHaveLength(2)
    await expect(getConfirmationView(page)).toContainText(/4EL-RES-50505/)
  })

  test('T4-06 Date-Bridge Avoidance & Unblocked Window Booking (EN, Desktop)', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop date-bridge journey runs on desktop-chrome')
    const blockedIso = futureIsoDate(22)
    await page.route('**/api/hostfully/calendar**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          propertyUid: SCOPED_UIDS.water,
          source: 'default_rates',
          defaultDailyRate: 750,
          entries: [
            {
              date: blockedIso,
              pricing: { currency: 'USD', value: 750 },
              availability: {
                unavailable: true,
                availableForCheckIn: false,
                availableForCheckOut: true,
                minimumStayLength: 1,
              },
            },
          ],
        }),
      })
    })
    const { payloads } = await interceptBookingCreate(page, {
      reservationCode: '4EL-RES-60606',
    })

    await gotoHome(page)
    await selectVillaFilter(page, 'water')
    const picker = await openDatesPopover(page)
    await expect(picker.locator('.react-datepicker__day--disabled').last()).toBeVisible()
    await page.keyboard.press('Escape')

    // Pick a clean unblocked 4-night range in next month
    await selectDateRangeNights(page, 4)
    await submitAvailabilitySearch(page)
    await selectStep1Villa(page, /water/i)
    await expect(getStep2Form(page)).toBeVisible()

    await fillStep2Form(page, {
      firstName: 'Noah',
      lastName: 'Keller',
      email: 'noah.keller@example.com',
    })
    await submitStep2Form(page)
    await expect(getConfirmationView(page)).toContainText(/4EL-RES-60606/)
    expect(payloads).toHaveLength(1)
  })
})

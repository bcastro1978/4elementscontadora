import { test, expect } from '@playwright/test'
import {
  SCOPED_UIDS,
  buildMockAvailabilityPayload,
  fillPromoCode,
  fillStep2Form,
  futureWindow,
  getBookingForm,
  getConfirmationView,
  getPromoInput,
  getResultsPanel,
  getStep1Cards,
  getStep2Fields,
  getStep2Form,
  getStep2Summary,
  gotoHome,
  interceptBookingCreate,
  selectDateRangeNights,
  selectGuests,
  selectStep1Villa,
  selectVillaFilter,
  submitAvailabilitySearch,
  submitStep2Form,
  switchLocale,
} from './helpers/booking-helpers'

test.describe('Tier 3 — Cross-Feature Pairwise Combinations (8 tests)', () => {
  test('T3-01 F1+F3+F6: Mid-flow ES/EN/PT switch in Step 2 translates live without losing typed guest inputs', async ({
    page,
    isMobile,
  }) => {
    await gotoHome(page)
    await selectVillaFilter(page, 'water')
    await submitAvailabilitySearch(page)
    await selectStep1Villa(page, /water/i)

    await fillStep2Form(page, {
      firstName: 'Ana',
      lastName: 'Morales',
      email: 'ana.morales@example.com',
    })

    await switchLocale(page, 'es', isMobile)
    await expect(getResultsPanel(page).locator('.bk-eyebrow')).toContainText(/paso 2 de 2/i)
    await expect(getStep2Fields(page).firstName).toHaveValue('Ana')
    await expect(getStep2Fields(page).email).toHaveValue('ana.morales@example.com')

    await switchLocale(page, 'pt', isMobile)
    await expect(getResultsPanel(page).locator('.bk-eyebrow')).toContainText(/passo 2 de 2/i)
    await expect(getStep2Fields(page).firstName).toHaveValue('Ana')
    await expect(getStep2Fields(page).submitBtn).toContainText(/solicitar reserva/i)
  })

  test('T3-02 F1+F2+F3+F4: BACK TO VILLAS preserves 4 guests & promo code and switching to Fire updates .bk-sum', async ({
    page,
  }) => {
    await gotoHome(page)
    await selectVillaFilter(page, 'any')
    await selectGuests(page, 4)
    await fillPromoCode(page, 'FAMILY4')
    await submitAvailabilitySearch(page)

    await selectStep1Villa(page, /complejo|compound|complexo/i)
    await expect(getStep2Summary(page)).toContainText(/4\s*(guests|huéspedes|hóspedes)/i)
    const compoundTotal = await getStep2Summary(page).locator('dl').innerText()

    await getResultsPanel(page)
      .locator('.bk-rh-a .bk-link, button')
      .filter({ hasText: /back to villas|volver a villas|voltar/i })
      .first()
      .click()

    await expect(page.locator('.bk-res .bk-grid')).toBeVisible()
    await expect(getPromoInput(page)).toHaveValue('FAMILY4')
    await selectStep1Villa(page, /fire/i)
    await expect(getResultsPanel(page).locator('.bk-rh h3')).toContainText(/fire/i)
    await expect(getStep2Summary(page)).toContainText(/4\s*(guests|huéspedes|hóspedes)/i)
    await expect(getPromoInput(page)).toHaveValue('FAMILY4')
    const fireTotal = await getStep2Summary(page).locator('dl').innerText()
    expect(fireTotal).not.toBe(compoundTotal)
  })

  test('T3-03 F1+F2+F3+F7: CHANGE SEARCH recalculates 2 guests/3 nights -> 5 guests/5 nights and marks Earth over-capacity', async ({
    page,
  }) => {
    await gotoHome(page)
    await selectDateRangeNights(page, 3)
    await selectVillaFilter(page, 'any')
    await selectGuests(page, 2)
    await submitAvailabilitySearch(page)
    await selectStep1Villa(page, /earth/i)

    await getResultsPanel(page)
      .locator('.bk-rh-a .bk-link, button')
      .filter({ hasText: /change search|cambiar búsqueda|alterar busca/i })
      .first()
      .click()

    await selectDateRangeNights(page, 5)
    await selectGuests(page, 5)
    await submitAvailabilitySearch(page)

    const earthCard = getStep1Cards(page).filter({ hasText: /earth/i }).first()
    await expect(earthCard).toContainText(
      /[23]\s*(guests|huéspedes|hóspedes|pax)|(capacity|capacidad|capacidade|unavailable|no disponible|indisponível)/i
    )
    await expect(earthCard.locator('.bk-sel, button').first()).toBeDisabled()
    const waterCard = getStep1Cards(page).filter({ hasText: /water/i }).first()
    await expect(waterCard.locator('.bk-sel, button').first()).toBeEnabled()
  })

  test('T3-04 F1+F4+F5+F7: Promo code + dynamic rates + ARRIVING BY Helicopter + submit reaches Confirmation', async ({
    page,
  }) => {
    const { payloads } = await interceptBookingCreate(page, {
      reservationCode: '4EL-RES-64210',
    })
    await gotoHome(page)
    await fillPromoCode(page, 'HELI10')
    await selectVillaFilter(page, 'water')
    await submitAvailabilitySearch(page)
    await selectStep1Villa(page, /water/i)

    await fillStep2Form(page, {
      firstName: 'Rodrigo',
      lastName: 'Alvarez',
      email: 'rodrigo@example.com',
      phone: '+507 6999-1122',
      arrivingBy: /helic/i,
      specialRequests: 'Helipad arrival at 15:00',
    })
    await submitStep2Form(page)

    await expect(getConfirmationView(page)).toContainText(/4EL-RES-64210/)
    expect(payloads).toHaveLength(1)
    expect(payloads[0].promoCode).toBe('HELI10')
    expect(String(payloads[0].arrivingBy || '')).toMatch(/helic/i)
  })

  test('T3-05 F2+F6+F8: Desktop (1440x900) ES & Mobile (390x844) PT visual + locale sweep', async ({
    page,
    isMobile,
  }) => {
    await interceptBookingCreate(page, { reservationCode: '4EL-RES-70001' })

    if (!isMobile) {
      await page.setViewportSize({ width: 1440, height: 900 })
      await gotoHome(page)
      await switchLocale(page, 'es', false)
      await selectVillaFilter(page, 'water')
      await submitAvailabilitySearch(page)
      await selectStep1Villa(page, /water/i)

      const sumBox = await getStep2Summary(page).boundingBox()
      const formBox = await getStep2Form(page).boundingBox()
      expect(sumBox!.x).toBeLessThan(formBox!.x)
      expect(await getStep2Summary(page).evaluate((e) => getComputedStyle(e).backgroundColor)).toBe(
        'rgb(243, 235, 221)'
      )
    } else {
      await gotoHome(page)
      await switchLocale(page, 'pt', true)
      await selectVillaFilter(page, 'water')
      await submitAvailabilitySearch(page)
      await selectStep1Villa(page, /water/i)

      const sumBox = await getStep2Summary(page).boundingBox()
      const formBox = await getStep2Form(page).boundingBox()
      expect(sumBox!.y + sumBox!.height).toBeLessThanOrEqual(formBox!.y + 5)
    }

    const noOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth
    )
    expect(noOverflow).toBe(true)

    await fillStep2Form(page, {
      firstName: 'Beatriz',
      lastName: 'Lima',
      email: 'beatriz@example.com',
    })
    await submitStep2Form(page)
    await expect(getConfirmationView(page)).toContainText(/4EL-RES-70001/)
  })

  test('T3-06 F2+F4+F7: Air Upper/Lower unit selection + invalid email validation recovery -> submit', async ({
    page,
  }) => {
    const win = futureWindow(55, 3)
    await page.route('**/api/hostfully/availability', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(
          buildMockAvailabilityPayload(win.checkIn, win.checkOut, 2, {
            airUpperAvailable: true,
            airLowerAvailable: false,
          })
        ),
      })
    })
    const { payloads } = await interceptBookingCreate(page, {
      reservationCode: '4EL-RES-51234',
    })

    await gotoHome(page)
    await selectVillaFilter(page, 'any')
    await selectGuests(page, 2)
    await submitAvailabilitySearch(page)
    await selectStep1Villa(page, /\bair\b/i)

    await fillStep2Form(page, {
      firstName: 'Daniel',
      lastName: 'Suarez',
      email: 'bad-email',
    })
    await submitStep2Form(page)
    expect(payloads).toHaveLength(0)
    await expect(getStep2Fields(page).errorBox).toBeVisible()

    await fillStep2Form(page, { email: 'daniel.suarez@example.com' })
    await submitStep2Form(page)
    await expect(getConfirmationView(page)).toContainText(/4EL-RES-51234/)
    expect(payloads).toHaveLength(1)
    expect(payloads[0].propertyUid).toBe(SCOPED_UIDS.airUpper)
  })

  test('T3-07 F1+F2+F4: Guest capacity vs Step 2 summary consistency for 4 guests', async ({
    page,
  }) => {
    await gotoHome(page)
    await selectVillaFilter(page, 'any')
    await selectGuests(page, 4)
    await submitAvailabilitySearch(page)

    const airCard = getStep1Cards(page).filter({ hasText: /\bair\b/i }).first()
    const earthCard = getStep1Cards(page).filter({ hasText: /earth/i }).first()
    for (const flatCard of [airCard, earthCard]) {
      await expect(flatCard).toContainText(
        /[23]\s*(guests|huéspedes|hóspedes|pax)|(capacity|capacidad|capacidade|unavailable|no disponible|indisponível)/i
      )
      await expect(flatCard.locator('.bk-sel, button').first()).toBeDisabled()
    }

    await selectStep1Villa(page, /water/i)
    await expect(getStep2Summary(page)).toContainText(/4\s*(guests|huéspedes|hóspedes)/i)
  })

  test('T3-08 F3+F4+F5: Close (.bk-x), reopen .bk-res, and submit with optional fields omitted', async ({
    page,
  }) => {
    const { payloads } = await interceptBookingCreate(page, {
      reservationCode: '4EL-RES-88990',
    })
    await gotoHome(page)
    await selectVillaFilter(page, 'fire')
    await submitAvailabilitySearch(page)

    await getResultsPanel(page).locator('.bk-x').first().click()
    await expect(getResultsPanel(page)).toBeHidden()

    await submitAvailabilitySearch(page)
    await selectStep1Villa(page, /fire/i)

    await fillStep2Form(page, {
      firstName: 'Clara',
      lastName: 'Vargas',
      email: 'clara@example.com',
    })
    await submitStep2Form(page)

    await expect(getConfirmationView(page)).toContainText(/4EL-RES-88990/)
    expect(payloads).toHaveLength(1)
    expect(payloads[0].propertyUid).toBe(SCOPED_UIDS.fire)
  })
})

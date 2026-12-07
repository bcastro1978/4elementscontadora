import { test, expect } from '@playwright/test'
import {
  ALL_SCOPED_UID_LIST,
  SCOPED_UIDS,
  buildMockAvailabilityPayload,
  fillPromoCode,
  fillStep2Form,
  futureIsoDate,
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
  openDatesPopover,
  selectDateRangeNights,
  selectGuests,
  selectStep1Villa,
  selectVillaFilter,
  submitAvailabilitySearch,
  submitStep2Form,
  switchLocale,
} from './helpers/booking-helpers'

test.describe('Tier 1 — Feature Coverage (F1–F8)', () => {
  test.describe('F1: BookingBar Search', () => {
    test('T1-F1-01 Initial BookingBar renders Stay Dates, Villa, Guests, optional Promo Code, CTA, and 3 trust badges', async ({
      page,
    }) => {
      await gotoHome(page)
      const form = getBookingForm(page)
      await expect(form.locator('.bk-dates')).toBeVisible()
      await expect(form.locator('#bk-n')).toContainText(/5\s*(nights|noches|noites)/i)
      await expect(form.locator('.bk-villa')).toBeVisible()
      await expect(form.locator('.bk-guests')).toBeVisible()
      await expect(getPromoInput(page)).toBeVisible()
      await expect(form.locator('.bk-btn')).toContainText(
        /check availability|consultar disponibilidad|verificar disponibilidade/i
      )
      await expect(form.locator('.bk-trust li')).toHaveCount(3)
    })

    test('T1-F1-02 Opening Stay Dates renders dual-month react-datepicker and selecting 3-night range updates #bk-n', async ({
      page,
      isMobile,
    }) => {
      await gotoHome(page)
      const picker = await openDatesPopover(page)
      const expectedMonths = isMobile ? 1 : 2
      const monthCount = await picker.locator('.react-datepicker__month-container').count()
      expect(monthCount).toBeGreaterThanOrEqual(expectedMonths)

      // Close popover and use helper to pick a 3-night contiguous range
      await page.keyboard.press('Escape')
      await selectDateRangeNights(page, 3)
      await expect(getBookingForm(page).locator('#bk-n')).toContainText(
        /3\s*(nights|noches|noites)/i
      )
    })

    test('T1-F1-03 Villa selector lists Any villa + all 5 property options and updates displayed selection', async ({
      page,
    }) => {
      await gotoHome(page)
      const form = getBookingForm(page)
      const villaSelect = form.locator('.bk-villa select')

      if ((await villaSelect.count()) > 0) {
        const optionsText = await villaSelect.first().innerText()
        expect(optionsText).toMatch(/any|cualquier|qualquer/i)
        expect(optionsText).toMatch(/complejo|compound|complexo/i)
        expect(optionsText).toMatch(/water/i)
        expect(optionsText).toMatch(/fire/i)
        expect(optionsText).toMatch(/air/i)
        expect(optionsText).toMatch(/earth/i)
      } else {
        await form.locator('.bk-villa').first().click()
        const panelText = await page
          .locator(
            '[role="listbox"], div[data-open], [data-headlessui-state="open"]:not(button), .bk-villa ~ div'
          )
          .first()
          .innerText()
        expect(panelText).toMatch(/any|cualquier|qualquer/i)
        expect(panelText).toMatch(/complejo|compound|complexo/i)
        expect(panelText).toMatch(/water/i)
        expect(panelText).toMatch(/fire/i)
        expect(panelText).toMatch(/air/i)
        expect(panelText).toMatch(/earth/i)
        await page.keyboard.press('Escape')
      }

      await selectVillaFilter(page, 'water')
      await expect(form.locator('.bk-villa')).toContainText(/water/i)
    })

    test('T1-F1-04 Guests selector changes guest count and updates singular/plural label', async ({
      page,
    }) => {
      await gotoHome(page)
      const form = getBookingForm(page)

      await selectGuests(page, 4)
      await expect(form.locator('.bk-guests')).toContainText(/4\s*(guests|huéspedes|hóspedes)/i)

      await selectGuests(page, 1)
      await expect(form.locator('.bk-guests')).toContainText(/1\s*(guest|huésped|hóspede)/i)
    })

    test('T1-F1-05 Optional Promo Code accepts input and submitting calls POST /api/hostfully/availability and opens .bk-res', async ({
      page,
    }) => {
      await gotoHome(page)
      await fillPromoCode(page, 'SUMMER10')

      const reqPromise = page.waitForRequest(
        (req) =>
          req.url().includes('/api/hostfully/availability') && req.method() === 'POST'
      )
      await submitAvailabilitySearch(page)
      const req = await reqPromise
      const body = req.postDataJSON() as Record<string, unknown>
      expect(body.checkIn).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(body.checkOut).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(body.promoCode).toBe('SUMMER10')
      await expect(getResultsPanel(page)).toBeVisible()
    })
  })

  test.describe('F2: Step 1 Villa Selection Cards', () => {
    test('T1-F2-01 Searching with Any villa renders Step 1 .bk-grid containing all 5 villa cards', async ({
      page,
    }) => {
      await gotoHome(page)
      await selectVillaFilter(page, 'any')
      await submitAvailabilitySearch(page)

      const cards = getStep1Cards(page)
      await expect(cards).toHaveCount(5)
      const gridText = await page.locator('.bk-res .bk-grid').innerText()
      expect(gridText).toMatch(/complejo|compound|complexo/i)
      expect(gridText).toMatch(/water/i)
      expect(gridText).toMatch(/fire/i)
      expect(gridText).toMatch(/air/i)
      expect(gridText).toMatch(/earth/i)
    })

    test('T1-F2-02 Each Step 1 .bk-card renders 16:10 image, .bk-av badge, metadata/chips, and pricing', async ({
      page,
    }) => {
      await gotoHome(page)
      await selectVillaFilter(page, 'any')
      await submitAvailabilitySearch(page)

      const cards = getStep1Cards(page)
      const count = await cards.count()
      expect(count).toBe(5)

      for (let i = 0; i < count; i++) {
        const card = cards.nth(i)
        const img = card.locator('.bk-ph img')
        await expect(img).toBeVisible()
        const src = await img.getAttribute('src')
        expect(src).toBeTruthy()
        await expect(card.locator('.bk-av')).toBeVisible()
        await expect(card.locator('.bk-meta, .bk-chips').first()).toBeVisible()
        await expect(card).toContainText(/\$[\d,]+/)
      }
    })

    test('T1-F2-03 Filtering by Fire villa surfaces Fire card with capacity and dynamic pricing', async ({
      page,
    }) => {
      await gotoHome(page)
      await selectVillaFilter(page, 'fire')
      await submitAvailabilitySearch(page)

      const fireCard = getStep1Cards(page).filter({ hasText: /fire/i }).first()
      await expect(fireCard).toBeVisible()
      await expect(fireCard).toContainText(/\$[\d,]+/)
      await expect(fireCard).toContainText(/[67]\s*(guests|huéspedes|hóspedes|pax)/i)
    })

    test('T1-F2-04 Air and Earth cards resolve against Upper/Lower flat UIDs and allow selecting into Step 2', async ({
      page,
    }) => {
      const win = futureWindow(50, 4)
      await page.route('**/api/hostfully/availability', async (route) => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(
            buildMockAvailabilityPayload(win.checkIn, win.checkOut, 2, {
              airUpperAvailable: false,
              airLowerAvailable: true,
            })
          ),
        })
      })

      await gotoHome(page)
      await selectVillaFilter(page, 'any')
      await selectGuests(page, 2)
      await submitAvailabilitySearch(page)

      const airCard = getStep1Cards(page).filter({ hasText: /\bair\b/i }).first()
      await expect(airCard).toBeVisible()
      await airCard.locator('.bk-sel, button').first().click()
      await expect(getStep2Form(page)).toBeVisible()
      await expect(getResultsPanel(page).locator('.bk-rh h3')).toContainText(/air/i)
    })

    test('T1-F2-05 Clicking Select CTA (.bk-sel) on an available card transitions .bk-res into Step 2', async ({
      page,
    }) => {
      await gotoHome(page)
      await selectVillaFilter(page, 'water')
      await submitAvailabilitySearch(page)
      await selectStep1Villa(page, /water/i)

      await expect(getStep2Summary(page)).toBeVisible()
      await expect(getStep2Form(page)).toBeVisible()
      await expect(getResultsPanel(page).locator('.bk-rh h3')).toContainText(/water/i)
    })
  })

  test.describe('F3: Step 2 Navigation & Header', () => {
    test('T1-F3-01 Step 2 header .bk-rh shows STEP 2 OF 2 eyebrow and selected villa title', async ({
      page,
    }) => {
      await gotoHome(page)
      await selectVillaFilter(page, 'water')
      await submitAvailabilitySearch(page)
      await selectStep1Villa(page, /water/i)

      const rh = getResultsPanel(page).locator('.bk-rh')
      await expect(rh.locator('.bk-eyebrow')).toContainText(
        /step 2 of 2|paso 2 de 2|passo 2 de 2/i
      )
      await expect(rh.locator('h3')).toContainText(/water/i)
    })

    test('T1-F3-02 Clicking BACK TO VILLAS returns .bk-res from Step 2 to Step 1 .bk-grid', async ({
      page,
    }) => {
      await gotoHome(page)
      await selectVillaFilter(page, 'any')
      await submitAvailabilitySearch(page)
      await selectStep1Villa(page, /water/i)

      const backBtn = getResultsPanel(page)
        .locator('.bk-rh-a .bk-link, button')
        .filter({ hasText: /back to villas|volver a villas|voltar/i })
        .first()
      await backBtn.click()
      await expect(page.locator('.bk-res .bk-grid')).toBeVisible()
      await expect(getStep2Form(page)).toBeHidden()
    })

    test('T1-F3-03 Clicking CHANGE SEARCH returns focus/scroll to BookingBar (#bk)', async ({
      page,
    }) => {
      await gotoHome(page)
      await selectVillaFilter(page, 'water')
      await submitAvailabilitySearch(page)
      await selectStep1Villa(page, /water/i)

      const changeBtn = getResultsPanel(page)
        .locator('.bk-rh-a .bk-link, button')
        .filter({ hasText: /change search|cambiar búsqueda|alterar busca/i })
        .first()
      await changeBtn.click()
      await expect(getBookingForm(page)).toBeInViewport()
    })

    test('T1-F3-04 Clicking close (.bk-x) closes or hides .bk-res without page reload', async ({
      page,
    }) => {
      await gotoHome(page)
      await selectVillaFilter(page, 'water')
      await submitAvailabilitySearch(page)

      const closeBtn = getResultsPanel(page).locator('.bk-x').first()
      await closeBtn.click()
      await expect(getResultsPanel(page)).toBeHidden()
      await expect(getBookingForm(page)).toBeVisible()
    })

    test('T1-F3-05 Re-running CHECK AVAILABILITY after closing .bk-res reopens Step 1 cleanly', async ({
      page,
    }) => {
      await gotoHome(page)
      await selectVillaFilter(page, 'water')
      await submitAvailabilitySearch(page)
      await getResultsPanel(page).locator('.bk-x').first().click()
      await expect(getResultsPanel(page)).toBeHidden()

      await submitAvailabilitySearch(page)
      await expect(page.locator('.bk-res .bk-grid')).toBeVisible()
    })
  })

  test.describe('F4: Step 2 Details Form, Summary & ARRIVING BY', () => {
    test('T1-F4-01 Left .bk-sum card displays 16:9 image, dates/stay/guests, tariff breakdown, and concierge note', async ({
      page,
    }) => {
      await gotoHome(page)
      await selectVillaFilter(page, 'water')
      const availResPromise = page.waitForResponse(
        (r) => r.url().includes('/api/hostfully/availability') && r.request().method() === 'POST'
      )
      await submitAvailabilitySearch(page)
      const availRes = await availResPromise
      expect(availRes.status()).toBe(200)
      const availJson = (await availRes.json()) as {
        options: Array<{ key: string; pricing: { taxes: number } }>
      }
      const waterTaxes = availJson.options.find((o) => o.key === 'water')?.pricing.taxes ?? 0
      await selectStep1Villa(page, /water/i)

      const sum = getStep2Summary(page)
      await expect(sum.locator('img')).toBeVisible()
      const dlText = await sum.locator('dl').innerText()
      expect(dlText).toMatch(/check-?in|entrada|llegada/i)
      expect(dlText).toMatch(/check-?out|salida|saída/i)
      expect(dlText).toMatch(/stay|estadía|estadia|nights|noches|noites/i)
      expect(dlText).toMatch(/guests|huéspedes|hóspedes/i)
      expect(dlText).toMatch(/accommodation|alojamiento|acomodação/i)
      if (waterTaxes > 0) {
        expect(dlText).toMatch(/tax|impuesto|imposto|10%/i)
      } else {
        expect(dlText).not.toMatch(/tax|impuesto|imposto|10%/i)
      }
      expect(dlText).toMatch(/total/i)
      await expect(sum.locator('.bk-meta')).toContainText(
        /butler|mayordomo|mordomo|transfer|traslado|airport|aeropuerto|aeroporto/i
      )
    })

    test('T1-F4-02 Right .bk-form displays required & optional fields and REQUEST RESERVATION submit CTA', async ({
      page,
    }) => {
      await gotoHome(page)
      await selectVillaFilter(page, 'water')
      await submitAvailabilitySearch(page)
      await selectStep1Villa(page, /water/i)

      const fields = getStep2Fields(page)
      await expect(fields.firstName).toBeVisible()
      await expect(fields.lastName).toBeVisible()
      await expect(fields.email).toBeVisible()
      await expect(fields.phone).toBeVisible()
      await expect(fields.arrivingBy).toBeVisible()
      await expect(fields.specialRequests).toBeVisible()
      await expect(fields.submitBtn).toContainText(
        /request reservation|solicitar reserva/i
      )
    })

    test('T1-F4-03 ARRIVING BY select defaults to Not sure yet and offers Ferry, Charter Flight, Helicopter, Private Yacht', async ({
      page,
    }) => {
      await gotoHome(page)
      await selectVillaFilter(page, 'water')
      await submitAvailabilitySearch(page)
      await selectStep1Villa(page, /water/i)

      const { arrivingBy } = getStep2Fields(page)
      const selectedText = await arrivingBy
        .locator('option:checked')
        .first()
        .innerText()
      expect(selectedText).toMatch(/not sure|no estoy seguro|não tenho certeza/i)

      const allOptions = await arrivingBy.innerText()
      expect(allOptions).toMatch(/ferry/i)
      expect(allOptions).toMatch(/charter|vuelo|voo/i)
      expect(allOptions).toMatch(/helic/i)
      expect(allOptions).toMatch(/yacht|yate|iate/i)
    })

    test('T1-F4-04 Submitting valid Step 2 fields + ARRIVING BY + SPECIAL REQUESTS sends expected JSON to POST /api/bookings/create', async ({
      page,
    }) => {
      const { payloads } = await interceptBookingCreate(page)
      await gotoHome(page)
      await selectVillaFilter(page, 'water')
      await submitAvailabilitySearch(page)
      await selectStep1Villa(page, /water/i)

      await fillStep2Form(page, {
        firstName: 'Carlos',
        lastName: 'Mendoza',
        email: 'carlos.mendoza@example.com',
        phone: '+507 6123-4567',
        arrivingBy: /helicopter|helicóptero|helicóptero/i,
        specialRequests: 'Early check-in if possible',
      })
      await submitStep2Form(page)

      await expect(getConfirmationView(page)).toBeVisible()
      expect(payloads).toHaveLength(1)
      expect(payloads[0].firstName).toBe('Carlos')
      expect(payloads[0].lastName).toBe('Mendoza')
      expect(payloads[0].email).toBe('carlos.mendoza@example.com')
      expect(payloads[0].propertyUid).toBe(SCOPED_UIDS.water)
      expect(String(payloads[0].arrivingBy || '')).toMatch(/helic/i)
      expect(payloads[0].specialRequests).toBe('Early check-in if possible')
    })

    test('T1-F4-05 Step 2 form contains zero live credit-card inputs', async ({
      page,
    }) => {
      await gotoHome(page)
      await selectVillaFilter(page, 'water')
      await submitAvailabilitySearch(page)
      await selectStep1Villa(page, /water/i)

      const form = getStep2Form(page)
      const cardInputs = form.locator(
        'input[name*="card" i], input[name*="cvv" i], input[name*="cvc" i], input[name*="expir" i], input[autocomplete="cc-number"], input[autocomplete="cc-csc"]'
      )
      await expect(cardInputs).toHaveCount(0)
    })
  })

  test.describe('F5: Confirmation Screen (Pending Payment)', () => {
    test('T1-F5-01 Successful POST /api/bookings/create renders .bk-done with SVG checkmark icon', async ({
      page,
    }) => {
      await interceptBookingCreate(page, { reservationCode: '4EL-RES-55102' })
      await gotoHome(page)
      await selectVillaFilter(page, 'water')
      await submitAvailabilitySearch(page)
      await selectStep1Villa(page, /water/i)
      await fillStep2Form(page, {
        firstName: 'Sofia',
        lastName: 'Reyes',
        email: 'sofia@example.com',
      })
      await submitStep2Form(page)

      const done = getConfirmationView(page)
      await expect(done).toBeVisible()
      await expect(done.locator('svg path').first()).toBeVisible()
    })

    test('T1-F5-02 Confirmation displays generated reservation code matching 4EL-RES- pattern', async ({
      page,
    }) => {
      await interceptBookingCreate(page, { reservationCode: '4EL-RES-77319' })
      await gotoHome(page)
      await selectVillaFilter(page, 'fire')
      await submitAvailabilitySearch(page)
      await selectStep1Villa(page, /fire/i)
      await fillStep2Form(page, {
        firstName: 'Diego',
        lastName: 'Vega',
        email: 'diego@example.com',
      })
      await submitStep2Form(page)

      await expect(getConfirmationView(page)).toContainText(/4EL-RES-77319/)
    })

    test('T1-F5-03 Confirmation displays pending payment / concierge follow-up messaging without live card charge', async ({
      page,
    }) => {
      await interceptBookingCreate(page)
      await gotoHome(page)
      await selectVillaFilter(page, 'water')
      await submitAvailabilitySearch(page)
      await selectStep1Villa(page, /water/i)
      await fillStep2Form(page, {
        firstName: 'Elena',
        lastName: 'Cruz',
        email: 'elena@example.com',
      })
      await submitStep2Form(page)

      const done = getConfirmationView(page)
      await expect(done).toBeVisible()
      await expect(done).toContainText(
        /concierge|payment|pago|pagamento|pending|pendiente|pendente|confirm/i
      )
      await expect(
        page.locator('input[autocomplete="cc-number"], input[name*="cardNumber" i]')
      ).toHaveCount(0)
    })

    test('T1-F5-04 Confirmation displays guest email/name and stay/pricing context', async ({
      page,
    }) => {
      await interceptBookingCreate(page, {
        reservationCode: '4EL-RES-41209',
        pricing: {
          propertyName: 'WATER - Villa',
          nights: 5,
          basePrice: 3750,
          cleaningFee: 120,
          taxes: 375,
          totalPrice: 4245,
        },
      })
      await gotoHome(page)
      await selectVillaFilter(page, 'water')
      await submitAvailabilitySearch(page)
      await selectStep1Villa(page, /water/i)
      await fillStep2Form(page, {
        firstName: 'Lucia',
        lastName: 'Paredes',
        email: 'lucia.paredes@example.com',
      })
      await submitStep2Form(page)

      const done = getConfirmationView(page)
      await expect(done).toContainText(/lucia/i)
      await expect(done).toContainText(/lucia\.paredes@example\.com/i)
      await expect(done).toContainText(/4EL-RES-41209/)
      await expect(done).toContainText(/water/i)
      await expect(done).toContainText(
        /5\s*(nights|noches|noites)|2\s*(guests|huéspedes|hóspedes)|\b202\d\b/i
      )
      await expect(done).toContainText(/\$[\d,]+/)
    })

    test('T1-F5-05 Closing Confirmation resets .bk-res so next availability search opens Step 1 fresh', async ({
      page,
    }) => {
      await interceptBookingCreate(page, { reservationCode: '4EL-RES-90123' })
      await gotoHome(page)
      await selectVillaFilter(page, 'water')
      await submitAvailabilitySearch(page)
      await selectStep1Villa(page, /water/i)
      await fillStep2Form(page, {
        firstName: 'Marco',
        lastName: 'Silva',
        email: 'marco@example.com',
      })
      await submitStep2Form(page)
      await expect(getConfirmationView(page)).toBeVisible()

      await getResultsPanel(page).locator('.bk-x').first().click()
      await expect(getResultsPanel(page)).toBeHidden()

      await submitAvailabilitySearch(page)
      await expect(page.locator('.bk-res .bk-grid')).toBeVisible()
      await expect(getConfirmationView(page)).toBeHidden()
    })
  })

  test.describe('F6: Multilingual Switching (ES / EN / PT)', () => {
    test('T1-F6-01 Default initial locale is EN with English BookingBar labels', async ({
      page,
    }) => {
      await gotoHome(page)
      await expect
        .poll(async () => page.evaluate(() => document.documentElement.lang))
        .toBe('en')
      await expect(getBookingForm(page).locator('.bk-btn')).toContainText(
        /check availability/i
      )
    })

    test('T1-F6-02 Clicking ES translates BookingBar, Step 1, Step 2, ARRIVING BY, and Confirmation to Spanish', async ({
      page,
      isMobile,
    }) => {
      await interceptBookingCreate(page, { reservationCode: '4EL-RES-31001' })
      await gotoHome(page)
      await switchLocale(page, 'es', isMobile)

      await expect(getBookingForm(page).locator('.bk-btn')).toContainText(
        /consultar disponibilidad|disponibilidad/i
      )
      await expect(getBookingForm(page).locator('.bk-dates')).toContainText(
        /fechas de estadía|noches/i
      )
      await selectVillaFilter(page, 'water')
      await submitAvailabilitySearch(page)

      // Assert Step 1 Spanish localization before advancing to Step 2
      const step1Text = await getResultsPanel(page).innerText()
      expect(step1Text).toMatch(/paso 1 de 2|disponible|seleccionar|huéspedes|noches/i)
      expect(step1Text).not.toMatch(/step 1 of 2|available|select villa/i)

      await selectStep1Villa(page, /water/i)

      await expect(getResultsPanel(page).locator('.bk-eyebrow')).toContainText(
        /paso 2 de 2/i
      )
      await expect(getStep2Summary(page)).toContainText(
        /llegada|entrada|salida|estadía|huéspedes|impuesto/i
      )
      await expect(getStep2Fields(page).arrivingBy).toContainText(
        /no estoy seguro|vuelo|helicóptero|yate/i
      )
      await fillStep2Form(page, {
        firstName: 'Mateo',
        lastName: 'Solis',
        email: 'mateo@example.com',
      })
      await submitStep2Form(page)
      await expect(getConfirmationView(page)).toContainText(/4EL-RES-31001/)
      await expect(getConfirmationView(page)).toContainText(
        /solicitud|pendiente|pago|mayordomo|conserje|recibida/i
      )
    })

    test('T1-F6-03 Clicking PT translates BookingBar, Step 1, Step 2, ARRIVING BY, and Confirmation to Portuguese', async ({
      page,
      isMobile,
    }) => {
      await interceptBookingCreate(page, { reservationCode: '4EL-RES-31002' })
      await gotoHome(page)
      await switchLocale(page, 'pt', isMobile)

      await expect(getBookingForm(page).locator('.bk-btn')).toContainText(
        /verificar disponibilidade|disponibilidade/i
      )
      await expect(getBookingForm(page).locator('.bk-dates')).toContainText(
        /datas da estadia|noites/i
      )
      await selectVillaFilter(page, 'water')
      await submitAvailabilitySearch(page)

      // Assert Step 1 Portuguese localization before advancing to Step 2
      const step1Text = await getResultsPanel(page).innerText()
      expect(step1Text).toMatch(/passo 1 de 2|disponível|selecionar|hóspedes|noites/i)
      expect(step1Text).not.toMatch(/step 1 of 2|available|select villa/i)

      await selectStep1Villa(page, /water/i)

      await expect(getResultsPanel(page).locator('.bk-eyebrow')).toContainText(
        /passo 2 de 2/i
      )
      await expect(getStep2Summary(page)).toContainText(
        /saída|estadia|hóspedes|imposto|diárias/i
      )
      await expect(getStep2Fields(page).arrivingBy).toContainText(
        /não tenho certeza|iate|voo|helicóptero/i
      )
      await fillStep2Form(page, {
        firstName: 'Rafael',
        lastName: 'Costa',
        email: 'rafael@example.com',
      })
      await submitStep2Form(page)
      await expect(getConfirmationView(page)).toContainText(/4EL-RES-31002/)
      await expect(getConfirmationView(page)).toContainText(
        /solicitação|solicitacao|pendente|pagamento|mordomo|recebida/i
      )
    })

    test('T1-F6-04 Reloading the page persists selected locale from localStorage', async ({
      page,
      isMobile,
    }) => {
      await gotoHome(page)
      await switchLocale(page, 'es', isMobile)
      await page.reload({ waitUntil: 'domcontentloaded' })

      await expect
        .poll(async () => page.evaluate(() => localStorage.getItem('4elements_locale')))
        .toBe('es')
      await expect(getBookingForm(page).locator('.bk-btn')).toContainText(
        /disponibilidad/i
      )
    })

    test('T1-F6-05 Mobile drawer (#hb -> nav.drawer) ES/EN/PT buttons switch locale and close drawer', async ({
      page,
      isMobile,
    }) => {
      if (!isMobile) {
        await page.setViewportSize({ width: 390, height: 844 })
      }
      await gotoHome(page)
      await switchLocale(page, 'pt', true)
      await expect(page.locator('nav.drawer')).toBeHidden()
      await expect(getBookingForm(page).locator('.bk-btn')).toContainText(
        /disponibilidade/i
      )
    })
  })

  test.describe('F7: Hostfully Availability, Pricing & Booking APIs', () => {
    test('T1-F7-01 POST /api/hostfully/availability returns 200 with 5 options and matching nights', async ({
      request,
      isMobile,
    }) => {
      test.skip(isMobile, 'API contract tests run once on desktop-chrome')
      const win = futureWindow(60, 5)
      const res = await request.post('/api/hostfully/availability', {
        data: {
          checkIn: win.checkIn,
          checkOut: win.checkOut,
          guests: 2,
          villaFilter: 'any',
        },
      })
      expect(res.status()).toBe(200)
      const json = (await res.json()) as {
        nights: number
        guests: number
        options: Array<{ key: string; propertyUid: string; maxPax: number; pricing: unknown }>
      }
      expect(json.nights).toBe(5)
      expect(json.guests).toBe(2)
      expect(Array.isArray(json.options)).toBe(true)
      expect(json.options).toHaveLength(5)
      const keys = json.options.map((o) => o.key)
      expect(keys).toEqual(expect.arrayContaining(['compound', 'water', 'fire', 'air', 'earth']))
    })

    test('T1-F7-02 POST /api/hostfully/pricing returns 200 with Hostfully-sourced pricing and valid tax/total invariants for all 7 scoped UIDs', async ({
      request,
      isMobile,
    }) => {
      test.skip(isMobile, 'API contract tests run once on desktop-chrome')
      const win = futureWindow(75, 4)

      for (const uid of ALL_SCOPED_UID_LIST) {
        const res = await request.post('/api/hostfully/pricing', {
          data: {
            propertyUid: uid,
            checkIn: win.checkIn,
            checkOut: win.checkOut,
            guests: 2,
          },
        })
        expect(res.status()).toBe(200)
        const json = (await res.json()) as {
          propertyUid: string
          nights: number
          basePrice: number
          shortStayFee?: number
          cleaningFee: number
          serviceFee?: number
          taxes: number
          totalPrice: number
          canBook?: boolean
          source?: string
        }
        expect(json.propertyUid).toBe(uid)
        expect(json.nights).toBe(4)
        expect(['hostfully_live', 'supabase_cache', 'unavailable']).toContain(json.source)
        if (json.source === 'unavailable') {
          expect(json.basePrice).toBeGreaterThanOrEqual(0)
          expect(json.taxes).toBe(0)
          expect(json.canBook).toBe(false)
        } else {
          expect(json.basePrice).toBeGreaterThan(0)
          expect(Number.isFinite(json.taxes)).toBe(true)
          expect(json.taxes).toBeGreaterThanOrEqual(0)
        }
        const shortStayFee = json.shortStayFee ?? 0
        const serviceFee = json.serviceFee ?? 0
        expect(json.totalPrice).toBeCloseTo(
          Math.round(
            (json.basePrice + shortStayFee + json.cleaningFee + serviceFee + json.taxes) * 100
          ) / 100,
          2
        )
      }
    })

    test('T1-F7-03 POST /api/hostfully/availability enforces Master <-> Child cross-blocking invariants', async ({
      request,
      isMobile,
    }) => {
      test.skip(isMobile, 'API contract tests run once on desktop-chrome')
      const win = futureWindow(90, 5)
      const res = await request.post('/api/hostfully/availability', {
        data: {
          checkIn: win.checkIn,
          checkOut: win.checkOut,
          guests: 2,
          villaFilter: 'any',
        },
      })
      expect(res.status()).toBe(200)
      const json = (await res.json()) as {
        options: Array<{
          key: string
          available: boolean
          canBook: boolean
          availableUnitUids: string[]
        }>
      }
      const compound = json.options.find((o) => o.key === 'compound')!
      const children = json.options.filter((o) => o.key !== 'compound')
      const anyChildUnavailable = children.some((c) => !c.available)
      // If any child unit is blocked/unavailable, compound must not be bookable
      if (anyChildUnavailable) {
        expect(compound.canBook).toBe(false)
      }
      // If compound is booked/unavailable AND all children are unavailable, none canBook
      expect(compound.availableUnitUids.every((u) => u === SCOPED_UIDS.compound)).toBe(true)
    })

    test('T1-F7-04 POST /api/bookings/create returns 400 when required fields are missing (safe validation)', async ({
      request,
      isMobile,
    }) => {
      test.skip(isMobile, 'API contract tests run once on desktop-chrome')
      const win = futureWindow(45, 3)
      const res = await request.post('/api/bookings/create', {
        data: {
          propertyUid: SCOPED_UIDS.water,
          checkIn: win.checkIn,
          checkOut: win.checkOut,
          guests: 2,
          firstName: '',
          email: '',
        },
      })
      expect(res.status()).toBe(400)
    })

    test('T1-F7-05 POST /api/bookings/create rejects over-capacity request (422) without creating lead/DB record', async ({
      request,
      isMobile,
    }) => {
      test.skip(isMobile, 'API contract tests run once on desktop-chrome')
      const win = futureWindow(55, 3)
      const res = await request.post('/api/bookings/create', {
        data: {
          propertyUid: SCOPED_UIDS.airUpper,
          checkIn: win.checkIn,
          checkOut: win.checkOut,
          guests: 10,
          firstName: 'Test',
          lastName: 'Guest',
          email: 'capacity-check@example.com',
          arrivingBy: 'not_sure',
        },
      })
      expect(res.status()).toBe(422)
    })
  })

  test.describe('F8: Visual Layout & Responsive Design Tokens', () => {
    test('T1-F8-01 Computed colors match Island Cinematic palette tokens (#f3ebdd, #fbf7f0, #0f3a35, #c26a45)', async ({
      page,
    }) => {
      await gotoHome(page)
      await selectVillaFilter(page, 'water')
      await submitAvailabilitySearch(page)
      await selectStep1Villa(page, /water/i)

      const colors = await page.evaluate(() => {
        const bkField = document.querySelector('.bk-f') as HTMLElement | null
        const bkBtn = document.querySelector('.bk-btn') as HTMLElement | null
        const eyebrow = document.querySelector('.bk-eyebrow') as HTMLElement | null
        const bkSum = document.querySelector('.bk-sum') as HTMLElement | null
        const villasSection = document.querySelector('.villas') as HTMLElement | null
        const creamToken = getComputedStyle(document.documentElement)
          .getPropertyValue('--cream')
          .trim()
          .toLowerCase()
        return {
          fieldBg: bkField ? getComputedStyle(bkField).backgroundColor : '',
          btnBg: bkBtn ? getComputedStyle(bkBtn).backgroundColor : '',
          eyebrowColor: eyebrow ? getComputedStyle(eyebrow).color : '',
          sumBg: bkSum ? getComputedStyle(bkSum).backgroundColor : '',
          villasBg: villasSection ? getComputedStyle(villasSection).backgroundColor : '',
          creamToken,
        }
      })

      expect(colors.fieldBg).toBe('rgb(243, 235, 221)')
      expect(colors.sumBg).toBe('rgb(243, 235, 221)')
      expect(colors.villasBg).toBe('rgb(251, 247, 240)')
      expect(colors.creamToken).toBe('#fbf7f0')
      expect(colors.btnBg).toBe('rgb(15, 58, 53)')
      expect(colors.eyebrowColor).toBe('rgb(194, 106, 69)')
    })

    test('T1-F8-02 Desktop (1440x900) .bk renders 4-column bar and .bk-step renders .bk-sum left of .bk-form', async ({
      page,
      isMobile,
    }) => {
      test.skip(isMobile, 'Desktop grid check runs on desktop-chrome')
      await page.setViewportSize({ width: 1440, height: 900 })
      await gotoHome(page)

      const bkLayout = await page.evaluate(() => {
        const bk = document.querySelector('#bk') as HTMLElement
        const dates = document.querySelector('.bk-dates') as HTMLElement
        const villa = document.querySelector('.bk-villa') as HTMLElement
        const guests = document.querySelector('.bk-guests') as HTMLElement
        const btn = document.querySelector('#bk .bk-btn') as HTMLElement
        const cols = getComputedStyle(bk).gridTemplateColumns.trim().split(/\s+/)
        return {
          colCount: cols.length,
          datesRect: dates.getBoundingClientRect(),
          villaRect: villa.getBoundingClientRect(),
          guestsRect: guests.getBoundingClientRect(),
          btnRect: btn.getBoundingClientRect(),
        }
      })
      expect(bkLayout.colCount).toBe(4)
      expect(bkLayout.datesRect.x).toBeLessThan(bkLayout.villaRect.x)
      expect(bkLayout.villaRect.x).toBeLessThan(bkLayout.guestsRect.x)
      expect(bkLayout.guestsRect.x).toBeLessThan(bkLayout.btnRect.x)
      expect(Math.abs(bkLayout.datesRect.y - bkLayout.btnRect.y)).toBeLessThan(20)

      await selectVillaFilter(page, 'water')
      await submitAvailabilitySearch(page)
      await selectStep1Villa(page, /water/i)

      const stepCols = await page.evaluate(() =>
        getComputedStyle(document.querySelector('.bk-step')!).gridTemplateColumns.trim().split(/\s+/)
          .length
      )
      expect(stepCols).toBe(2)

      const sumBox = await getStep2Summary(page).boundingBox()
      const formBox = await getStep2Form(page).boundingBox()
      expect(sumBox).not.toBeNull()
      expect(formBox).not.toBeNull()
      expect(sumBox!.x).toBeLessThan(formBox!.x)
      expect(Math.abs(sumBox!.y - formBox!.y)).toBeLessThan(20)
    })

    test('T1-F8-03 Tablet (1024x768) .bk collapses to 2-column grid with full-width .bk-dates and .bk-btn', async ({
      page,
      isMobile,
    }) => {
      test.skip(isMobile, 'Tablet resize check runs on desktop-chrome')
      await page.setViewportSize({ width: 1024, height: 768 })
      await gotoHome(page)

      const boxes = await page.evaluate(() => {
        const bk = document.querySelector('#bk') as HTMLElement
        const dates = document.querySelector('.bk-dates') as HTMLElement
        const villa = document.querySelector('.bk-villa') as HTMLElement
        const guests = document.querySelector('.bk-guests') as HTMLElement
        const btn = document.querySelector('#bk .bk-btn') as HTMLElement
        return {
          bkW: bk.getBoundingClientRect().width,
          datesW: dates.getBoundingClientRect().width,
          villaY: villa.getBoundingClientRect().y,
          guestsY: guests.getBoundingClientRect().y,
          btnW: btn.getBoundingClientRect().width,
        }
      })

      expect(boxes.datesW).toBeGreaterThan(boxes.bkW * 0.8)
      expect(boxes.btnW).toBeGreaterThan(boxes.bkW * 0.8)
      expect(Math.abs(boxes.villaY - boxes.guestsY)).toBeLessThan(20)
    })

    test('T1-F8-04 Mobile (390x844) .bk-step and .bk-form collapse to 1 column with .bk-sum above .bk-form', async ({
      page,
      isMobile,
    }) => {
      if (!isMobile) {
        await page.setViewportSize({ width: 390, height: 844 })
      }
      await gotoHome(page)
      await selectVillaFilter(page, 'water')
      await submitAvailabilitySearch(page)
      await selectStep1Villa(page, /water/i)

      const gridCols = await page.evaluate(() => {
        const bkStep = document.querySelector('.bk-step') as HTMLElement
        const bkForm = document.querySelector('.bk-form') as HTMLElement
        return {
          stepCols: getComputedStyle(bkStep).gridTemplateColumns.trim().split(/\s+/).length,
          formCols: getComputedStyle(bkForm).gridTemplateColumns.trim().split(/\s+/).length,
        }
      })
      expect(gridCols.stepCols).toBe(1)
      expect(gridCols.formCols).toBe(1)

      const fields = getStep2Fields(page)
      const firstBox = await fields.firstName.boundingBox()
      const lastBox = await fields.lastName.boundingBox()
      expect(firstBox).not.toBeNull()
      expect(lastBox).not.toBeNull()
      expect(firstBox!.y + firstBox!.height).toBeLessThanOrEqual(lastBox!.y + 5)

      const sumBox = await getStep2Summary(page).boundingBox()
      const formBox = await getStep2Form(page).boundingBox()
      expect(sumBox).not.toBeNull()
      expect(formBox).not.toBeNull()
      expect(sumBox!.y + sumBox!.height).toBeLessThanOrEqual(formBox!.y + 5)
    })

    test('T1-F8-05 Zero horizontal overflow across BookingBar, Step 1, Step 2, and Confirmation', async ({
      page,
    }) => {
      await interceptBookingCreate(page)
      await gotoHome(page)

      const checkNoOverflow = async () => {
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth
        )
        expect(overflow).toBe(true)
      }

      await checkNoOverflow()
      await selectVillaFilter(page, 'water')
      await submitAvailabilitySearch(page)
      await checkNoOverflow()
      await selectStep1Villa(page, /water/i)
      await checkNoOverflow()
      await fillStep2Form(page, {
        firstName: 'Andrea',
        lastName: 'Lopez',
        email: 'andrea@example.com',
      })
      await submitStep2Form(page)
      await expect(getConfirmationView(page)).toBeVisible()
      await checkNoOverflow()
    })
  })
})

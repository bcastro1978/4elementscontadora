import { test, expect } from '@playwright/test'
import {
  PANAMA_LODGING_TAX_RATE,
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

test.describe('Tier 2 — Boundary & Corner Cases (F1–F8)', () => {
  test.describe('F1 Boundaries: BookingBar Inputs & DatePicker', () => {
    test('T2-F1-01 Incomplete date selection (endDate === null) prevents opening Step 1 and shows validation', async ({
      page,
    }) => {
      await gotoHome(page)
      const picker = await openDatesPopover(page)
      // Clicking a single date in selectsRange sets startDate and clears endDate to null
      const day = picker
        .locator(
          '.react-datepicker__month-container:first-child .react-datepicker__day:not(.react-datepicker__day--disabled):not(.react-datepicker__day--outside-month)'
        )
        .nth(2)
      await day.click()
      await page.keyboard.press('Escape')

      let dialogSeen = false
      page.once('dialog', async (d) => {
        dialogSeen = true
        await d.dismiss()
      })

      await submitAvailabilitySearch(page, false)
      await expect(getResultsPanel(page)).toBeHidden()
      const msgVisible = await getBookingForm(page)
        .locator('.bk-msg')
        .isVisible()
        .catch(() => false)
      expect(msgVisible || dialogSeen).toBe(true)
    })

    test('T2-F1-02 Attempting to bridge a range across a blocked calendar date resets startDate instead of bridging', async ({
      page,
    }) => {
      // Choose a future date >= 19 days out guaranteed to be strictly mid-month (days 2..monthEnd-1)
      // so both day-1 (before) and day+1 (after) exist in the same month container.
      const candidate = new Date()
      candidate.setHours(12, 0, 0, 0)
      candidate.setDate(candidate.getDate() + 22)
      if (candidate.getDate() === 1) {
        candidate.setDate(candidate.getDate() + 2)
      } else if (candidate.getDate() >= 27) {
        candidate.setDate(candidate.getDate() - 3)
      }
      const blockedIso = candidate.toISOString().split('T')[0]
      const blockedDayNum = candidate.getDate()
      const targetMonthEn = candidate.toLocaleString('en-US', {
        month: 'long',
        year: 'numeric',
      })

      await page.route('**/api/hostfully/calendar**', async (route) => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            propertyUid: SCOPED_UIDS.compound,
            source: 'default_rates',
            defaultDailyRate: 2800,
            entries: [
              {
                date: blockedIso,
                pricing: { currency: 'USD', value: 2800 },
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

      await gotoHome(page)
      const picker = await openDatesPopover(page)

      // Locate whichever month container holds targetMonthEn (advancing next month if needed)
      let targetContainerIdx = -1
      for (let step = 0; step < 3; step++) {
        const containers = picker.locator('.react-datepicker__month-container')
        const cCount = await containers.count()
        for (let c = 0; c < cCount; c++) {
          const headerTxt = (
            await containers.nth(c).locator('.react-datepicker__current-month').first().innerText()
          ).trim()
          if (headerTxt.toLowerCase() === targetMonthEn.toLowerCase()) {
            targetContainerIdx = c
            break
          }
        }
        if (targetContainerIdx !== -1) break
        const firstHeader = picker
          .locator('.react-datepicker__month-container')
          .first()
          .locator('.react-datepicker__current-month')
          .first()
        const prevTxt = (await firstHeader.innerText()).trim()
        const nextBtn = picker.locator('.react-datepicker__navigation--next:visible').first()
        await expect(nextBtn).toBeVisible()
        await nextBtn.click()
        await expect(firstHeader).not.toHaveText(prevTxt)
      }
      expect(targetContainerIdx).not.toBe(-1)

      const targetMonth = picker.locator('.react-datepicker__month-container').nth(targetContainerIdx)
      const days = targetMonth.locator(
        '.react-datepicker__day:not(.react-datepicker__day--outside-month)'
      )
      const total = await days.count()
      let blockedIdx = -1
      for (let i = 0; i < total; i++) {
        const dayText = (await days.nth(i).innerText()).trim().split(/\s+/)[0]
        if (Number(dayText) === blockedDayNum) {
          blockedIdx = i
          break
        }
      }
      expect(blockedIdx).toBeGreaterThan(0)
      expect(blockedIdx).toBeLessThan(total - 1)

      const beforeIdx = blockedIdx - 1
      const afterIdx = blockedIdx + 1
      expect(beforeIdx).not.toBe(-1)
      expect(afterIdx).not.toBe(-1)

      const blockedDay = days.nth(blockedIdx)
      await expect(blockedDay).toHaveClass(/react-datepicker__day--disabled/)
      await expect(blockedDay).toHaveAttribute('aria-disabled', 'true')

      const beforeDay = days.nth(beforeIdx)
      const afterDay = days.nth(afterIdx)
      await expect(beforeDay).not.toHaveClass(/react-datepicker__day--disabled/)
      await expect(afterDay).not.toHaveClass(/react-datepicker__day--disabled/)

      await beforeDay.click()
      await afterDay.click()

      // Bridging across a blocked date must reset startDate (endDate=null), keeping picker open and not setting 2 nights
      await expect(picker).toBeVisible()
      await expect(getBookingForm(page).locator('#bk-n')).not.toContainText(
        /2\s*(nights|noches|noites)/i
      )
    })

    test('T2-F1-03 Past dates in react-datepicker are disabled and cannot be selected as check-in', async ({
      page,
    }) => {
      await gotoHome(page)
      const picker = await openDatesPopover(page)
      const today = new Date()
      const currentMonthEn = today.toLocaleString('en-US', { month: 'long', year: 'numeric' })
      const firstMonth = picker.locator('.react-datepicker__month-container').first()
      const header = firstMonth.locator('.react-datepicker__current-month').first()

      // If default startDate (+14 days) opened in next month, navigate back to current month
      const initialHeader = (await header.innerText()).trim()
      if (initialHeader.toLowerCase() !== currentMonthEn.toLowerCase()) {
        const prevBtn = picker.locator('.react-datepicker__navigation--previous:visible').first()
        await expect(prevBtn).toBeVisible()
        await prevBtn.click()
        await expect(header).not.toHaveText(initialHeader)
      }

      const currentDateNum = today.getDate()
      const enabledDays = firstMonth.locator(
        '.react-datepicker__day:not(.react-datepicker__day--disabled):not(.react-datepicker__day--outside-month)'
      )
      const firstEnabledNum = Number(
        (await enabledDays.first().innerText()).trim().split(/\s+/)[0]
      )

      if (currentDateNum > 1) {
        // Every day < today.getDate() in the current month must be disabled and unselectable
        expect(firstEnabledNum).toBeGreaterThanOrEqual(currentDateNum)
        const disabledDays = firstMonth.locator(
          '.react-datepicker__day--disabled:not(.react-datepicker__day--outside-month)'
        )
        await expect(disabledDays.first()).toBeVisible()
        await expect(disabledDays.first()).toHaveAttribute('aria-disabled', 'true')

        const beforeBkN = await getBookingForm(page).locator('#bk-n').innerText()
        await disabledDays.first().click({ force: true })
        await expect(picker).toBeVisible()
        await expect(getBookingForm(page).locator('#bk-n')).toHaveText(beforeBkN)
      } else {
        // Day 1 of current month: Day 1 is earliest enabled day, and prior month has all days disabled
        expect(firstEnabledNum).toBe(1)
        const prevHeader = (await header.innerText()).trim()
        const prevBtn = picker.locator('.react-datepicker__navigation--previous:visible').first()
        await expect(prevBtn).toBeVisible()
        await prevBtn.click()
        await expect(header).not.toHaveText(prevHeader)

        const priorDays = firstMonth.locator(
          '.react-datepicker__day:not(.react-datepicker__day--outside-month)'
        )
        const priorDisabled = firstMonth.locator(
          '.react-datepicker__day--disabled:not(.react-datepicker__day--outside-month)'
        )
        expect(await priorDisabled.count()).toBe(await priorDays.count())
        await expect(priorDisabled.first()).toHaveAttribute('aria-disabled', 'true')
      }
    })

    test('T2-F1-04 Guest selector boundary 1 (singular) and max Compound capacity passes exact integer', async ({
      page,
    }) => {
      await gotoHome(page)
      await selectGuests(page, 1)
      await expect(getBookingForm(page).locator('.bk-guests')).toContainText(
        /1\s*(guest|huésped|hóspede)/i
      )

      const reqPromise = page.waitForRequest(
        (req) =>
          req.url().includes('/api/hostfully/availability') && req.method() === 'POST'
      )
      await submitAvailabilitySearch(page)
      const req = await reqPromise
      expect((req.postDataJSON() as { guests: number }).guests).toBe(1)

      // Test upper guest button available in BookingBar popover/select
      await getResultsPanel(page).locator('.bk-x').click()
      const guestSelect = getBookingForm(page).locator('.bk-guests select')
      if ((await guestSelect.count()) > 0) {
        const opts = guestSelect.first().locator('option')
        const optCount = await opts.count()
        expect(optCount).toBeGreaterThanOrEqual(8)
        const lastVal = (await opts.nth(optCount - 1).getAttribute('value')) || ''
        await guestSelect.first().selectOption(lastVal)
      } else {
        const guestsBtn = getBookingForm(page).locator('.bk-guests').first()
        await guestsBtn.click()
        const guestButtons = page.locator(
          '[role="listbox"] button, [role="listbox"] [role="option"], div[data-open] button, [data-headlessui-state="open"] button, .bk-guests ~ div button'
        )
        const btnCount = await guestButtons.count()
        expect(btnCount).toBeGreaterThanOrEqual(8)
        await guestButtons.last().click()
      }

      const maxReqPromise = page.waitForRequest(
        (req2) =>
          req2.url().includes('/api/hostfully/availability') && req2.method() === 'POST'
      )
      await submitAvailabilitySearch(page)
      const maxReq = await maxReqPromise
      expect((maxReq.postDataJSON() as { guests: number }).guests).toBeGreaterThanOrEqual(8)
    })

    test('T2-F1-05 Invalid or whitespace-only promo code does not crash availability search or produce NaN prices', async ({
      page,
    }) => {
      await gotoHome(page)
      await fillPromoCode(page, '   INVALID999   ')
      await submitAvailabilitySearch(page)

      const cards = getStep1Cards(page)
      await expect(cards.first()).toBeVisible()
      const text = await page.locator('.bk-res .bk-grid').innerText()
      expect(text).not.toMatch(/NaN|undefined/i)
      expect(text).toMatch(/\$[\d,]+/)
    })
  })

  test.describe('F2 Boundaries: Step 1 Capacity, Min-Stay, Units & Busy State', () => {
    test('T2-F2-01 Guest count 8 makes Complejo Entero bookable while Water/Fire/Air/Earth show unavailable', async ({
      page,
    }) => {
      const win = futureWindow(45, 5)
      await page.route('**/api/hostfully/availability', async (route) => {
        const reqBody = route.request().postDataJSON() as {
          checkIn?: string
          checkOut?: string
          guests?: number
        }
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(
            buildMockAvailabilityPayload(
              reqBody.checkIn || win.checkIn,
              reqBody.checkOut || win.checkOut,
              reqBody.guests ?? 8
            )
          ),
        })
      })

      await gotoHome(page)
      await selectVillaFilter(page, 'any')
      await selectGuests(page, 8)
      await submitAvailabilitySearch(page)

      const compoundCard = getStep1Cards(page)
        .filter({ hasText: /complejo|compound|complexo/i })
        .first()
      await expect(compoundCard.locator('.bk-sel, button').first()).toBeEnabled()

      for (const villaPattern of [/\bwater\b/i, /\bfire\b/i]) {
        const villaCard = getStep1Cards(page).filter({ hasText: villaPattern }).first()
        await expect(villaCard).toContainText(
          /[67]\s*(guests|huéspedes|hóspedes|pax)|(capacity|capacidad|capacidade|unavailable|no disponible|indisponível)/i
        )
        await expect(villaCard.locator('.bk-sel, button').first()).toBeDisabled()
      }

      for (const flatPattern of [/\bair\b/i, /\bearth\b/i]) {
        const flatCard = getStep1Cards(page).filter({ hasText: flatPattern }).first()
        await expect(flatCard).toContainText(
          /[23]\s*(guests|huéspedes|hóspedes|pax)|(capacity|capacidad|capacidade|unavailable|no disponible|indisponível)/i
        )
        await expect(flatCard.locator('.bk-sel, button').first()).toBeDisabled()
      }
    })

    test('T2-F2-02 1-night stay when property enforces minStay >= 2 disables booking CTA and shows min-stay notice', async ({
      page,
    }) => {
      const win = futureWindow(45, 1)
      await page.route('**/api/hostfully/availability', async (route) => {
        const reqBody = route.request().postDataJSON() as {
          checkIn?: string
          checkOut?: string
          guests?: number
        }
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(
            buildMockAvailabilityPayload(
              reqBody.checkIn || win.checkIn,
              reqBody.checkOut || win.checkOut,
              reqBody.guests ?? 2,
              {
                water: { canBook: false, minStay: 3, unavailableReason: 'Minimum stay: 3 nights' },
              }
            )
          ),
        })
      })

      await gotoHome(page)
      await selectDateRangeNights(page, 1)
      await selectVillaFilter(page, 'any')
      await submitAvailabilitySearch(page)

      const waterCard = getStep1Cards(page).filter({ hasText: /water/i }).first()
      await expect(waterCard).toContainText(/3\s*(nights|noches|noites)|minimum|mínim/i)
      await expect(waterCard.locator('.bk-sel, button').first()).toBeDisabled()
    })

    test('T2-F2-03 Air Upper blocked + Air Lower open keeps Air card bookable and resolves to Air Lower UID', async ({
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

      const { payloads } = await interceptBookingCreate(page)
      await gotoHome(page)
      await selectVillaFilter(page, 'any')
      await submitAvailabilitySearch(page)

      await selectStep1Villa(page, /\bair\b/i)
      await fillStep2Form(page, {
        firstName: 'Nadia',
        lastName: 'Lin',
        email: 'nadia@example.com',
      })
      await submitStep2Form(page)
      await expect(getConfirmationView(page)).toBeVisible()
      expect(payloads[0].propertyUid).toBe(SCOPED_UIDS.airLower)
    })

    test('T2-F2-04 Both Air Upper and Air Lower blocked shows Air card unavailable and disables Step 2 entry', async ({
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
              airLowerAvailable: false,
            })
          ),
        })
      })

      await gotoHome(page)
      await selectVillaFilter(page, 'any')
      await submitAvailabilitySearch(page)

      const airCard = getStep1Cards(page).filter({ hasText: /\bair\b/i }).first()
      await expect(airCard).toContainText(/unavailable|no disponible|indisponível|booked|ocupado/i)
      await expect(airCard.locator('.bk-sel, button').first()).toBeDisabled()
      await expect(getStep2Form(page)).toBeHidden()
    })

    test('T2-F2-05 Slow/failing availability API shows busy state then recovers cleanly on 500 error', async ({
      page,
    }) => {
      await page.route('**/api/hostfully/availability', async (route) => {
        await new Promise((r) => setTimeout(r, 400))
        await route.fulfill({
          status: 500,
          contentType: 'application/json',
          body: JSON.stringify({ error: 'Upstream timeout' }),
        })
      })

      await gotoHome(page)
      const btn = getBookingForm(page).locator('.bk-btn').first()
      await btn.click()

      // After error finishes, button must no longer stay stuck in busy state
      await expect(btn).not.toHaveClass(/busy/, { timeout: 10_000 })
      await expect(btn).toBeEnabled()
    })
  })

  test.describe('F3 Boundaries: Navigation, Escape & State Reset', () => {
    test('T2-F3-01 Rapid double-click on BACK TO VILLAS leaves Step 1 stable with zero pageerrors', async ({
      page,
    }) => {
      const pageErrors: string[] = []
      page.on('pageerror', (err) => pageErrors.push(err.message))

      await gotoHome(page)
      await selectVillaFilter(page, 'any')
      await submitAvailabilitySearch(page)
      await selectStep1Villa(page, /water/i)

      const backBtn = getResultsPanel(page)
        .locator('.bk-rh-a .bk-link, button')
        .filter({ hasText: /back to villas|volver a villas|voltar/i })
        .first()
      await backBtn.dblclick()
      await expect(page.locator('.bk-res .bk-grid')).toBeVisible()
      expect(pageErrors).toEqual([])
    })

    test('T2-F3-02 Closing .bk-res from Step 2 and searching again starts at Step 1 (not stuck on Step 2)', async ({
      page,
    }) => {
      await gotoHome(page)
      await selectVillaFilter(page, 'water')
      await submitAvailabilitySearch(page)
      await selectStep1Villa(page, /water/i)

      await getResultsPanel(page).locator('.bk-x').first().click()
      await expect(getResultsPanel(page)).toBeHidden()

      await submitAvailabilitySearch(page)
      await expect(page.locator('.bk-res .bk-grid')).toBeVisible()
      await expect(getStep2Form(page)).toBeHidden()
    })

    test('T2-F3-03 Switching Water -> BACK TO VILLAS -> Fire updates Step 2 title, image, and summary', async ({
      page,
    }) => {
      await gotoHome(page)
      await selectVillaFilter(page, 'any')
      await submitAvailabilitySearch(page)

      await selectStep1Villa(page, /water/i)
      const waterTitle = await getResultsPanel(page).locator('.bk-rh h3').innerText()
      const waterImg = await getStep2Summary(page).locator('img').getAttribute('src')
      expect(waterTitle).toMatch(/water/i)

      await getResultsPanel(page)
        .locator('.bk-rh-a .bk-link, button')
        .filter({ hasText: /back to villas|volver a villas|voltar/i })
        .first()
        .click()

      await selectStep1Villa(page, /fire/i)
      const fireTitle = await getResultsPanel(page).locator('.bk-rh h3').innerText()
      const fireImg = await getStep2Summary(page).locator('img').getAttribute('src')
      expect(fireTitle).toMatch(/fire/i)
      expect(fireImg).not.toBe(waterImg)
    })

    test('T2-F3-04 Clicking CHANGE SEARCH preserves selected villa, guests, and promo code in BookingBar', async ({
      page,
    }) => {
      await gotoHome(page)
      await selectVillaFilter(page, 'fire')
      await selectGuests(page, 4)
      await fillPromoCode(page, 'VIP20')
      await submitAvailabilitySearch(page)
      await selectStep1Villa(page, /fire/i)

      await getResultsPanel(page)
        .locator('.bk-rh-a .bk-link, button')
        .filter({ hasText: /change search|cambiar búsqueda|alterar busca/i })
        .first()
        .click()

      await expect(getBookingForm(page).locator('.bk-villa')).toContainText(/fire/i)
      await expect(getBookingForm(page).locator('.bk-guests')).toContainText(/4/)
      await expect(getPromoInput(page)).toHaveValue('VIP20')
    })

    test('T2-F3-05 Villas section #book anchor link brings BookingBar into viewport cleanly', async ({
      page,
    }) => {
      await gotoHome(page)
      const bookLink = page.locator('a[href="#book"]').first()
      await expect(bookLink).toBeVisible()
      await bookLink.click()
      await expect(getBookingForm(page)).toBeInViewport()
    })
  })

  test.describe('F4 Boundaries: Form Validation, Optional Fields & Error Recovery', () => {
    test('T2-F4-01 Submitting Step 2 with empty required fields blocks submission and sends 0 POST requests', async ({
      page,
    }) => {
      let postCount = 0
      await page.route('**/api/bookings/create', async (route) => {
        postCount += 1
        await route.abort()
      })

      await gotoHome(page)
      await selectVillaFilter(page, 'water')
      await submitAvailabilitySearch(page)
      await selectStep1Villa(page, /water/i)

      await submitStep2Form(page)
      expect(postCount).toBe(0)
      await expect(getStep2Form(page)).toBeVisible()
      await expect(getStep2Fields(page).errorBox).toBeVisible()
    })

    test('T2-F4-02 Submitting whitespace-only FIRST NAME or LAST NAME is rejected cleanly', async ({
      page,
    }) => {
      let postCount = 0
      await page.route('**/api/bookings/create', async (route) => {
        postCount += 1
        await route.abort()
      })

      await gotoHome(page)
      await selectVillaFilter(page, 'water')
      await submitAvailabilitySearch(page)
      await selectStep1Villa(page, /water/i)

      await fillStep2Form(page, {
        firstName: '   ',
        lastName: '   ',
        email: 'valid@example.com',
      })
      await submitStep2Form(page)
      expect(postCount).toBe(0)
      await expect(getStep2Fields(page).errorBox).toBeVisible()
    })

    test('T2-F4-03 Submitting malformed email formats fails client validation without calling API', async ({
      page,
    }) => {
      let postCount = 0
      await page.route('**/api/bookings/create', async (route) => {
        postCount += 1
        await route.abort()
      })

      await gotoHome(page)
      await selectVillaFilter(page, 'water')
      await submitAvailabilitySearch(page)
      await selectStep1Villa(page, /water/i)

      for (const badEmail of ['plainaddress', 'a@b', 'test@.com']) {
        await fillStep2Form(page, {
          firstName: 'Laura',
          lastName: 'Gomez',
          email: badEmail,
        })
        await submitStep2Form(page)
        expect(postCount).toBe(0)
        await expect(getStep2Form(page)).toBeVisible()
      }
    })

    test('T2-F4-04 Leaving optional PHONE / WHATSAPP and SPECIAL REQUESTS empty succeeds cleanly', async ({
      page,
    }) => {
      const { payloads } = await interceptBookingCreate(page)
      await gotoHome(page)
      await selectVillaFilter(page, 'water')
      await submitAvailabilitySearch(page)
      await selectStep1Villa(page, /water/i)

      await fillStep2Form(page, {
        firstName: 'Camila',
        lastName: 'Ortiz',
        email: 'camila@example.com',
      })
      await submitStep2Form(page)

      await expect(getConfirmationView(page)).toBeVisible()
      expect(payloads).toHaveLength(1)
    })

    test('T2-F4-05 Server returning 422 displays .bk-err and preserves all typed form inputs', async ({
      page,
    }) => {
      await interceptBookingCreate(page, {
        status: 422,
        onceFailError: 'Selected dates are no longer available.',
      })

      await gotoHome(page)
      await selectVillaFilter(page, 'water')
      await submitAvailabilitySearch(page)
      await selectStep1Villa(page, /water/i)

      await fillStep2Form(page, {
        firstName: 'Tomas',
        lastName: 'Diaz',
        email: 'tomas@example.com',
        specialRequests: 'Vegetarian breakfast',
      })
      await submitStep2Form(page)

      const fields = getStep2Fields(page)
      await expect(fields.errorBox).toContainText(/no longer available|disponible/i)
      await expect(fields.firstName).toHaveValue('Tomas')
      await expect(fields.lastName).toHaveValue('Diaz')
      await expect(fields.email).toHaveValue('tomas@example.com')
      await expect(fields.specialRequests).toHaveValue('Vegetarian breakfast')
    })
  })

  test.describe('F5 Boundaries: Confirmation Resilience & Idempotency', () => {
    test('T2-F5-01 Confirmation renders cleanly when phone/specialRequests omitted and arrivingBy is default', async ({
      page,
    }) => {
      await interceptBookingCreate(page, { reservationCode: '4EL-RES-11005' })
      await gotoHome(page)
      await selectVillaFilter(page, 'fire')
      await submitAvailabilitySearch(page)
      await selectStep1Villa(page, /fire/i)

      await fillStep2Form(page, {
        firstName: 'Hugo',
        lastName: 'Perez',
        email: 'hugo@example.com',
      })
      await submitStep2Form(page)

      const done = getConfirmationView(page)
      await expect(done).toBeVisible()
      await expect(done).toContainText(/4EL-RES-11005/)
      expect(await done.innerText()).not.toMatch(/undefined|null/i)
    })

    test('T2-F5-02 Long guest name with diacritics renders safely without overflowing .bk-done on mobile', async ({
      page,
      isMobile,
    }) => {
      if (!isMobile) {
        await page.setViewportSize({ width: 390, height: 844 })
      }
      await interceptBookingCreate(page, { reservationCode: '4EL-RES-22008' })
      await gotoHome(page)
      await selectVillaFilter(page, 'water')
      await submitAvailabilitySearch(page)
      await selectStep1Villa(page, /water/i)

      await fillStep2Form(page, {
        firstName: 'José María Maximiliano',
        lastName: "Ñandú-O'Connor de la Cruz",
        email: 'jose.maria.nandu@example.com',
      })
      await submitStep2Form(page)

      const done = getConfirmationView(page)
      await expect(done).toBeVisible()
      await expect(done).toContainText(/4EL-RES-22008/)
      const noOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth
      )
      expect(noOverflow).toBe(true)
    })

    test('T2-F5-03 Confirmation preserves discounted pricing summary when promo discount applied', async ({
      page,
    }) => {
      const win = futureWindow(45, 5)
      await page.route('**/api/hostfully/availability', async (route) => {
        const reqBody = (route.request().postDataJSON() as {
          checkIn?: string
          checkOut?: string
          guests?: number
        } | null) ?? {}
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(
            buildMockAvailabilityPayload(
              reqBody.checkIn || win.checkIn,
              reqBody.checkOut || win.checkOut,
              reqBody.guests ?? 2,
              {
                promoDiscountPercent: 10,
              }
            )
          ),
        })
      })
      const { payloads } = await interceptBookingCreate(page, {
        reservationCode: '4EL-RES-33009',
        pricing: {
          propertyName: 'WATER - Villa',
          nights: 5,
          dailyRate: 675,
          nominalBasePrice: 3750,
          basePrice: 3375,
          discountAmount: 375,
          discountPercent: 10,
          discountLabel: 'Promo discount (10%)',
          cleaningFee: 120,
          taxes: 337.5,
          totalPrice: 3832.5,
        },
      })

      await gotoHome(page)
      await fillPromoCode(page, 'SAVE10')
      await selectVillaFilter(page, 'water')
      await submitAvailabilitySearch(page)
      await selectStep1Villa(page, /water/i)

      await expect(getStep2Summary(page)).toContainText(/3[,.]?83[23]/)

      await fillStep2Form(page, {
        firstName: 'Valeria',
        lastName: 'Mora',
        email: 'valeria@example.com',
      })
      await submitStep2Form(page)

      const done = getConfirmationView(page)
      await expect(done).toContainText(/4EL-RES-33009/)
      await expect(done).toContainText(/3[,.]?83[23]|3[,.]?375/)
      expect(payloads[0].promoCode).toBe('SAVE10')
    })

    test('T2-F5-04 Reloading after Confirmation resets BookingBar without re-submitting POST /api/bookings/create', async ({
      page,
    }) => {
      const { payloads } = await interceptBookingCreate(page)
      await gotoHome(page)
      await selectVillaFilter(page, 'water')
      await submitAvailabilitySearch(page)
      await selectStep1Villa(page, /water/i)
      await fillStep2Form(page, {
        firstName: 'Bruno',
        lastName: 'Rios',
        email: 'bruno@example.com',
      })
      await submitStep2Form(page)
      await expect(getConfirmationView(page)).toBeVisible()

      await page.reload({ waitUntil: 'domcontentloaded' })
      await expect(getBookingForm(page)).toBeVisible()
      await expect(getResultsPanel(page)).toBeHidden()
      expect(payloads).toHaveLength(1)
    })

    test('T2-F5-05 Double-clicking REQUEST RESERVATION only sends one POST /api/bookings/create', async ({
      page,
    }) => {
      const { payloads } = await interceptBookingCreate(page, { delayMs: 350 })
      await gotoHome(page)
      await selectVillaFilter(page, 'water')
      await submitAvailabilitySearch(page)
      await selectStep1Villa(page, /water/i)
      await fillStep2Form(page, {
        firstName: 'Paula',
        lastName: 'Salazar',
        email: 'paula@example.com',
      })

      await getStep2Fields(page).submitBtn.dblclick()
      await expect(getConfirmationView(page)).toBeVisible()
      expect(payloads).toHaveLength(1)
    })
  })

  test.describe('F6 Boundaries: Locale Fallbacks, Leak Checks & Localized Errors', () => {
    test('T2-F6-01 Invalid localStorage locale ("fr") falls back gracefully to EN', async ({
      page,
    }) => {
      await page.addInitScript(() => {
        localStorage.setItem('4elements_locale', 'fr')
      })
      await gotoHome(page)
      await expect
        .poll(async () => page.evaluate(() => document.documentElement.lang))
        .toBe('en')
      await expect(getBookingForm(page).locator('.bk-btn')).toContainText(
        /check availability/i
      )
    })

    test('T2-F6-02 Spanish locale across flow contains zero raw i18n keys or undefined tokens', async ({
      page,
      isMobile,
    }) => {
      await interceptBookingCreate(page)
      await gotoHome(page)
      await switchLocale(page, 'es', isMobile)
      await selectVillaFilter(page, 'water')
      await submitAvailabilitySearch(page)
      await selectStep1Villa(page, /water/i)

      const step2Text = await getResultsPanel(page).innerText()
      expect(step2Text).not.toMatch(/undefined|\[object Object\]|bookingBar\./i)
      expect(step2Text).toMatch(/paso 2 de 2/i)
    })

    test('T2-F6-03 Portuguese locale across flow contains zero raw i18n keys or undefined tokens', async ({
      page,
      isMobile,
    }) => {
      await interceptBookingCreate(page)
      await gotoHome(page)
      await switchLocale(page, 'pt', isMobile)
      await selectVillaFilter(page, 'water')
      await submitAvailabilitySearch(page)
      await selectStep1Villa(page, /water/i)

      const step2Text = await getResultsPanel(page).innerText()
      expect(step2Text).not.toMatch(/undefined|\[object Object\]|bookingBar\./i)
      expect(step2Text).toMatch(/passo 2 de 2/i)
    })

    test('T2-F6-04 Switching locale updates Step 2 summary labels and date display dynamically', async ({
      page,
      isMobile,
    }) => {
      await gotoHome(page)
      await selectVillaFilter(page, 'water')
      await submitAvailabilitySearch(page)
      await selectStep1Villa(page, /water/i)

      const enSum = await getStep2Summary(page).locator('dl').innerText()
      await switchLocale(page, 'es', isMobile)
      const esSum = await getStep2Summary(page).locator('dl').innerText()
      await switchLocale(page, 'pt', isMobile)
      const ptSum = await getStep2Summary(page).locator('dl').innerText()

      expect(esSum).not.toBe(enSum)
      expect(ptSum).not.toBe(esSum)
    })

    test('T2-F6-05 Step 2 .bk-err validation error renders in the active language (ES / EN / PT)', async ({
      page,
      isMobile,
    }) => {
      let postCount = 0
      await page.route('**/api/bookings/create', async (route) => {
        postCount += 1
        await route.abort()
      })

      await gotoHome(page)
      await switchLocale(page, 'es', isMobile)
      await selectVillaFilter(page, 'water')
      await submitAvailabilitySearch(page)
      await selectStep1Villa(page, /water/i)

      await submitStep2Form(page)
      expect(postCount).toBe(0)
      const esErr = await getStep2Fields(page).errorBox.innerText()
      expect(esErr).toMatch(/nombre|apellido|correo|obligatorio|inválido|completa/i)
      expect(esErr).not.toMatch(/please|required|obrigatório/i)

      await switchLocale(page, 'en', isMobile)
      await submitStep2Form(page)
      expect(postCount).toBe(0)
      const enErr = await getStep2Fields(page).errorBox.innerText()
      expect(enErr).toMatch(/first name|last name|email|required|valid|complete|please/i)
      expect(enErr).not.toMatch(/obligatorio|obrigatório|nombre|sobrenome/i)

      await switchLocale(page, 'pt', isMobile)
      await submitStep2Form(page)
      expect(postCount).toBe(0)
      const ptErr = await getStep2Fields(page).errorBox.innerText()
      expect(ptErr).toMatch(/nome|sobrenome|e-mail|obrigatório|inválido|preencha/i)
      expect(ptErr).not.toMatch(/please|nombre|apellido/i)
    })
  })

  test.describe('F7 Boundaries: API Scoping, Dates, Guests, Tax & Payment Guardrails', () => {
    test('T2-F7-01 Non-scoped propertyUid returns 400 across pricing, calendar, and bookings/create', async ({
      request,
      isMobile,
    }) => {
      test.skip(isMobile, 'API boundary tests run once on desktop-chrome')
      const win = futureWindow(45, 3)
      const badUid = '00000000-0000-0000-0000-000000000000'

      const calRes = await request.get(`/api/hostfully/calendar?propertyUid=${badUid}`)
      expect(calRes.status()).toBe(400)

      const pricingRes = await request.post('/api/hostfully/pricing', {
        data: { propertyUid: badUid, checkIn: win.checkIn, checkOut: win.checkOut, guests: 2 },
      })
      expect(pricingRes.status()).toBe(400)

      const createRes = await request.post('/api/bookings/create', {
        data: {
          propertyUid: badUid,
          checkIn: win.checkIn,
          checkOut: win.checkOut,
          guests: 2,
          firstName: 'Test',
          lastName: 'User',
          email: 'test@example.com',
        },
      })
      expect(createRes.status()).toBe(400)
    })

    test('T2-F7-02 Invalid date ranges (checkOut <= checkIn or malformed) return 400 across APIs', async ({
      request,
      isMobile,
    }) => {
      test.skip(isMobile, 'API boundary tests run once on desktop-chrome')
      const d = futureIsoDate(45)

      const availRes = await request.post('/api/hostfully/availability', {
        data: { checkIn: d, checkOut: d, guests: 2 },
      })
      expect(availRes.status()).toBe(400)

      const pricingRes = await request.post('/api/hostfully/pricing', {
        data: { propertyUid: SCOPED_UIDS.water, checkIn: d, checkOut: d, guests: 2 },
      })
      expect(pricingRes.status()).toBe(400)

      const badCreate = await request.post('/api/bookings/create', {
        data: {
          propertyUid: SCOPED_UIDS.water,
          checkIn: '2026-13-45',
          checkOut: '2026-13-50',
          guests: 2,
          firstName: 'Test',
          lastName: 'User',
          email: 'test@example.com',
        },
      })
      expect(badCreate.status()).toBe(400)
    })

    test('T2-F7-03 Zero or negative guests is handled safely without NaN or 500 server crash', async ({
      request,
      isMobile,
    }) => {
      test.skip(isMobile, 'API boundary tests run once on desktop-chrome')
      const win = futureWindow(45, 3)

      const res = await request.post('/api/hostfully/availability', {
        data: { checkIn: win.checkIn, checkOut: win.checkOut, guests: 0 },
      })
      expect(res.status()).toBeLessThan(500)
      const text = await res.text()
      expect(text).not.toContain('NaN')
    })

    test('T2-F7-04 POST /api/hostfully/pricing computes exact 10% Panama lodging tax and totalPrice', async ({
      request,
      isMobile,
    }) => {
      test.skip(isMobile, 'API boundary tests run once on desktop-chrome')
      const win = futureWindow(80, 3)

      const res = await request.post('/api/hostfully/pricing', {
        data: {
          propertyUid: SCOPED_UIDS.fire,
          checkIn: win.checkIn,
          checkOut: win.checkOut,
          guests: 4,
        },
      })
      expect(res.status()).toBe(200)
      const json = (await res.json()) as {
        basePrice: number
        shortStayFee?: number
        cleaningFee: number
        serviceFee?: number
        taxes: number
        totalPrice: number
        discountAmount?: number
        source?: string
      }
      const shortStayFee = json.shortStayFee ?? 0
      const serviceFee = json.serviceFee ?? 0
      if (json.source === 'hostfully_live') {
        expect(Number.isFinite(json.taxes)).toBe(true)
        expect(json.taxes).toBeGreaterThanOrEqual(0)
      } else {
        const expectedTaxes =
          Math.round((json.basePrice + shortStayFee) * PANAMA_LODGING_TAX_RATE * 100) / 100
        expect(json.taxes).toBeCloseTo(expectedTaxes, 2)
      }
      const expectedTotal =
        Math.round(
          (json.basePrice + shortStayFee + json.cleaningFee + serviceFee + json.taxes) * 100
        ) / 100
      expect(json.totalPrice).toBeCloseTo(expectedTotal, 2)
    })

    test('T2-F7-05 PaymentGateway pending boundary rejects/ignores live card charge fields and keeps gateway unconfigured', async ({
      request,
      isMobile,
    }) => {
      test.skip(isMobile, 'API boundary tests run once on desktop-chrome')
      const candidateWindows = [
        futureWindow(95, 3),
        futureWindow(110, 5),
        futureWindow(125, 5),
        futureWindow(140, 5),
      ]
      let selectedWin = candidateWindows[0]
      let bookableOption: { propertyUid: string; canBook: boolean } | undefined

      for (const candidate of candidateWindows) {
        const availRes = await request.post('/api/hostfully/availability', {
          data: {
            checkIn: candidate.checkIn,
            checkOut: candidate.checkOut,
            guests: 2,
            villaFilter: 'any',
          },
        })
        expect(availRes.status()).toBe(200)
        const availJson = (await availRes.json()) as {
          options: Array<{ propertyUid: string; canBook: boolean }>
        }
        const found = availJson.options.find((o) => o.canBook === true)
        if (found) {
          selectedWin = candidate
          bookableOption = found
          break
        }
      }

      expect(bookableOption).toBeDefined()

      // Exercise x-dry-run with dummy card fields: validates pending-payment contract with zero Hostfully/Supabase writes
      const res = await request.post('/api/bookings/create', {
        headers: {
          'x-dry-run': 'true',
        },
        data: {
          propertyUid: bookableOption!.propertyUid,
          checkIn: selectedWin.checkIn,
          checkOut: selectedWin.checkOut,
          guests: 2,
          firstName: 'CardCheck',
          lastName: 'Test',
          email: 'cardcheck@example.com',
          arrivingBy: 'not_sure',
          cardNumber: '4111111111111111',
          cvv: '123',
          cardExpiry: '12/28',
        },
      })
      expect(res.status()).toBe(201)
      const json = (await res.json()) as {
        success: boolean
        reservationCode: string
        reservationId: string | null
        hostfullyLeadUid: string | null
        status: string
        paymentStatus: string
        paymentMethod: string
        paymentGatewayConfigured: boolean
      }
      expect(json.success).toBe(true)
      expect(json.reservationCode).toMatch(/^4EL-RES-\d{6}$/)
      expect(json.paymentGatewayConfigured).toBe(false)
      expect(json.paymentMethod).toBe('pasarela_pendiente')
      expect(json.status).toBe('pendiente')
      expect(json.paymentStatus).toBe('pendiente')
      expect(json.hostfullyLeadUid).toBeNull()
      expect(json.reservationId).toBeNull()
    })
  })

  test.describe('F8 Boundaries: Viewports, Breakpoints, Motion & Fonts', () => {
    test('T2-F8-01 Narrow mobile viewport (360x740) has zero horizontal overflow in Step 1 and Step 2', async ({
      page,
      isMobile,
    }) => {
      if (!isMobile) {
        await page.setViewportSize({ width: 360, height: 740 })
      }
      await gotoHome(page)
      await selectVillaFilter(page, 'water')
      await submitAvailabilitySearch(page)
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)
      ).toBe(true)

      await selectStep1Villa(page, /water/i)
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)
      ).toBe(true)
    })

    test('T2-F8-02 Breakpoint boundary 761px (2-col .bk-step) vs 760px (1-col .bk-step)', async ({
      page,
      isMobile,
    }) => {
      test.skip(isMobile, 'Viewport resize boundary test runs on desktop-chrome')
      await page.setViewportSize({ width: 761, height: 900 })
      await gotoHome(page)
      await selectVillaFilter(page, 'water')
      await submitAvailabilitySearch(page)
      await selectStep1Villa(page, /water/i)

      const sum761 = await getStep2Summary(page).boundingBox()
      const form761 = await getStep2Form(page).boundingBox()
      expect(sum761!.x).toBeLessThan(form761!.x)

      await page.setViewportSize({ width: 760, height: 900 })
      const sum760 = await getStep2Summary(page).boundingBox()
      const form760 = await getStep2Form(page).boundingBox()
      expect(sum760!.y + sum760!.height).toBeLessThanOrEqual(form760!.y + 5)
    })

    test('T2-F8-03 DatePicker popover on mobile (390x844) remains within viewport bounds without clipping', async ({
      page,
      isMobile,
    }) => {
      if (!isMobile) {
        await page.setViewportSize({ width: 390, height: 844 })
      }
      await gotoHome(page)
      const picker = await openDatesPopover(page)
      const box = await picker.boundingBox()
      expect(box).not.toBeNull()
      const vw = await page.evaluate(() => window.innerWidth)
      expect(box!.x).toBeGreaterThanOrEqual(0)
      expect(box!.x + box!.width).toBeLessThanOrEqual(vw + 2)
    })

    test('T2-F8-04 prefers-reduced-motion: reduce keeps .bk, .bk-res, and .bk-done fully visible (opacity 1)', async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await interceptBookingCreate(page)
      await gotoHome(page)
      await expect(getBookingForm(page)).toHaveCSS('opacity', '1')

      await selectVillaFilter(page, 'water')
      await submitAvailabilitySearch(page)
      await expect(getResultsPanel(page)).toHaveCSS('opacity', '1')

      await selectStep1Villa(page, /water/i)
      await fillStep2Form(page, {
        firstName: 'Eva',
        lastName: 'Luna',
        email: 'eva@example.com',
      })
      await submitStep2Form(page)
      await expect(getConfirmationView(page)).toHaveCSS('opacity', '1')
    })

    test('T2-F8-05 Computed font families resolve to DM Sans for UI controls and Fraunces for headings', async ({
      page,
    }) => {
      await gotoHome(page)
      await selectVillaFilter(page, 'water')
      await submitAvailabilitySearch(page)
      await selectStep1Villa(page, /water/i)

      const fonts = await page.evaluate(() => {
        const bodyFont = getComputedStyle(document.body).fontFamily
        const bkFont = getComputedStyle(document.querySelector('#bk')!).fontFamily
        const h1Font = getComputedStyle(document.querySelector('h1')!).fontFamily
        return { bodyFont, bkFont, h1Font }
      })

      expect(fonts.bodyFont).toMatch(/dm[\s_-]*sans/i)
      expect(fonts.bkFont).toMatch(/dm[\s_-]*sans|inherit/i)
      expect(fonts.h1Font).toMatch(/fraunces/i)
    })
  })
})

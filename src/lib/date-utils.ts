/**
 * Utilidades centralizadas para el manejo de fechas de calendario (YYYY-MM-DD)
 * Evita desfasajes de zona horaria (UTC vs Local)
 */

const YYYYMMDD_REGEX = /^\d{4}-\d{2}-\d{2}$/
const MS_PER_DAY = 24 * 60 * 60 * 1000

/**
 * Convierte un objeto Date local a una cadena "YYYY-MM-DD" en hora local (sin UTC shift)
 */
export const formatDateToYYYYMMDD = (date: Date): string => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/**
 * Parsea una cadena "YYYY-MM-DD" o ISO a un objeto Date local a medianoche (sin UTC shift)
 */
export const parseYYYYMMDDToLocalDate = (dateStr: string): Date => {
  if (!dateStr) return new Date()
  const cleanStr = dateStr.split('T')[0]
  const [year, month, day] = cleanStr.split('-').map(Number)
  if (isNaN(year) || isNaN(month) || isNaN(day)) return new Date(dateStr)
  return new Date(year, month - 1, day)
}

/**
 * Valida estrictamente que una cadena sea una fecha calendario real en formato "YYYY-MM-DD"
 * (rechaza fechas imposibles como "2026-02-30")
 */
export const isValidYYYYMMDD = (dateStr: string): boolean => {
  if (typeof dateStr !== 'string' || !YYYYMMDD_REGEX.test(dateStr)) {
    return false
  }
  const [year, month, day] = dateStr.split('-').map(Number)
  const utc = new Date(Date.UTC(year, month - 1, day))
  return (
    utc.getUTCFullYear() === year &&
    utc.getUTCMonth() === month - 1 &&
    utc.getUTCDate() === day
  )
}

/**
 * Formatea una cadena "YYYY-MM-DD" a texto legible para UI (ES / EN / PT)
 */
export const formatDateForDisplay = (
  dateStr: string,
  locale: 'es' | 'en' | 'pt' = 'es',
  options: Intl.DateTimeFormatOptions = {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }
): string => {
  if (!dateStr) return ''
  const date = parseYYYYMMDDToLocalDate(dateStr)
  const intlLocale =
    locale === 'es' ? 'es-PA' : locale === 'pt' ? 'pt-BR' : 'en-US'
  return date.toLocaleDateString(intlLocale, options)
}

/**
 * Obtiene la fecha actual en formato "YYYY-MM-DD" en la zona horaria local
 */
export const getTodayYYYYMMDD = (): string => {
  return formatDateToYYYYMMDD(new Date())
}

/**
 * Calcula el número exacto de noches entre checkIn y checkOut ("YYYY-MM-DD") usando Date.UTC
 */
export const diffNightsYYYYMMDD = (checkIn: string, checkOut: string): number => {
  if (!isValidYYYYMMDD(checkIn) || !isValidYYYYMMDD(checkOut)) return 0
  const [y1, m1, d1] = checkIn.split('-').map(Number)
  const [y2, m2, d2] = checkOut.split('-').map(Number)
  const utc1 = Date.UTC(y1, m1 - 1, d1)
  const utc2 = Date.UTC(y2, m2 - 1, d2)
  return Math.round((utc2 - utc1) / MS_PER_DAY)
}

/**
 * Suma `days` días calendario a una cadena "YYYY-MM-DD" sin riesgo de DST/UTC shift
 */
export const addDaysYYYYMMDD = (dateStr: string, days: number): string => {
  if (!isValidYYYYMMDD(dateStr)) return dateStr
  const [y, m, d] = dateStr.split('-').map(Number)
  const utc = new Date(Date.UTC(y, m - 1, d + days))
  const yy = utc.getUTCFullYear()
  const mm = String(utc.getUTCMonth() + 1).padStart(2, '0')
  const dd = String(utc.getUTCDate()).padStart(2, '0')
  return `${yy}-${mm}-${dd}`
}

/**
 * Enumera todas las noches de estadía [checkIn, checkOut) en formato "YYYY-MM-DD"
 */
export const enumerateStayNights = (
  checkIn: string,
  checkOut: string
): string[] => {
  const nights = diffNightsYYYYMMDD(checkIn, checkOut)
  if (nights <= 0) return []
  const result: string[] = []
  for (let i = 0; i < nights; i++) {
    result.push(addDaysYYYYMMDD(checkIn, i))
  }
  return result
}

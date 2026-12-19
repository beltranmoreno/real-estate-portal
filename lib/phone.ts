import { parsePhoneNumberFromString, type CountryCode, type PhoneNumber } from 'libphonenumber-js'

/**
 * One place for phone numbers. They are stored in E.164 ("+18293422566")
 * and shown in international format ("+1 829 342 2566").
 *
 * A number typed without a country code is read as Dominican / NANP, which
 * is what most guests and all of our own numbers are. Anything that can't be
 * read as a phone number is kept exactly as typed, never dropped.
 */
const DEFAULT_COUNTRY: CountryCode = 'DO'

function parse(raw: string | null | undefined): PhoneNumber | null {
  const s = raw?.trim()
  if (!s) return null
  // "00 34 …" is the same as "+34 …".
  const p = parsePhoneNumberFromString(s.replace(/^00/, '+'), DEFAULT_COUNTRY)
  if (p?.isPossible()) return p
  // A full international number typed without its "+" ("34612345678").
  if (!s.startsWith('+')) {
    const digits = s.replace(/\D/g, '')
    if (digits.length >= 10) {
      const intl = parsePhoneNumberFromString(`+${digits}`)
      if (intl?.isValid()) return intl
    }
  }
  return null
}

/** For storage: E.164 when the number can be read, else the trimmed input. */
export function normalizePhone(raw: string | null | undefined): string {
  return parse(raw)?.number ?? raw?.trim() ?? ''
}

/** For display: "+1 829 342 2566" when the number can be read, else as stored. */
export function formatPhone(raw: string | null | undefined): string {
  return parse(raw)?.formatInternational() ?? raw?.trim() ?? ''
}

/** `tel:` link target. */
export function telHref(raw: string | null | undefined): string {
  const p = parse(raw)
  return `tel:${p ? p.number : (raw ?? '').replace(/[^\d+]/g, '')}`
}

/** Digits with country code, as wa.me expects them. */
export function whatsappDigits(raw: string | null | undefined): string {
  return normalizePhone(raw).replace(/\D/g, '')
}

/** True when two entries are the same number, however each was typed. */
export function samePhone(a: string | null | undefined, b: string | null | undefined): boolean {
  const da = whatsappDigits(a)
  return da.length >= 7 && da === whatsappDigits(b)
}

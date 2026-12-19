'use client'

import { useState } from 'react'
import PhoneInput from 'react-phone-number-input'
import 'react-phone-number-input/style.css'
import { cn } from '@/lib/utils'
import { normalizePhone } from '@/lib/phone'

interface PhoneFieldProps {
  /** E.164 ("+18293422566"); older free-typed values are read on the way in. */
  value: string
  onChange: (value: string) => void
  /** The surrounding form's own input class, so the field matches its siblings. */
  className?: string
  disabled?: boolean
}

/**
 * The one phone input for the portal and the admin: country picker plus
 * as-you-type formatting, always handing back E.164.
 */
export function PhoneField({ value, onChange, className, disabled }: PhoneFieldProps) {
  const e164 = value.startsWith('+') ? value : normalizePhone(value)
  // A saved value that isn't a phone number at all ("ask the host") stays
  // editable as plain text instead of being wiped by the picker.
  const [plain] = useState(() => !!value.trim() && !e164.startsWith('+'))

  if (plain) {
    return (
      <input
        type="tel"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className={className}
      />
    )
  }

  return (
    <PhoneInput
      international
      defaultCountry="DO"
      value={e164 || undefined}
      onChange={(v) => onChange(v ?? '')}
      disabled={disabled}
      className={cn(className, 'flex items-center')}
      numberInputProps={{
        className: 'w-full min-w-0 text-sm font-light bg-transparent focus:outline-none',
      }}
    />
  )
}

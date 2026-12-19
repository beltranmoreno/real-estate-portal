'use client'

import { useEffect, useRef, useState } from 'react'
import { CalendarIcon } from 'lucide-react'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverAnchor, PopoverContent } from '@/components/ui/popover'
import { cn } from '@/lib/utils'
import { fromDateKey, keyToDayMonthYear, parseDayMonthYear, toDateKey } from '@/lib/dates'

interface Props {
  /** "YYYY-MM-DD", or '' for no date. */
  value: string
  onChange: (key: string) => void
  /** Earliest pickable day ("YYYY-MM-DD"), e.g. check-in for a check-out field. */
  min?: string
  /** Latest pickable day ("YYYY-MM-DD"). */
  max?: string
  id?: string
  required?: boolean
  className?: string
}

/**
 * Admin date field, day first (DD/MM/YYYY). The calendar opens as soon as
 * the field is focused or clicked, and the date can be typed at the same
 * time — the calendar follows what is typed. Works in "YYYY-MM-DD" keys like the rest of the
 * portal (see lib/dates.ts), so nothing shifts across time zones.
 */
export function DateInput({ value, onChange, min, max, id, required, className }: Props) {
  const [text, setText] = useState(value ? keyToDayMonthYear(value) : '')
  const [open, setOpen] = useState(false)
  const wrapper = useRef<HTMLDivElement>(null)
  const invalid = text.trim() !== '' && !parseDayMonthYear(text)

  // Follow changes made outside the text box (the calendar, a form reset).
  useEffect(() => {
    if ((parseDayMonthYear(text) ?? '') !== value) setText(value ? keyToDayMonthYear(value) : '')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])

  return (
    <Popover open={open} onOpenChange={setOpen}>
    <PopoverAnchor asChild>
    <div ref={wrapper} className={cn('relative', className)}>
      <input
        id={id}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        placeholder="DD/MM/YYYY"
        value={text}
        required={required}
        aria-invalid={invalid || undefined}
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)}
        onKeyDown={(e) => {
          // Tab moves on to the next field; Enter / Escape just put the calendar away.
          if (e.key === 'Tab' || e.key === 'Escape' || e.key === 'Enter') setOpen(false)
          if (e.key === 'Enter' && open) e.preventDefault()
        }}
        onChange={(e) => {
          setOpen(true)
          setText(e.target.value)
          const key = parseDayMonthYear(e.target.value)
          if (key) onChange(key)
          else if (!e.target.value.trim()) onChange('')
        }}
        // Tidy a valid entry ("3/12/26" → "03/12/2026") once they leave the field.
        onBlur={() => {
          const key = parseDayMonthYear(text)
          if (key) setText(keyToDayMonthYear(key))
        }}
        className={cn(
          'w-full rounded-sm border px-3 py-2.5 pr-10 text-sm font-light tabular-nums focus:outline-none focus:ring-2',
          invalid ? 'border-red-400 focus:ring-red-500' : 'border-stone-300 focus:ring-stone-800'
        )}
      />
      <button
        type="button"
        tabIndex={-1}
        aria-label="Open calendar"
        onClick={() => setOpen((o) => !o)}
        className="absolute right-1 top-1/2 -translate-y-1/2 p-2 text-stone-500 hover:text-stone-900"
      >
        <CalendarIcon className="w-4 h-4" />
      </button>
      {invalid && <p className="mt-1 text-xs text-red-600 font-light">DD/MM/YYYY</p>}
    </div>
    </PopoverAnchor>
        <PopoverContent
          className="w-auto p-0"
          align="start"
          // Keep the cursor in the text box so typing still works with the
          // calendar open, and don't treat a click on the field as "outside".
          onOpenAutoFocus={(e) => e.preventDefault()}
          onCloseAutoFocus={(e) => e.preventDefault()}
          onInteractOutside={(e) => {
            if (wrapper.current?.contains(e.target as Node)) e.preventDefault()
          }}
        >
          <Calendar
            // Remount on a new value so the month shown follows a typed date.
            key={value || min || max || 'empty'}
            mode="single"
            weekStartsOn={1}
            selected={value ? fromDateKey(value) : undefined}
            defaultMonth={value ? fromDateKey(value) : min ? fromDateKey(min) : max ? fromDateKey(max) : undefined}
            disabled={
              min || max
                ? (d) => (!!min && toDateKey(d) < min) || (!!max && toDateKey(d) > max)
                : undefined
            }
            onSelect={(d) => {
              if (!d) return
              onChange(toDateKey(d))
              setText(keyToDayMonthYear(toDateKey(d)))
              setOpen(false)
            }}
          />
        </PopoverContent>
    </Popover>
  )
}

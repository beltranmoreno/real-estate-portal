'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Trash2 } from 'lucide-react'
import { tFor } from '@/lib/i18n'

/** Delete button on the inquiry page; goes back to the list once it's gone. */
export function DeleteInquiryButton({ id, name, locale = 'en' }: { id: string; name: string; locale?: 'en' | 'es' }) {
  const t = tFor(locale)
  const router = useRouter()
  const [deleting, setDeleting] = useState(false)

  const remove = async () => {
    if (!confirm(t(`Delete the inquiry from ${name}? This can't be undone.`, `¿Eliminar la consulta de ${name}? No se puede deshacer.`))) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/admin/inquiries/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error()
      router.push('/admin/inquiries')
      router.refresh()
    } catch {
      alert(t('Could not delete the inquiry.', 'No se pudo eliminar la consulta.'))
      setDeleting(false)
    }
  }

  return (
    <button
      type="button"
      onClick={remove}
      disabled={deleting}
      className="inline-flex items-center gap-2 px-4 py-2 border border-red-200 text-red-700 text-sm font-light rounded-sm hover:bg-red-50 disabled:opacity-50"
    >
      <Trash2 className="w-3.5 h-3.5" />
      {deleting ? t('Deleting…', 'Eliminando…') : t('Delete', 'Eliminar')}
    </button>
  )
}

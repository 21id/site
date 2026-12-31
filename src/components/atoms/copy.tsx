import { Check, Copy } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useI18n } from '@/lib/i18n'

export function CopyButton({ text }: { text: string }) {
  const { t } = useI18n()
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timer)
  }, [copied])
  const Icon = copied ? Check : Copy
  return (
    <button type="button" className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg px-2.5 font-sans text-xs font-semibold hover:bg-raised"
      onClick={() => void navigator.clipboard.writeText(text).then(() => setCopied(true), () => setCopied(false))}>
      <Icon aria-hidden className="size-3.5" strokeWidth={1.75} /><span role="status">{copied ? t('copy.done') : t('copy')}</span>
    </button>
  )
}

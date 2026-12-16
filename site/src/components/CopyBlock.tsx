import { useState } from 'react'
import { Check, Copy } from '@phosphor-icons/react'

export function CopyBlock({ code, label }: { code: string; label: string }) {
  const [done, setDone] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
    } catch {
      const t = document.createElement('textarea')
      t.value = code
      document.body.appendChild(t)
      t.select()
      document.execCommand('copy')
      t.remove()
    }
    setDone(true)
    window.setTimeout(() => setDone(false), 1800)
  }
  return (
    <div className="rounded-xl border border-line bg-surface">
      <div className="flex items-center justify-between border-b border-line px-4 py-2">
        <span className="mono text-[12px] text-muted">{label}</span>
        <button type="button" onClick={copy} className="btn btn-quiet" aria-label={done ? 'Copied' : `Copy ${label}`}>
          {done ? <Check size={18} weight="regular" /> : <Copy size={18} weight="regular" />}
          <span aria-live="polite">{done ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre className="mono m-0 overflow-x-auto whitespace-pre-wrap break-words p-5 text-[13px] leading-6 text-ink" tabIndex={0} aria-label={label}>
        <code>{code}</code>
      </pre>
    </div>
  )
}

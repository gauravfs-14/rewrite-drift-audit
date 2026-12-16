import { useState } from 'react'
import { FilePdf, List, X } from '@phosphor-icons/react'

const base = import.meta.env.BASE_URL
const links: [string, string][] = [
  ['Findings', '#findings'],
  ['Method', '#method'],
  ['Data', '#data'],
  ['Cite', '#cite'],
]

export function Header() {
  const [open, setOpen] = useState(false)
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-bg">
      <div className="wrap flex h-16 items-center justify-between gap-4">
        <a href="#top" className="text-[17px] font-medium tracking-tight no-underline">
          Rewrite drift audit
        </a>
        <nav aria-label="Sections" className="flex items-center gap-2">
          <div className="hidden items-center gap-1 sm:flex">
            {links.map(([label, href]) => (
              <a key={href} href={href} className="rounded-lg px-3 py-2 text-[14px] text-ink2 no-underline transition-colors hover:text-ink">
                {label}
              </a>
            ))}
          </div>
          <a href={`${base}paper.pdf`} className="btn btn-quiet">
            <FilePdf size={18} weight="regular" />
            Paper (PDF)
          </a>
          <button
            type="button"
            className="btn btn-quiet px-2 sm:hidden"
            aria-expanded={open}
            aria-controls="menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={18} weight="regular" /> : <List size={18} weight="regular" />}
          </button>
        </nav>
      </div>
      {open && (
        <div id="menu" className="border-t border-line bg-bg sm:hidden">
          <div className="wrap flex flex-col py-2">
            {links.map(([label, href]) => (
              <a key={href} href={href} onClick={() => setOpen(false)} className="py-3 text-[15px] text-ink no-underline">
                {label}
              </a>
            ))}
          </div>
        </div>
      )}
    </header>
  )
}

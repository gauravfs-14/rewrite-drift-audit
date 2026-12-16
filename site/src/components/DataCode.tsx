import files from '../generated/files.json'
import { dataScope, fileNotes, rebuildCmd, repo } from '../content'
import { CopyBlock } from './CopyBlock'

const groups: [string, string][] = [
  ['paper/', 'Paper'],
  ['data/', 'Data'],
  ['figures/', 'Figures'],
  ['scripts/', 'Code'],
]

const manifest = files as Record<string, string>

export function DataCode() {
  return (
    <section id="data" className="wrap py-16 md:py-24">
      <h2 className="max-w-[40rem] text-[clamp(1.75rem,3vw,2.25rem)] leading-[1.15] tracking-[-0.02em]">Data and code</h2>
      <p className="mt-4 max-w-[44rem] text-[16px] leading-7 text-ink2">{dataScope}</p>

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16">
        <div className="space-y-8">
          {groups.map(([prefix, title]) => {
            const names = Object.keys(manifest).filter(
              (n) => n.startsWith(prefix) && fileNotes[n] !== undefined,
            )
            if (names.length === 0) return null
            return (
              <div key={prefix}>
                <h3 className="mb-2 text-[15px] text-ink">{title}</h3>
                <ul className="m-0 list-none space-y-1 p-0">
                  {names.map((n) => (
                    <li key={n} className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-0.5 py-1.5 sm:grid-cols-[minmax(0,20rem)_minmax(0,1fr)_auto] sm:gap-x-6">
                      <a href={`${repo.blob}${n}`} className="mono link break-all text-[13px] leading-5">
                        {n.slice(prefix.length)}
                      </a>
                      <span className="mono text-right text-[12px] leading-5 text-muted sm:order-3">{manifest[n]}</span>
                      <span className="col-span-2 text-[14px] leading-5 text-ink2 sm:order-2 sm:col-span-1">{fileNotes[n]}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </div>
        <div>
          <h3 className="mb-3 text-[15px]">Rebuild the figures</h3>
          <p className="mb-4 text-[14px] leading-6 text-ink2">
            Run from the repository root. The script reads only <span className="mono text-[13px]">data/</span> and writes PDF, SVG and PNG
            into <span className="mono text-[13px]">figures/</span>.
          </p>
          <CopyBlock code={rebuildCmd} label="command" />
          <p className="mt-6 text-[14px] leading-6 text-ink2">
            Every chart on this page is drawn from the same CSV files. Numbers that exist only in the paper text sit in one file,{' '}
            <a className="mono link text-[13px]" href={`${repo.blob}site/src/content.ts`}>site/src/content.ts</a>.
          </p>
        </div>
      </div>
    </section>
  )
}

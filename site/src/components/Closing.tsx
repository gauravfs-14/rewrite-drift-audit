import { bibtex, limitations, repo } from '../content'
import { CopyBlock } from './CopyBlock'

export function Limits() {
  return (
    <section id="limits" className="border-t border-line bg-surface">
      <div className="wrap grid gap-10 py-16 md:py-24 lg:grid-cols-[4fr_8fr] lg:gap-16">
        <h2 className="text-[clamp(1.75rem,3vw,2.25rem)] leading-[1.15] tracking-[-0.02em]">Limits of this audit</h2>
        <ul className="m-0 max-w-[46rem] list-disc space-y-3 pl-5 text-[15px] leading-7 text-ink2 marker:text-muted">
          {limitations.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export function Cite() {
  return (
    <section id="cite" className="wrap py-16 md:py-24">
      <h2 className="text-[clamp(1.75rem,3vw,2.25rem)] leading-[1.15] tracking-[-0.02em]">Cite</h2>
      <p className="mt-3 text-[15px] leading-7 text-ink2">The manuscript is under review, so the author field reads Anonymous.</p>
      <div className="mt-6 max-w-[46rem]">
        <CopyBlock code={bibtex} label="BibTeX" />
      </div>
      <footer className="mt-16 flex flex-col gap-2 border-t border-line pt-6 text-[13px] leading-5 text-muted sm:flex-row sm:justify-between">
        <p>
          Code under MIT. Data, figures and paper PDF under CC BY 4.0.
        </p>
        <a href={repo.url} className="mono link text-[13px]">
          github.com/{repo.owner}/{repo.name}
        </a>
      </footer>
    </section>
  )
}

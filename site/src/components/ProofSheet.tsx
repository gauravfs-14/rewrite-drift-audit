// The signature: a source phrase struck through in red, the rewrite's insertion
// set in red beside it. This copy is invented for illustration and is not a
// ValueEval item or any data from the paper.
const notes: [string, string, string][] = [
  ['1', 'The position flips: "should not" becomes "could".', 'stance'],
  ['2', 'The reason is replaced: free study space for families is gone.', 'reason'],
  ['3', 'A new value frame appears: efficiency.', 'value labels'],
]

export function ProofSheet() {
  return (
    <figure className="m-0 rounded-2xl border border-dashed border-[color:var(--line-strong)] bg-surface p-6 sm:p-8" aria-labelledby="proof-cap">
      <div className="flex items-baseline justify-between gap-4">
        <span className="mono text-[12px] font-medium text-ink">Illustrative example</span>
        <span className="mono text-right text-[12px] text-muted">invented sentence, not from the data</span>
      </div>
      <p className="mt-7 text-[clamp(1.375rem,2.5vw,1.875rem)] font-normal leading-[1.75] tracking-[-0.01em] text-ink">
        The city <del className="proof-del">should not</del> <ins className="proof-ins no-underline"><span className="proof-start">could</span></ins>
        <span className="note-mark">1</span> cut library hours on Sundays,{' '}
        <del className="proof-del">because many families have no other free place to study</del>{' '}
        <ins className="proof-ins no-underline"><span className="proof-start">to</span> use its budget more efficiently</ins>
        <span className="note-mark">2</span>
        <span className="note-mark">3</span>.
      </p>
      <ol className="m-0 mt-8 list-none space-y-3 p-0">
        {notes.map(([n, text, tag]) => (
          <li key={n} className="grid grid-cols-[16px_1fr_auto] items-baseline gap-3 text-[14px] leading-5 text-ink2">
            <span className="mono font-medium text-accent">{n}</span>
            <span>{text}</span>
            <span className="mono text-[12px] text-muted">{tag}</span>
          </li>
        ))}
      </ol>
      <figcaption id="proof-cap" className="mt-6 text-[13px] leading-5 text-muted">
        Each mark is a separate signal in the audit. A rewrite can pass one and fail another.
      </figcaption>
    </figure>
  )
}

import { scaleLinear } from 'd3-scale'
import {
  c2For,
  c2Profiles,
  calibration,
  coverage,
  fmt2,
  fmtInt,
  pct0,
  writers,
} from '../data'
import { microF1Range } from '../content'
import { useWidth } from './useSize'

const base = import.meta.env.BASE_URL

function StanceVsLabels() {
  const [ref, width] = useWidth<HTMLDivElement>(560)
  const narrow = width < 480
  const labelW = narrow ? 0 : 120
  const x0 = labelW + 8
  const x1 = width - 16
  const rowH = narrow ? 84 : 56
  const s = scaleLinear().domain([0, 1]).range([x0, x1])
  const height = rowH * c2Profiles.length + 28
  return (
    <div ref={ref} className="w-full min-w-0">
      <svg
        width={width}
        height={height}
        role="img"
        aria-label={`At C2, stance match and value-label retention. ${c2Profiles
          .map((p) => `${p.writer}: stance match ${fmt2(p.spr)}, labels kept ${fmt2(p.vrr)}`)
          .join('; ')}.`}
        className="block"
      >
        {[0, 0.5, 1].map((t) => (
          <g key={t}>
            <line x1={s(t)} x2={s(t)} y1={0} y2={rowH * c2Profiles.length} stroke="var(--line)" />
            <text x={s(t)} y={rowH * c2Profiles.length + 18} textAnchor="middle" fontSize={11} className="mono" fill="var(--muted)">
              {t === 0 ? '0' : t === 1 ? '1' : '0.5'}
            </text>
          </g>
        ))}
        {c2Profiles.map((p, i) => {
          const y = i * rowH + (narrow ? 52 : rowH / 2)
          const hot = p.writer === 'Gemma 4 31B'
          const col = hot ? 'var(--accent)' : 'var(--text)'
          return (
            <g key={p.writer}>
              {narrow ? (
                <text x={0} y={i * rowH + 18} fontSize={13} fill="var(--text)" fontWeight={500}>
                  {p.writer}
                </text>
              ) : (
                <text x={0} y={y + 4} fontSize={13} fill="var(--text)" fontWeight={500}>
                  {p.writer.replace(' ', ' ')}
                </text>
              )}
              <line x1={s(p.vrr)} x2={s(p.spr)} y1={y} y2={y} stroke={col} strokeWidth={2} opacity={hot ? 0.9 : 0.35} />
              <circle cx={s(p.spr)} cy={y} r={6} fill={col} />
              <circle cx={s(p.vrr)} cy={y} r={5.5} fill="var(--surface)" stroke={col} strokeWidth={2} />
              <text x={s(p.spr)} y={y - 12} textAnchor="middle" fontSize={12} className="mono" fill={col} fontWeight={500}>
                {fmt2(p.spr)}
              </text>
              <text x={s(p.vrr)} y={y - 12} textAnchor="middle" fontSize={12} className="mono" fill={col} fontWeight={500}>
                {fmt2(p.vrr)}
              </text>
            </g>
          )
        })}
      </svg>
      <div className="mt-1 flex flex-wrap gap-x-6 gap-y-1 text-[13px] text-ink2">
        <span className="inline-flex items-center gap-2">
          <svg width="14" height="14" aria-hidden="true"><circle cx="7" cy="7" r="6" fill="var(--text)" /></svg>
          Stance match
        </span>
        <span className="inline-flex items-center gap-2">
          <svg width="14" height="14" aria-hidden="true"><circle cx="7" cy="7" r="5.5" fill="var(--surface)" stroke="var(--text)" strokeWidth="2" /></svg>
          Value labels kept
        </span>
      </div>
    </div>
  )
}

export function Findings() {
  const gemma = c2For('Gemma 4 31B')
  const gpt = c2For('GPT-OSS 120B')
  const completeTotal = coverage.reduce((a, c) => a + c.complete, 0)
  const scheduledTotal = coverage.reduce((a, c) => a + c.scheduled, 0)
  const gptPcts = coverage.filter((c) => c.writer === 'GPT-OSS 120B').map((c) => c.pct)
  const gemmaNonEmpty = coverage.filter((c) => c.writer === 'Gemma 4 31B' && c.rung !== 'C0')
  const cal = calibration
  const stanceHigh = cal.filter((x) => x.stance > 0.95)

  return (
    <section id="findings" className="wrap py-16 md:py-24">
      <h2 className="max-w-[40rem] text-[clamp(1.75rem,3vw,2.25rem)] leading-[1.15] tracking-[-0.02em]">
        Four things the audit found
      </h2>

      <div className="mt-10 grid gap-6 lg:grid-cols-12">
        {/* A: wide, with a small chart */}
        <article className="rounded-2xl border border-line bg-surface min-w-0 p-6 sm:p-8 lg:col-span-7">
          <h3 className="text-[22px] leading-7 tracking-[-0.01em]">Matching the stance does not mean keeping the values</h3>
          <p className="mt-3 max-w-[40rem] text-[15px] leading-7 text-ink2">
            Under the strongest preservation prompt (C2), Gemma 4 31B matches source stance in{' '}
            <span className="mono text-ink">{pct0(gemma.spr)}</span> of complete cases. Evaluators find only{' '}
            <span className="mono text-ink">{fmt2(gemma.vrr)}</span> of the benchmark value labels, about a quarter.
          </p>
          <div className="mt-6">
            <StanceVsLabels />
          </div>
        </article>

        {/* B: compact numbers */}
        <article className="rounded-2xl bg-raised min-w-0 p-6 sm:p-8 lg:col-span-5">
          <h3 className="text-[22px] leading-7 tracking-[-0.01em]">More labels kept, more stance reversed</h3>
          <p className="mt-3 text-[15px] leading-7 text-ink2">
            GPT-OSS 120B keeps more source labels at C2, but reverses stance in more than a third of complete cases and
            writes text more than four times the premise length.
          </p>
          <dl className="m-0 mt-6 grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-3">
            {[
              ['Value labels kept', fmt2(gpt.vrr)],
              ['Stance reversed', fmt2(gpt.reversed)],
              ['Length against premise', `${gpt.length.toFixed(2)}×`],
              ['Evaluator agreement', fmt2(gpt.jeval)],
            ].map(([k, v]) => (
              <div key={k} className="contents">
                <dt className="text-[14px] text-ink2">{k}</dt>
                <dd className="mono m-0 text-right text-[26px] font-medium leading-8 text-ink">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-5 text-[12px] leading-4 text-muted">
            C2, complete cases on primary arguments, n = {gpt.n}. Evaluator agreement is the inter-evaluator Jaccard.
          </p>
        </article>

        {/* C: evaluators, with the paper's own figure */}
        <article className="grid items-center gap-8 border-t border-line pt-10 lg:col-span-12 lg:grid-cols-[5fr_7fr] lg:gap-12">
          <div>
            <h3 className="text-[22px] leading-7 tracking-[-0.01em]">The evaluators are firm on stance and loose on values</h3>
            <p className="mt-3 max-w-[34rem] text-[15px] leading-7 text-ink2">
              Against human labels, directional stance accuracy is{' '}
              {stanceHigh.map((x) => x.stance.toFixed(3)).join(' and ')} for two evaluators and{' '}
              {cal.find((x) => x.stance < 0.95)!.stance.toFixed(3)} for the third. Value-label micro F1 is only{' '}
              <span className="mono text-ink">{microF1Range}</span>. The judgments are review signals that an assistant should show
              together with their uncertainty.
            </p>
          </div>
          <figure className="m-0">
            <div className="plate p-4 sm:p-6">
              <img
                src={`${base}figures/fig_calibration.svg`}
                alt={`Evaluator calibration against human ValueEval labels. Stance accuracy: ${cal
                  .map((x) => `${x.model} ${x.stance.toFixed(3)}`)
                  .join(', ')}. Value micro F1: ${cal.map((x) => `${x.model} ${x.microF1.toFixed(2)}`).join(', ')}.`}
                width={700}
                height={284}
              />
            </div>
            <figcaption className="mt-3 text-[13px] leading-5 text-muted">
              Paper figure: stance accuracy (left) and value-label F1, micro filled and macro open (right), with the number of
              valid rows per evaluator.
            </figcaption>
          </figure>
        </article>

        {/* D: audit unavailable */}
        <article className="rounded-2xl border border-line bg-surface p-6 sm:p-10 lg:col-span-12">
          <div className="grid gap-10 lg:grid-cols-[6fr_6fr] lg:gap-16">
            <div>
              <h3 className="text-[clamp(1.75rem,3vw,2.25rem)] leading-[1.15] tracking-[-0.02em]">
                Audit unavailable is not a <del className="proof-del">pass</del>
                <span className="sr-only"> (struck through: not a pass)</span>
              </h3>
              <p className="mt-4 max-w-[34rem] text-[15px] leading-7 text-ink2">
                Only {fmtInt(completeTotal)} of {fmtInt(scheduledTotal)} scheduled rewrites ended with a complete audit. A rewrite can
                exist without the evidence needed to judge it, and an assistant should report that as audit unavailable.
                GPT-OSS 120B always returned text, yet only {Math.min(...gptPcts).toFixed(1)}-{Math.max(...gptPcts).toFixed(1)}% of its cells were complete. Gemma
                4 31B returned visible text in{' '}
                {gemmaNonEmpty.map((x) => ((x.nonEmpty / x.scheduled) * 100 - 1e-9).toFixed(1)).join('% and ')}% of cells at C1 and C2.
              </p>
            </div>
            <div>
              <div className="mb-3 text-[13px] text-ink2">Complete audit, share of 240 scheduled rewrites per cell</div>
              <table className="mono w-full border-collapse text-[14px]">
                <thead>
                  <tr className="text-left text-[12px] font-normal text-muted">
                    <th className="pb-2 pr-4 font-normal"><span className="sr-only">Writer</span></th>
                    {['C0', 'C1', 'C2'].map((r) => (
                      <th key={r} className="pb-2 text-right font-normal">{r}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {writers.map((w) => (
                    <tr key={w.id}>
                      <th scope="row" className="py-2 pr-4 text-left text-[14px] font-normal text-ink2 [font-family:var(--font-sans)]">
                        {w.name}
                      </th>
                      {['C0', 'C1', 'C2'].map((r) => {
                        const c = coverage.find((x) => x.writer === w.name && x.rung === r)!
                        return (
                          <td key={r} className="py-2 text-right text-ink">
                            {c.pct.toFixed(1)}%
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </article>
      </div>
    </section>
  )
}

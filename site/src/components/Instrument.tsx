import { useId, useMemo, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { scaleLinear } from 'd3-scale'
import {
  c2For,
  conditions,
  coverageFor,
  fmt2,
  metric,
  surface,
  writers,
  type Condition,
  type Estimate,
  type Writer,
} from '../data'
import { useWidth } from './useSize'

const RUNG: Record<string, string> = {
  c0_constructive: 'C0',
  c1_stance_reason: 'C1',
  c2_value_preservation: 'C2',
}

interface Profile {
  spr: Estimate
  notMatched: Estimate
  reversed: number | null
  unclear: number | null
  vrr: Estimate
  length: Estimate
  n: number
}

function profileFor(w: Writer, c: Condition): Profile {
  const spr = metric(w.id, c.id, 'stance_preserved')
  const vrr = metric(w.id, c.id, 'value_retention')
  const len = surface(w.id, c.id).length
  const isC2 = RUNG[c.id] === 'C2'
  const t = isC2 ? c2For(w.name) : null
  return {
    spr,
    notMatched: { est: 1 - spr.est, lo: 1 - spr.hi, hi: 1 - spr.lo, n: spr.n },
    reversed: t ? t.reversed : null,
    unclear: t ? t.unclear : null,
    vrr,
    length: len,
    n: spr.n,
  }
}

interface RowDef {
  key: 'spr' | 'nm' | 'vrr' | 'len'
  max: number
  ticks: number[]
}
const ROWS: RowDef[] = [
  { key: 'spr', max: 1, ticks: [0, 0.5, 1] },
  { key: 'nm', max: 1, ticks: [0, 0.5, 1] },
  { key: 'vrr', max: 1, ticks: [0, 0.5, 1] },
  { key: 'len', max: 5, ticks: [0, 1, 2, 3, 4, 5] },
]

function rowValue(p: Profile, key: RowDef['key']): Estimate {
  return key === 'spr' ? p.spr : key === 'nm' ? p.notMatched : key === 'vrr' ? p.vrr : p.length
}

function ProfileChart({ w, c, onPick }: { w: Writer; c: Condition; onPick: (id: string) => void }) {
  const [ref, width] = useWidth<HTMLDivElement>(680)
  const reduce = useReducedMotion()
  const wide = width >= 600
  const labelW = wide ? 200 : 0
  const padR = wide ? 28 : 12
  const padL = wide ? 8 : 8
  const rowH = wide ? 96 : 132
  const top = 8
  const trackY = wide ? rowH / 2 - 2 : rowH - 30
  const x0 = labelW + padL
  const x1 = width - padR
  const isC2 = RUNG[c.id] === 'C2'

  const profiles = useMemo(
    () => writers.map((x) => ({ w: x, p: profileFor(x, c) })),
    [c],
  )
  const sel = profiles.find((x) => x.w.id === w.id)!
  const others = profiles.filter((x) => x.w.id !== w.id)
  const scales = ROWS.map((r) => scaleLinear().domain([0, r.max]).range([x0, x1]))
  const height = top + rowH * ROWS.length + 8
  const cy = (i: number) => top + rowH * i + trackY
  const path = (p: Profile) =>
    ROWS.map((r, i) => `${i === 0 ? 'M' : 'L'}${scales[i](rowValue(p, r.key).est).toFixed(1)},${cy(i)}`).join(' ')
  const tr = reduce ? { duration: 0 } : { duration: 0.32, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }

  const names = [
    'Stance match',
    isC2 ? 'Stance reversed' : 'Stance not matched',
    'Value labels kept',
    'Length against premise',
  ]
  const subs = [
    'rewrite agrees with source stance',
    isC2
      ? `reversed ${fmt2(sel.p.reversed!)}, unclear ${fmt2(sel.p.unclear!)}`
      : 'reversed or unclear (split is published for C2 only)',
    'share of benchmark labels the evaluators found',
    'rewrite words over premise words',
  ]
  const big = [
    fmt2(sel.p.spr.est),
    isC2 ? fmt2(sel.p.reversed!) : fmt2(sel.p.notMatched.est),
    fmt2(sel.p.vrr.est),
    `${sel.p.length.est.toFixed(2)}×`,
  ]
  const ci = [sel.p.spr, sel.p.notMatched, sel.p.vrr, sel.p.length].map((e, i) =>
    i === 3 ? `${e.lo.toFixed(2)}-${e.hi.toFixed(2)}` : `${fmt2(e.lo)}-${fmt2(e.hi)}`,
  )

  return (
    <div ref={ref} className="w-full min-w-0">
      <svg width={width} height={height} role="img" aria-label={`Profile of ${w.name} under ${RUNG[c.id]}`} className="block overflow-visible">
        {ROWS.map((r, i) => {
          const s = scales[i]
          const y = cy(i)
          return (
            <g key={r.key}>
              {i > 0 && wide && <line x1={0} x2={width} y1={top + rowH * i} y2={top + rowH * i} stroke="var(--line)" />}
              {/* labels */}
              {wide ? (
                <foreignObject x={0} y={top + rowH * i + 8} width={labelW - 16} height={rowH - 12}>
                  <div className="h-full">
                    <div className="text-[14px] font-medium leading-5 text-ink">{names[i]}</div>
                    <div className="flex items-baseline gap-2">
                      <span className="mono text-[22px] font-medium leading-7 text-ink">{big[i]}</span>
                      <span className="mono text-[12px] leading-4 text-muted">{ci[i]}</span>
                    </div>
                    <div className="text-[12px] leading-4 text-muted">{subs[i]}</div>
                  </div>
                </foreignObject>
              ) : (
                <foreignObject x={0} y={top + rowH * i + 6} width={width} height={56}>
                  <div>
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-[14px] font-medium leading-5 text-ink">{names[i]}</span>
                      <span className="mono text-[18px] font-medium leading-6 text-ink">
                        {big[i]} <span className="text-[12px] font-normal text-muted">{ci[i]}</span>
                      </span>
                    </div>
                    <div className="text-[12px] leading-4 text-muted">{subs[i]}</div>
                  </div>
                </foreignObject>
              )}
              {/* track */}
              <line x1={x0} x2={x1} y1={y} y2={y} stroke="var(--line-strong)" strokeWidth={1} />
              {r.ticks.map((t) => (
                <g key={t}>
                  <line x1={s(t)} x2={s(t)} y1={y - 4} y2={y + 4} stroke="var(--line-strong)" />
                  <text x={s(t)} y={y + 20} textAnchor="middle" className="mono" fontSize={11} fill="var(--muted)">
                    {r.key === 'len' ? `${t}×` : t === 0 ? '0' : t === 1 ? '1' : '0.5'}
                  </text>
                </g>
              ))}
              {r.key === 'len' && (
                <line x1={s(1)} x2={s(1)} y1={y - 16} y2={y + 4} stroke="var(--muted)" strokeDasharray="2 3" />
              )}
              {r.key === 'len' && (
                <text x={s(1) + 6} y={y - 8} fontSize={11} className="mono" fill="var(--muted)">
                  same length as premise
                </text>
              )}
              {/* stance-not-matched extent bar */}
              {r.key === 'nm' && (
                <motion.g initial={false} animate={{ opacity: 1 }}>
                  <motion.rect
                    initial={false}
                    animate={{ width: Math.max(0, s(sel.p.notMatched.est) - x0) }}
                    transition={tr}
                    x={x0}
                    y={y - 6}
                    height={12}
                    rx={3}
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth={1.5}
                  />
                  {isC2 && (
                    <motion.rect
                      initial={false}
                      animate={{ width: Math.max(0, s(sel.p.reversed!) - x0) }}
                      transition={tr}
                      x={x0}
                      y={y - 6}
                      height={12}
                      rx={3}
                      fill="var(--accent)"
                    />
                  )}
                </motion.g>
              )}
              {/* interval whisker, selected writer */}
              <motion.line
                initial={false}
                animate={{ x1: s(rowValue(sel.p, r.key).lo), x2: s(rowValue(sel.p, r.key).hi) }}
                transition={tr}
                y1={y}
                y2={y}
                stroke="var(--accent)"
                strokeWidth={2}
                opacity={0.55}
                strokeLinecap="round"
              />
            </g>
          )
        })}

        {/* other writers, same condition: quiet lines, click to select */}
        {others.map(({ w: ow, p }) => (
          <g
            key={ow.id}
            role="button"
            tabIndex={0}
            aria-label={`Show ${ow.name}`}
            onClick={() => onPick(ow.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onPick(ow.id)
              }
            }}
            style={{ cursor: 'pointer' }}
          >
            <title>{`${ow.name}, ${RUNG[c.id]}. Select to see its profile`}</title>
            <motion.path
              initial={false}
              animate={{ d: path(p) }}
              transition={tr}
              fill="none"
              stroke="var(--muted)"
              strokeWidth={1.25}
              strokeDasharray="1 0"
              opacity={0.7}
            />
            {ROWS.map((r, i) => (
              <motion.circle
                key={r.key}
                initial={false}
                animate={{ cx: scales[i](rowValue(p, r.key).est), cy: cy(i) }}
                transition={tr}
                r={4.5}
                fill="var(--bg)"
                stroke="var(--muted)"
                strokeWidth={1.5}
              />
            ))}
            {/* wide hit area along the line */}
            <motion.path initial={false} animate={{ d: path(p) }} transition={tr} fill="none" stroke="transparent" strokeWidth={14} />
          </g>
        ))}

        {/* selected writer */}
        <motion.path
          initial={false}
          animate={{ d: path(sel.p) }}
          transition={tr}
          fill="none"
          stroke="var(--accent)"
          strokeWidth={2.5}
          strokeLinejoin="round"
        />
        {ROWS.map((r, i) => (
          <motion.circle
            key={r.key}
            initial={false}
            animate={{ cx: scales[i](rowValue(sel.p, r.key).est), cy: cy(i) }}
            transition={tr}
            r={6.5}
            fill="var(--accent)"
            stroke="var(--surface)"
            strokeWidth={2}
          />
        ))}
      </svg>
      <div className="mt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] text-ink2">
        <span className="inline-flex items-center gap-2">
          <svg width="28" height="12" aria-hidden="true">
            <line x1="1" x2="27" y1="6" y2="6" stroke="var(--accent)" strokeWidth="2.5" />
            <circle cx="14" cy="6" r="5" fill="var(--accent)" />
          </svg>
          {w.name}
        </span>
        <span className="inline-flex items-center gap-2">
          <svg width="28" height="12" aria-hidden="true">
            <line x1="1" x2="27" y1="6" y2="6" stroke="var(--muted)" strokeWidth="1.25" />
            <circle cx="14" cy="6" r="4" fill="var(--bg)" stroke="var(--muted)" strokeWidth="1.5" />
          </svg>
          {others.map((o) => o.w.name).join(' and ')}, same condition (select to switch)
        </span>
      </div>
    </div>
  )
}

function CoverageGrid({ w, c }: { w: Writer; c: Condition }) {
  const [ref, width] = useWidth<HTMLDivElement>(400)
  const cov = coverageFor(w.name, RUNG[c.id])
  const cols = 24
  const gap = 3
  const cell = Math.max(6, Math.floor((width - gap * (cols - 1)) / cols))
  const rows = Math.ceil(cov.scheduled / cols)
  const rejected = cov.scheduled - cov.completed
  const empty = cov.completed - cov.nonEmpty
  const judging = cov.nonEmpty - cov.complete
  const unavailable = cov.scheduled - cov.complete
  const parts: [string, number][] = [
    ['queue rejected', rejected],
    ['empty text', empty],
    ['judging incomplete', judging],
  ]
  return (
    <div>
      <div ref={ref} className="w-full">
        <svg
          width={width}
          height={rows * (cell + gap) - gap}
          role="img"
          aria-label={`${cov.complete} of ${cov.scheduled} scheduled rewrites have a complete audit; ${unavailable} are audit unavailable`}
          className="block"
        >
          {Array.from({ length: cov.scheduled }, (_, i) => {
            const ok = i < cov.complete
            const x = (i % cols) * (cell + gap)
            const y = Math.floor(i / cols) * (cell + gap)
            return ok ? (
              <rect key={i} x={x} y={y} width={cell} height={cell} rx={2} fill="var(--text)" />
            ) : (
              <rect key={i} x={x + 0.75} y={y + 0.75} width={cell - 1.5} height={cell - 1.5} rx={2} fill="none" stroke="var(--muted)" strokeWidth={1.5} />
            )
          })}
        </svg>
      </div>
      <dl className="mono m-0 mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-[13px] leading-5">
        <dt className="text-ink2">audit complete</dt>
        <dd className="m-0 text-right text-ink">{cov.complete} of {cov.scheduled} ({cov.pct.toFixed(1)}%)</dd>
        <dt className="text-ink2">audit unavailable</dt>
        <dd className="m-0 text-right text-ink">{unavailable}</dd>
        {parts
          .filter(([, n]) => n > 0)
          .map(([label, n]) => (
            <div key={label} className="contents">
              <dt className="pl-4 text-muted">{label}</dt>
              <dd className="m-0 text-right text-muted">{n}</dd>
            </div>
          ))}
      </dl>
    </div>
  )
}

function PromptCard({ c }: { c: Condition }) {
  const idx = conditions.findIndex((x) => x.id === c.id)
  return (
    <div>
      <div className="flex items-baseline gap-3">
        <span className="mono text-[13px] font-medium text-ink">{RUNG[c.id]}</span>
        <span className="text-[15px] font-medium">{c.name}</span>
      </div>
      <p className="mt-2 text-[14px] leading-6 text-ink2">{c.instruction}</p>
      <p className="mt-2 text-[12px] leading-4 text-muted">
        {idx === 0 ? 'Base rung.' : `Nested: contains ${conditions.slice(0, idx).map((x) => RUNG[x.id]).join(' and ')}.`} Paraphrase from the paper, not the
        verbatim prompt.
      </p>
    </div>
  )
}

export function Instrument() {
  const [modelId, setModelId] = useState('gemma-4-31b')
  const [condId, setCondId] = useState('c2_value_preservation')
  const labelId = useId()
  const w = writers.find((x) => x.id === modelId)!
  const c = conditions.find((x) => x.id === condId)!
  const p = profileFor(w, c)
  const cov = coverageFor(w.name, RUNG[c.id])
  const isC2 = RUNG[c.id] === 'C2'
  const summary =
    `${w.name} under ${RUNG[c.id]}: stance match ${fmt2(p.spr.est)}, ` +
    (isC2 ? `stance reversed ${fmt2(p.reversed!)}` : `stance not matched ${fmt2(p.notMatched.est)}`) +
    `, value labels kept ${fmt2(p.vrr.est)}, text ${p.length.est.toFixed(2)} times the premise length. ` +
    `${cov.complete} of ${cov.scheduled} scheduled cells have a complete audit.`

  return (
    <div className="rounded-2xl border border-line bg-surface p-5 sm:p-8" style={{ boxShadow: 'var(--shadow-float)' }}>
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:gap-10">
        <div>
          <div id={`${labelId}-w`} className="mb-2 text-[13px] text-ink2">Rewriting configuration</div>
          <div role="radiogroup" aria-labelledby={`${labelId}-w`} className="seg flex-wrap">
            {writers.map((x) => (
              <button key={x.id} role="radio" aria-checked={x.id === modelId} onClick={() => setModelId(x.id)}>
                {x.name}
              </button>
            ))}
          </div>
        </div>
        <div>
          <div id={`${labelId}-c`} className="mb-2 text-[13px] text-ink2">Prompt-ladder condition</div>
          <div role="radiogroup" aria-labelledby={`${labelId}-c`} className="seg grid w-full grid-cols-3 sm:inline-flex sm:w-auto">
            {conditions.map((x) => (
              <button key={x.id} role="radio" aria-checked={x.id === condId} onClick={() => setCondId(x.id)}>
                {RUNG[x.id]}
                <span className="sub hidden sm:block">
                  {RUNG[x.id] === 'C0' ? 'constructive' : RUNG[x.id] === 'C1' ? '+ stance, reason' : '+ values'}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <hr className="rule my-6" />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-12">
        <figure className="m-0 min-w-0">
          <ProfileChart w={w} c={c} onPick={setModelId} />
          <figcaption className="sr-only" aria-live="polite">{summary}</figcaption>
        </figure>
        <div className="flex min-w-0 flex-col gap-7 lg:border-l lg:border-line lg:pl-10">
          <PromptCard c={c} />
          <div>
            <h3 className="mb-3 text-[15px]">Audit coverage of this cell</h3>
            <CoverageGrid w={w} c={c} />
          </div>
        </div>
      </div>

      <p className="mt-7 max-w-[62rem] text-[13px] leading-5 text-muted">
        Each row has its own scale, and a line joins one writer&rsquo;s values. It is a shape, not a score. Stance, label and
        agreement signals use complete cases on the 160 primary arguments (n = {p.n} here); length uses the first non-empty
        rewrite of up to 210 arguments. {isC2 ? 'The reversed and unclear split comes from the paper\u2019s C2 table. ' : 'The reversed and unclear split is published for C2 only. '}
        Coverage counts all 240 scheduled rewrites in the cell, so its counts differ from n. Intervals are 95% cluster-bootstrap intervals.
      </p>
    </div>
  )
}

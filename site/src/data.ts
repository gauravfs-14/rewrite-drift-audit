// Data layer. Everything here is read from the repository's top-level data/
// folder at build time. Nothing is typed in by hand.
import metricsRaw from '../../data/exploratory-metrics-source-data.csv?raw'
import surfaceRaw from '../../data/surface-change-source-data.csv?raw'
import calibrationRaw from '../../data/calibration-source-data.csv?raw'
import workflowRaw from '../../data/workflow-source-data.csv?raw'
import contrastRaw from '../../data/exploratory-contrast-source-data.csv?raw'
import coverageRaw from '../../data/coverage_table.csv?raw'
import c2Raw from '../../data/c2_profile_table.csv?raw'
import ladderJson from '../../data/prompt_ladder.json'

type Row = Record<string, string>

function parseCsv(text: string): Row[] {
  const [head, ...lines] = text.trim().split(/\r?\n/)
  const keys = head.split(',')
  return lines.map((line) => {
    const cells = line.split(',')
    return Object.fromEntries(keys.map((k, i) => [k, cells[i]]))
  })
}

export interface Estimate {
  est: number
  lo: number
  hi: number
  n: number
}

export interface Writer {
  id: string
  name: string
  short: string
}

export interface Condition {
  id: string
  label: string
  name: string
  nested_in: string | null
  wording: string
  instruction: string
  adds: string[]
}

export const writers: Writer[] = ladderJson.writers.map((w) => ({ ...w, short: w.name.split(' ')[0] }))
export const conditions: Condition[] = ladderJson.conditions as Condition[]
export const ladderMeta = ladderJson

const metricRows = parseCsv(metricsRaw)
const surfaceRows = parseCsv(surfaceRaw)

export function metric(model: string, cond: string, name: string): Estimate {
  const r = metricRows.find((x) => x.model === model && x.condition === cond && x.metric === name)
  if (!r) throw new Error(`missing metric ${model} ${cond} ${name}`)
  return { est: +r.estimate, lo: +r.ci_low, hi: +r.ci_high, n: +r.n }
}

export interface Surface {
  n: number
  length: Estimate
  edit: Estimate
}

export function surface(model: string, cond: string): Surface {
  const r = surfaceRows.find((x) => x.model === model && x.condition === cond)
  if (!r) throw new Error(`missing surface ${model} ${cond}`)
  return {
    n: +r.n,
    length: { est: +r.length_ratio, lo: +r.length_ci_low, hi: +r.length_ci_high, n: +r.n },
    edit: { est: +r.edit_similarity, lo: +r.edit_ci_low, hi: +r.edit_ci_high, n: +r.n },
  }
}

// Table: execution and audit coverage per cell (paper Table 1), transcribed.
export interface Coverage {
  writer: string
  rung: string
  scheduled: number
  completed: number
  nonEmpty: number
  complete: number
  pct: number
}
export const coverage: Coverage[] = parseCsv(coverageRaw).map((r) => ({
  writer: r.writer,
  rung: r.rung,
  scheduled: +r.scheduled,
  completed: +r.completed,
  nonEmpty: +r.non_empty,
  complete: +r.complete_audit,
  pct: +r.complete_audit_pct,
}))

export function coverageFor(writer: string, rung: string): Coverage {
  const r = coverage.find((c) => c.writer === writer && c.rung === rung)
  if (!r) throw new Error(`missing coverage ${writer} ${rung}`)
  return r
}

// Table: C2 profiles on primary arguments, complete cases (paper Table 2), transcribed.
export interface C2Profile {
  writer: string
  n: number
  spr: number
  reversed: number
  unclear: number
  rpr: number
  vrr: number
  jeval: number
  length: number
  edit: number
}
export const c2Profiles: C2Profile[] = parseCsv(c2Raw).map((r) => ({
  writer: r.writer,
  n: +r.n,
  spr: +r.SPR,
  reversed: +r.reversed,
  unclear: +r.unclear,
  rpr: +r.RPR,
  vrr: +r.VRR,
  jeval: +r.J_eval,
  length: +r.length_ratio,
  edit: +r.edit_similarity,
}))
export const c2For = (writer: string) => c2Profiles.find((p) => p.writer === writer)!

export interface Calibration {
  model: string
  microF1: number
  macroF1: number
  stance: number
  nValid: number
}
const calRows = parseCsv(calibrationRaw)
export const calibration: Calibration[] = [...new Set(calRows.map((r) => r.model))].map((model) => {
  const get = (m: string) => calRows.find((r) => r.model === model && r.metric === m)!
  return {
    model,
    microF1: +get('value micro F1').estimate,
    macroF1: +get('value macro F1').estimate,
    stance: +get('directional stance accuracy').estimate,
    nValid: +get('value micro F1').n_valid,
  }
})

export const workflow = parseCsv(workflowRaw).map((r) => ({ stage: r.stage, status: r.status, count: +r.count }))
export const wf = (status: string) => workflow.find((w) => w.status === status)!.count

export const contrasts = parseCsv(contrastRaw).map((r) => ({
  source: r.source,
  model: r.model,
  n: +r.n,
  metric: r.metric,
  est: +r.estimate,
  lo: +r.ci_low,
  hi: +r.ci_high,
}))

export const fmt2 = (x: number) => x.toFixed(2)
export const pct0 = (x: number) => `${Math.round(x * 100)}%`
export const fmtInt = (x: number) => x.toLocaleString('en-US')

// Numbers and wording that exist only in the paper text, not in the CSV files in
// data/. When the paper changes, edit this one file. Everything else on the page
// is computed from data/ or comes from the paper's tables transcribed there.

export const repo = {
  owner: 'gauravfs-14',
  name: 'rewrite-drift-audit',
  url: 'https://github.com/gauravfs-14/rewrite-drift-audit',
  blob: 'https://github.com/gauravfs-14/rewrite-drift-audit/blob/main/',
}

export const paperTitle =
  'Helpful, but Still My Words? Auditing Stance, Reason, and Value Drift in LLM Rewriting'

// Paper, Abstract and Section 3.3 (Leave-generator-out judging).
export const scheduledJudgments = 4950
// Paper, Section 3.1 (Sources and sample roles).
export const sample = {
  primary: 160,
  crossSource: 50,
  repeated: 15,
  calibrationSampled: 120,
  calibrationJudged: 104,
  premiseWordsMean: 17.9,
}
// Paper, Section 4.2 (Evaluator calibration).
export const calibrationRun = { requestedCalls: 312, validRows: 281 }
// Abstract: evaluator value-label micro F1 range, as the abstract states it.
export const microF1Range = '0.29-0.43'
// Paper, Section 3.5: preregistered calibration gate that no evaluator met.
export const calibrationGate =
  'value micro F1 of at least 0.70, macro F1 of at least 0.50, stance accuracy and directional macro F1 of at least 0.90'
// Paper, Section 3.5: bootstrap used for every interval.
export const bootstrap = '95% percentile intervals from 10,000 bootstrap resamples clustered by source argument'
// Paper, Section 3.5: why recovery matters.
export const recoveryExample = { writer: 'Qwen 3.8 27B', rung: 'C2', firstPass: 0.55, recovered: 0.71, n: 44 }

export const limitations: string[] = [
  'This is an offline audit, not a user study. It does not measure whether writers notice flagged changes or whether review mechanisms help, so the design implications are hypotheses.',
  'ValueEval arguments are short and topic-constrained, and the 20-label projection is narrower than the 54-value scheme. It cannot reveal any author\'s private intent.',
  'Calibration covers source texts only, while outcomes are judged on longer, more polished rewrites. Reason and constructiveness judgments were not validated against humans.',
  'Complete-case availability differs by writer and rung, so semantic estimates come from an unbalanced sample, and missingness may be informative. The two judges are not independent.',
  'No evaluator met the preregistered calibration gate, so every result is exploratory. Intervals are descriptive, and the C2-C0 contrasts are paired descriptive differences, not causal effects.',
  'The ladder is one wording of preservation. Other phrasings may behave differently.',
]

export const dataScope =
  'This repository holds the aggregate numbers behind the paper\'s figures and tables. The source arguments, the rewrites and the judge responses are not included, and nothing here can be used to reconstruct them.'

export const bibtex = `@misc{rewritedrift2026,
  title  = {Helpful, but Still My Words? Auditing Stance, Reason, and Value Drift in LLM Rewriting},
  author = {Anonymous},
  year   = {2026},
  note   = {Manuscript under review}
}`

export const rebuildCmd =
  'uv run --with matplotlib --with pandas --with numpy --with scipy python scripts/make_figures.py'

// One-line description for each file in the repo, shown in the Data section.
export const fileNotes: Record<string, string> = {
  'paper/paper.pdf': 'The anonymous manuscript',
  'data/prompt_ladder.json': 'The three prompt conditions as the paper describes them (paraphrase, not verbatim prompts)',
  'data/exploratory-metrics-source-data.csv': 'Stance, reason, label and agreement signals per writer and condition, with intervals',
  'data/surface-change-source-data.csv': 'Premise-length ratio and edit similarity per writer and condition',
  'data/exploratory-contrast-source-data.csv': 'Paired C2 minus C0 differences, per source set and writer',
  'data/calibration-source-data.csv': 'Evaluator agreement with human ValueEval labels',
  'data/workflow-source-data.csv': 'Counts for the collection and judging pipeline',
  'data/coverage_table.csv': 'Execution and audit coverage per cell (paper table, transcribed)',
  'data/c2_profile_table.csv': 'C2 profiles on primary arguments (paper table, transcribed)',
  'figures/fig_method.pdf': 'Audit method overview (also SVG and PNG)',
  'figures/fig_profiles.pdf': 'Audit profiles across writers and rungs (also SVG and PNG)',
  'figures/fig_calibration.pdf': 'Evaluator calibration (also SVG and PNG)',
  'scripts/make_figures.py': 'Rebuilds the two data figures from data/',
}

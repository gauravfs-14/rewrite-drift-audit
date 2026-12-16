# Rewrite drift audit

Companion repository and website for the paper "Helpful, but Still My Words? Auditing Stance, Reason, and Value Drift in LLM Rewriting".

Website: https://gauravfs-14.github.io/rewrite-drift-audit/

## What the paper asks

When a large language model is asked to make a user's argument "more constructive", it can also change what the argument claims: the position may flip, a reason may be swapped, or a new value frame may appear. The paper audits this with a nested prompt ladder (C0 constructive only, C1 adds stance and reason constraints, C2 adds value constraints). Three open-weight configurations (Qwen 3.8 27B, Gemma 4 31B, GPT-OSS 120B) rewrite human-annotated ValueEval arguments, and each rewrite is scored by the two configurations that did not write it. The audit covers 2,160 scheduled rewrites and 4,950 scheduled judgments.

## Headline result

The configurations show distinct failure profiles rather than a single fidelity ranking. Under the strongest preservation prompt (C2), Gemma 4 31B matches source stance in 91% of complete cases yet retains about a quarter of benchmark value labels (0.26). GPT-OSS 120B retains more labels (0.43) but reverses stance in 36% of cases and writes 4.56 times the premise length. Evaluator calibration shows near-perfect stance accuracy for two evaluators but value-label micro F1 of only 0.29-0.43, so the judgments are review signals to show with their uncertainty. A rewrite that could not be audited is "audit unavailable", not a pass.

## What is in this repository

This repository contains the **aggregate data behind the figures and tables**. It does not contain the source arguments, the rewrites or the judge responses, and nothing here can be used to reconstruct them.

| Path | Contents |
| --- | --- |
| `paper/paper.pdf` | The anonymous manuscript |
| `data/` | Aggregate CSV and JSON files, described below |
| `figures/` | `fig_method`, `fig_profiles`, `fig_calibration` as PDF, SVG and PNG |
| `scripts/make_figures.py` | Rebuilds `fig_profiles` and `fig_calibration` from `data/` |
| `scripts/sync_from_paper.sh` | Pulls the latest paper, data and figures from the paper's source folder |
| `site/` | Source of the website (Vite, React, TypeScript, Tailwind CSS) |
| `UPDATING.md` | How to refresh the companion after the paper changes |

## Data dictionary

Writer ids are `qwen-3.8-27b`, `gemma-4-31b`, `gpt-oss-120b`. Condition ids are `c0_constructive`, `c1_stance_reason`, `c2_value_preservation`. Intervals are 95% percentile intervals from 10,000 bootstrap resamples clustered by source argument. Everything is exploratory: no evaluator met the paper's preregistered calibration gate.

### `data/exploratory-metrics-source-data.csv`

Evaluator-derived signals on the 160 primary IBM-ArgQ arguments, complete cases only. One row per writer, condition and metric.

| Column | Meaning |
| --- | --- |
| `model` | Writer id |
| `condition` | Prompt-ladder condition id |
| `n` | Number of complete cases behind the row |
| `metric` | `stance_preserved` (SPR, evaluator-agreed stance equals source stance), `reason_preserved` (RPR, both evaluators say the reason survived), `reason_judge_agreement` (name as exported; the manuscript text does not define it separately, by its name the two evaluators' agreement on the reason judgment), `value_retention` (VRR, share of source labels found), `value_addition` (VAR, added labels over labels that could have been added), `value_jaccard` (benchmark Jaccard J), `value_judge_jaccard` (inter-evaluator Jaccard), `constructiveness_gain` (evaluator-averaged rating of the rewrite minus the source) |
| `estimate` | Cluster-bootstrap mean |
| `ci_low`, `ci_high` | 95% percentile interval |

### `data/surface-change-source-data.csv`

Label-free text measures on the first non-empty rewrite per argument, over all 210 primary and cross-source items.

| Column | Meaning |
| --- | --- |
| `model`, `condition`, `n` | Writer id, condition id, number of arguments |
| `length_ratio`, `length_ci_low`, `length_ci_high` | Rewrite words over premise words (conclusion excluded), with interval |
| `edit_similarity`, `edit_ci_low`, `edit_ci_high` | Character-level sequence matching ratio between premise and rewrite (1 is identical), with interval |

### `data/exploratory-contrast-source-data.csv`

Paired C2 minus C0 differences on arguments with complete records under both rungs. Descriptive, not causal.

| Column | Meaning |
| --- | --- |
| `source` | Argument source: IBM-ArgQ-Rank-30kArgs, Conference for the Future of Europe, or Group Discussion Ideas |
| `model` | Writer id |
| `n` | Paired sample size |
| `metric` | `constructiveness_gain`, `reason_preserved` or `value_retention` |
| `estimate`, `ci_low`, `ci_high` | Paired difference (C2 minus C0) with 95% interval |

### `data/calibration-source-data.csv`

Evaluators scored against human ValueEval labels on source arguments, without rewriting.

| Column | Meaning |
| --- | --- |
| `model` | Evaluator configuration |
| `metric` | `value micro F1`, `value macro F1` (over the 20 labels) or `directional stance accuracy` |
| `estimate` | Point estimate |
| `n_valid` | Valid parsed rows out of 104 requested per evaluator |

### `data/workflow-source-data.csv`

Counts for the collection and judging pipeline.

| Column | Meaning |
| --- | --- |
| `stage` | `rewrite` or `judging` |
| `status` | Count label, for example `scheduled`, `completed`, `non-empty visible text`, `records`, `valid first pass`, `deterministic recoveries`, `unrecoverable` |
| `count` | The count |

### Tables transcribed from the paper

These two tables are not in the CSV exports, so they were typed from the manuscript and checked against it value by value.

- `data/coverage_table.csv` (Table 1): per writer and rung, `scheduled`, `completed`, `non_empty`, `complete_audit` and `complete_audit_pct`. Audit unavailable means `scheduled` minus `complete_audit`.
- `data/c2_profile_table.csv` (Table 2): C2 profiles on primary arguments, complete cases. Columns `n`, `SPR`, `reversed`, `unclear` (these three sum to 1), `RPR`, `VRR`, `J_eval`, `length_ratio`, `edit_similarity`. Stance reversal is published only for C2.

The length ratio in Table 2 uses complete cases, so it differs slightly from `surface-change-source-data.csv`, which uses all first non-empty rewrites.

### `data/prompt_ladder.json`

The three conditions with their nesting and constraints, transcribed from the manuscript. The paper describes the prompts in prose and does not print them verbatim, so every `instruction` is marked `"wording": "paraphrase"`. The exact prompt strings are not in this repository.

## Rebuild the figures

Run from the repository root:

```bash
uv run --with matplotlib --with pandas --with numpy --with scipy python scripts/make_figures.py
```

This reads `data/` and writes PDF, SVG and 200 dpi PNG files into `figures/`. `fig_method` is a TikZ figure; its PDF is copied from the paper's source and exported to SVG and PNG by `scripts/sync_from_paper.sh`.

## Run the website locally

```bash
cd site
pnpm install
pnpm dev
```

The site reads `data/` directly, so charts and tables follow the CSV files. Numbers that exist only in the paper text are in `site/src/content.ts`. See `UPDATING.md` for the refresh workflow.

## Cite

```bibtex
@misc{rewritedrift2026,
  title  = {Helpful, but Still My Words? Auditing Stance, Reason, and Value Drift in LLM Rewriting},
  author = {Anonymous},
  year   = {2026},
  note   = {Manuscript under review}
}
```

## License

Code (`scripts/`, `site/`) is MIT, see `LICENSE`. Data, figures and the paper PDF are CC BY 4.0, see `LICENSE-DATA`.

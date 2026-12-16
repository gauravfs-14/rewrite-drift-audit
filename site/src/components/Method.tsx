import { conditions, wf, fmtInt, writers, coverage } from '../data'
import { sample, scheduledJudgments } from '../content'

const base = import.meta.env.BASE_URL
const RUNG = ['C0', 'C1', 'C2']

const steps: [string, string][] = [
  [
    'Rewrite under a ladder',
    `Three open-weight configurations (${writers.map((w) => w.name).join(', ')}) rewrite ${sample.primary + sample.crossSource} human-annotated arguments under three nested prompts. Each cell has 240 scheduled rewrites, ${fmtInt(wf('scheduled'))} in total.`,
  ],
  [
    'Judge without self-judging',
    `Each rewrite is scored by the two configurations that did not write it, at temperature 0. With the source judgments, ${fmtInt(scheduledJudgments)} judgments were scheduled.`,
  ],
  [
    'Score separate signals',
    'Stance match, consensus reason retention, value-label retention and addition, and evaluator agreement stay apart, next to two label-free measures of text change.',
  ],
  [
    'Keep every failure',
    `Requests, responses, parse states and recoveries go to an append-only ledger. A deterministic re-parse recovered ${fmtInt(wf('deterministic recoveries'))} judgments without new calls.`,
  ],
]

export function Method() {
  const completeTotal = coverage.reduce((a, c) => a + c.complete, 0)
  return (
    <section id="method" className="border-t border-line bg-surface">
      <div className="wrap py-16 md:py-24">
        <h2 className="max-w-[40rem] text-[clamp(1.75rem,3vw,2.25rem)] leading-[1.15] tracking-[-0.02em]">
          An audit, not a leaderboard
        </h2>
        <p className="mt-4 max-w-[40rem] text-[16px] leading-7 text-ink2">
          Instead of ranking models, the study climbs a prompt ladder and measures what each rung changes, one signal at a
          time. {fmtInt(completeTotal)} complete semantic records came out of it.
        </p>

        <figure className="m-0 mt-10">
          <div className="plate overflow-x-auto p-4 sm:p-6">
            <img
              src={`${base}figures/fig_method.svg`}
              alt="Pipeline diagram. Sources: ValueEval arguments, 160 primary, 50 cross-source, 15 repeated-generation, and 120 calibration arguments of which 104 were judged. Prompt ladder: C0 constructive, C1 adds stance and reasons, C2 adds values and priorities. Writers: Qwen 3.8 27B, Gemma 4 31B, GPT-OSS 120B, 2,160 rewrites. Leave-generator-out judging: each rewrite is judged by the two other configurations, 4,950 judgments. Audit outputs: a drift profile per cell and an append-only ledger."
              className="min-w-[860px]"
              width={1440}
              height={300}
            />
          </div>
          <figcaption className="mt-3 max-w-[48rem] text-[13px] leading-5 text-muted">
            Paper figure: sources, prompt ladder, writers, leave-generator-out judging and audit outputs. The diagonal of the judge
            matrix is excluded, so no configuration judges its own rewrites.
          </figcaption>
        </figure>

        <div className="mt-14 grid gap-12 lg:grid-cols-[5fr_7fr] lg:gap-16">
          <div>
            <h3 className="text-[20px] leading-7">The prompt ladder</h3>
            <div className="mt-5">
              {conditions.map((c, i) => (
                <div
                  key={c.id}
                  className="mb-3 rounded-xl border border-line bg-bg p-4"
                  style={{ marginLeft: `${i * 20}px` }}
                >
                  <div className="flex items-baseline gap-3">
                    <span className="mono text-[13px] font-medium">{RUNG[i]}</span>
                    <span className="text-[15px] font-medium">{c.name}</span>
                  </div>
                  <p className="mt-1.5 text-[14px] leading-6 text-ink2">{c.instruction}</p>
                </div>
              ))}
            </div>
            <p className="mt-3 text-[13px] leading-5 text-muted">
              Paraphrased from the paper&rsquo;s description. The verbatim prompts are not published.
            </p>
          </div>
          <ol className="m-0 list-none space-y-7 p-0 lg:pt-12">
            {steps.map(([title, text]) => (
              <li key={title} className="grid gap-1 sm:grid-cols-[13rem_1fr] sm:gap-6">
                <h3 className="text-[16px] leading-6">{title}</h3>
                <p className="text-[15px] leading-7 text-ink2">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}

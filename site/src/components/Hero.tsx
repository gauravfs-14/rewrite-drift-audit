import { motion, useReducedMotion } from 'motion/react'
import { FilePdf, GithubLogo } from '@phosphor-icons/react'
import { paperTitle, repo } from '../content'
import { c2For, pct0 } from '../data'
import { ProofSheet } from './ProofSheet'

const base = import.meta.env.BASE_URL

export function Hero() {
  const reduce = useReducedMotion()
  const gemma = c2For('Gemma 4 31B')
  const rise = reduce ? {} : { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 } }
  return (
    <section id="top" className="wrap pb-16 pt-10 md:pb-24 md:pt-16">
      <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <motion.div {...rise} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}>
          <p className="max-w-[34rem] text-[13px] leading-5 text-muted">{paperTitle}</p>
          <h1 className="mt-5 text-[clamp(2.5rem,5.4vw,3.5rem)] leading-[1.05] tracking-[-0.03em]">
            Does the rewrite still say what you said?
          </h1>
          <p className="mt-6 max-w-[34rem] text-[19px] leading-[1.55] text-ink2">
            Under the strongest prompt, one writer matches stance in {pct0(gemma.spr)} of complete cases yet keeps about a
            quarter of value labels.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={`${base}paper.pdf`} className="btn btn-primary">
              <FilePdf size={18} weight="regular" />
              Read the paper
            </a>
            <a href={repo.url} className="btn btn-secondary">
              <GithubLogo size={18} weight="regular" />
              Code and data
            </a>
          </div>
        </motion.div>
        <motion.div {...rise} transition={{ duration: 0.4, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}>
          <ProofSheet />
        </motion.div>
      </div>
    </section>
  )
}

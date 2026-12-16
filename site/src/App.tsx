import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { Instrument } from './components/Instrument'
import { Findings } from './components/Findings'
import { Method } from './components/Method'
import { DataCode } from './components/DataCode'
import { Cite, Limits } from './components/Closing'

export default function App() {
  return (
    <>
      <a href="#profiles" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-surface focus:px-3 focus:py-2">
        Skip to the failure profiles
      </a>
      <Header />
      <main>
        <Hero />
        <section id="profiles" className="wrap">
          <h2 className="max-w-[44rem] text-[clamp(1.75rem,3vw,2.25rem)] leading-[1.15] tracking-[-0.02em]">
            Three writers, three different ways to drift
          </h2>
          <p className="mt-4 max-w-[44rem] text-[16px] leading-7 text-ink2">
            Pick a rewriting configuration and a rung of the prompt ladder. Look at the shape of the line across four separate
            signals, and at how many cells could not be audited at all. The paper finds distinct failure profiles rather than a
            single fidelity ranking, so nothing here is sorted or scored.
          </p>
          <div className="mt-8">
            <Instrument />
          </div>
        </section>
        <Findings />
        <Method />
        <DataCode />
        <Limits />
        <Cite />
      </main>
    </>
  )
}

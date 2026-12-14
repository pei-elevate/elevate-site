import type { CSSProperties } from 'react'
import { FeatureFloors } from '../components/FeatureFloors'
import { SantaSleigh, Snowfall } from '../components/Christmas'
import { Section } from '../components/Section'
import { Skyline } from '../components/Skyline'
import { features, hero } from '../data/site'
import { isChristmasSeason } from '../lib/season'

export function Home() {
  const christmas = isChristmasSeason()
  return (
    <>
      {/* Hero: one screen. Headline up top, the Aveiro skyline along the bottom edge. */}
      <section className="relative flex min-h-[calc(100svh-5rem)] flex-col overflow-hidden border-b border-slate-200 bg-sky-light dark:border-deep-line dark:bg-[radial-gradient(120%_80%_at_70%_100%,#134f60_0%,#092e40_55%,#061f2b_100%)]">
        {christmas && <Snowfall />}
        {christmas && <SantaSleigh />}
        <div className="relative mx-auto w-full max-w-6xl px-4 pb-12 pt-14 sm:px-6 sm:pt-20 lg:pt-10 lg:pb-4">
          <h1 className="hero-rise font-display text-[44px] leading-[1.02] font-bold tracking-[-0.03em] text-petrol sm:text-6xl lg:text-[64px] xl:text-[76px] dark:text-offwhite">
            <span className="block sm:whitespace-nowrap">
              {hero.line1.text} <span className="hero-strike text-petrol/60 dark:text-offwhite/50">{hero.line1.struck}</span>
            </span>
            <span className="block sm:whitespace-nowrap">
              {hero.line2.text} <span className="hero-mark">{hero.line2.highlight}</span>
            </span>
          </h1>
          <p
            className="hero-rise mt-6 max-w-xl text-xl leading-relaxed text-slate-700 dark:text-slate-300"
            style={{ '--hero-delay': '120ms' } as CSSProperties}
          >
            {hero.subtitle}
          </p>
        </div>

        {/* Open sky between the headline and the rooftops (Santa's route dips into it in season). */}
        <div className="min-h-28 flex-1 sm:min-h-0" />

        <Skyline snow={christmas} className="relative h-[42svh] min-h-56 sm:h-64 sm:min-h-0 lg:h-[clamp(240px,36svh,360px)]" />
      </section>

      {/* Features */}
      <Section id="features" eyebrow="What it does" title="Features">
        <FeatureFloors features={features} />
      </Section>
    </>
  )
}

'use client'

import React, { useRef, useState } from 'react'
import { motion, useScroll, useTransform, useMotionValueEvent, MotionValue } from 'motion/react'
import { useLenis } from 'lenis/react'
import { StoryActMeta } from './story-data'
import { ActVisual } from './ActVisual'
import { AtmosphericClouds } from './AtmosphericClouds'
import { Quote, ChevronDown, Sparkles } from 'lucide-react'

interface ScrollyStageProps {
  acts: (StoryActMeta & { backgroundMediaUrl?: string })[]
}

export function ScrollyStage({ acts }: ScrollyStageProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [activeActIndex, setActiveActIndex] = useState(0)
  const [unlockedActs, setUnlockedActs] = useState<Set<number>>(() => new Set([0]))
  const lenis = useLenis()

  const unlockAct = (index: number) => {
    setUnlockedActs((prev) => {
      if (prev.has(index)) return prev
      const next = new Set(prev)
      next.add(index)
      return next
    })
  }

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  })

  // Track active act index and progressively unlock Acts 1-4 only as the user scrolls toward them
  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    const totalActs = acts.length
    const computedIndex = Math.min(
      Math.max(0, Math.round(latest * (totalActs - 1))),
      totalActs - 1
    )
    if (computedIndex !== activeActIndex) {
      setActiveActIndex(computedIndex)
    }
    if (latest > 0.01) unlockAct(1)
    if (latest > 0.22) unlockAct(2)
    if (latest > 0.45) unlockAct(3)
    if (latest > 0.68) unlockAct(4)
  })

  // Programmatic smooth scroll to a specific act anchor
  const scrollToAct = (index: number) => {
    unlockAct(index)
    if (index + 1 < acts.length) unlockAct(index + 1)
    if (!containerRef.current) return
    const containerTop = containerRef.current.getBoundingClientRect().top + window.scrollY
    const totalHeight = containerRef.current.offsetHeight - window.innerHeight
    const targetY = containerTop + (index / (acts.length - 1)) * totalHeight

    if (lenis) {
      lenis.scrollTo(targetY, { duration: 1.4 })
    } else {
      window.scrollTo({ top: targetY, behavior: 'smooth' })
    }
  }

  return (
    <div
      ref={containerRef}
      className="relative block h-[450vh] md:h-[500vh] w-full bg-[#16221A] text-[#FBF6EE]"
      id="cinematic-narrative"
    >
      {/* Pinned Sticky Stage Viewport with pt-16 for site header clearance */}
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden flex flex-col justify-between pt-16">
        {/* Layer 1: Background Visual Crossfade & Atmosphere */}
        <div className="absolute inset-0 z-0">
          {acts.map((act, index) => (
            <ActVisualFrame
              key={act.chapterKey}
              act={act}
              index={index}
              scrollYProgress={scrollYProgress}
              shouldLoad={unlockedActs.has(index)}
            />
          ))}
        </div>

        {/* Layer 2: Volumetric Shekinah Mist & Clouds - disabled to eliminate milky veil over video plates */}
        {/* <AtmosphericClouds intensity={0.45} /> */}

        {/* Layer 3: Top Navigation Bar / Scrubber Header */}
        <header className="relative z-30 flex flex-wrap items-center justify-center sm:justify-between gap-2 px-3 sm:px-8 pt-3 sm:pt-4 pb-1 sm:pb-2">
          <div className="hidden sm:flex items-center gap-3">
            <span className="flex h-2.5 w-2.5 rounded-full bg-[#E3A857] shadow-[0_0_12px_#E3A857] animate-pulse" />
            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#E2D9CC]/90">
              The 5-Act Narrative Blueprint
            </span>
          </div>

          {/* Act Switcher Scrubber Dots */}
          <nav
            aria-label="Narrative acts"
            className="flex items-center gap-1 sm:gap-2 rounded-full border border-white/10 bg-[#2F3E33]/75 backdrop-blur-md px-2 sm:px-4 py-1.5 sm:py-2 shadow-lg"
          >
            {acts.map((act, index) => {
              const isActive = activeActIndex === index
              const pillLabel = index === 0 ? 'JMBGM' : index === 4 ? 'All Nations' : act.headline
              return (
                <button
                  key={act.chapterKey}
                  onClick={() => scrollToAct(index)}
                  className={`group relative flex items-center gap-1.5 sm:gap-2 rounded-full px-2.5 sm:px-3 py-1 text-xs transition-all duration-300 ${
                    isActive
                      ? 'bg-[#C1683B] text-white font-bold shadow-md'
                      : 'text-[#E2D9CC]/75 hover:text-white hover:bg-white/10'
                  }`}
                  aria-label={`Jump to ${act.actRoman}: ${act.headline}`}
                >
                  <span className="font-mono text-[11px]">{act.actRoman}</span>
                  {isActive && (
                    <span className="max-w-[130px] truncate text-[11px] font-medium hidden lg:inline">
                      {pillLabel}
                    </span>
                  )}
                </button>
              )
            })}
          </nav>
        </header>

        {/* Layer 4: Main Kinetic Typography Content Stage */}
        <main className="relative z-30 flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-16 pointer-events-none">
          <div className="w-full max-w-4xl mx-auto relative flex items-center justify-center min-h-[280px] sm:min-h-[360px]">
            {acts.map((act, index) => (
              <ActTypographyFrame
                key={act.chapterKey}
                act={act}
                index={index}
                scrollYProgress={scrollYProgress}
              />
            ))}
          </div>
        </main>

        {/* Layer 5: Footer HUD & Scroll Cue */}
        <footer className="relative z-30 flex items-center justify-between px-4 sm:px-8 pb-4 sm:pb-6 pt-2 sm:pt-3 text-xs text-[#E2D9CC]/75">
          <div className="flex items-center gap-2">
            <Sparkles className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#E3A857] shrink-0" />
            <span className="sm:hidden font-mono text-[11px] text-[#E2D9CC]/80">
              {activeActIndex + 1} / {acts.length}
            </span>
            <span className="hidden sm:inline italic">
              &quot;{acts[activeActIndex]?.theologyTheme}&quot;
            </span>
          </div>

          {/* Scroll Down Cue */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <span className="uppercase tracking-widest text-[10px] sm:text-[11px] font-medium">
              {activeActIndex === acts.length - 1
                ? 'Scroll to Connect'
                : 'Scroll to Progress'}
            </span>
            <ChevronDown className="h-4 w-4 animate-bounce text-[#C1683B]" />
          </div>
        </footer>
      </div>
    </div>
  )
}

/** 
 * Background video frames calibrated around anchors [0.00, 0.25, 0.50, 0.75, 1.00].
 * Clean crossfades that stay 100% solid around the act's active center.
 */
function ActVisualFrame({
  act,
  index,
  scrollYProgress,
  shouldLoad,
}: {
  act: StoryActMeta & { backgroundMediaUrl?: string }
  index: number
  scrollYProgress: MotionValue<number>
  shouldLoad: boolean
}) {
  const ranges: Record<number, { inputs: number[]; outputs: number[] }> = {
    0: { inputs: [0.00, 0.10, 0.15, 1.00], outputs: [1, 1, 0, 0] },
    1: { inputs: [0.00, 0.10, 0.15, 0.35, 0.40, 1.00], outputs: [0, 0, 1, 1, 0, 0] },
    2: { inputs: [0.00, 0.35, 0.40, 0.60, 0.65, 1.00], outputs: [0, 0, 1, 1, 0, 0] },
    // Act 3 (Holy Fire on altar): Solid 0.65 to 0.80, fades out cleanly 0.80 to 0.85
    3: { inputs: [0.00, 0.60, 0.65, 0.80, 0.85, 1.00], outputs: [0, 0, 1, 1, 0, 0] },
    // Act 4 (Mission / Holy Fire on beach to Great Commission): Fades in 0.80 to 0.85, remaining solid through 1.00
    4: { inputs: [0.00, 0.80, 0.85, 1.00], outputs: [0, 0, 1, 1] },
  }

  const actRange = ranges[index] || { inputs: [0, 1], outputs: [0, 0] }
  const opacity = useTransform(scrollYProgress, actRange.inputs, actRange.outputs)
  const visibility = useTransform(opacity, (val) => (val > 0.01 ? 'visible' : 'hidden'))

  // Scroll scrub windows: maps scroll progression within each act's focus range from 0.0 to 1.0
  const scrubWindows: Record<number, { start: number; end: number }> = {
    0: { start: 0.00, end: 0.12 },
    1: { start: 0.14, end: 0.35 },
    2: { start: 0.39, end: 0.60 },
    3: { start: 0.64, end: 0.85 },
    4: { start: 0.83, end: 1.00 },
  }

  const windowRange = scrubWindows[index] || { start: 0, end: 1 }
  const progress = useTransform(
    scrollYProgress,
    [windowRange.start, windowRange.end],
    [0, 1],
    { clamp: true }
  )

  return (
    <motion.div
      style={{
        opacity,
        visibility,
      }}
      className="absolute inset-0 h-full w-full pointer-events-none will-change-[opacity]"
    >
      <ActVisual
        order={act.order}
        mediaUrl={act.backgroundMediaUrl}
        alt={act.headline}
        progress={progress}
        shouldLoad={shouldLoad}
      />
    </motion.div>
  )
}

/** 
 * Kinetic typography cards with strict non-overlapping intervals around anchors:
 * Act 0: 0.00 | Act 1: 0.25 | Act 2: 0.50 | Act 3: 0.75 | Act 4: 1.00
 * Each act exits completely with a clear transition gap before the next act begins entering.
 * Zero text overlapping guaranteed.
 */
function ActTypographyFrame({
  act,
  index,
  scrollYProgress,
}: {
  act: StoryActMeta
  index: number
  scrollYProgress: MotionValue<number>
}) {
  const ranges: Record<
    number,
    { inputs: number[]; opacityOutputs: number[]; yOutputs: number[] }
  > = {
    // Act 0: Active from 0.00 to 0.08, exits 0.08-0.11, completely 0 from 0.11 to 1.0
    0: {
      inputs: [0.00, 0.08, 0.11, 1.00],
      opacityOutputs: [1, 1, 0, 0],
      yOutputs: [0, 0, -30, -30],
    },
    // Act 1: Enters 0.14-0.17, solid 0.17-0.33, exits 0.33-0.36, 0 everywhere else
    1: {
      inputs: [0.00, 0.14, 0.17, 0.33, 0.36, 1.00],
      opacityOutputs: [0, 0, 1, 1, 0, 0],
      yOutputs: [30, 30, 0, 0, -30, -30],
    },
    // Act 2: Enters 0.39-0.42, solid 0.42-0.58, exits 0.58-0.61, 0 everywhere else
    2: {
      inputs: [0.00, 0.39, 0.42, 0.58, 0.61, 1.00],
      opacityOutputs: [0, 0, 1, 1, 0, 0],
      yOutputs: [30, 30, 0, 0, -30, -30],
    },
    // Act 3: Enters 0.64-0.67, solid 0.67-0.78, exits 0.78-0.81, 0 everywhere else
    3: {
      inputs: [0.00, 0.64, 0.67, 0.78, 0.81, 1.00],
      opacityOutputs: [0, 0, 1, 1, 0, 0],
      yOutputs: [30, 30, 0, 0, -30, -30],
    },
    // Act 4: Enters 0.88-0.91 (as fire lifts into embers), solid 0.91-1.00
    4: {
      inputs: [0.00, 0.88, 0.91, 1.00],
      opacityOutputs: [0, 0, 1, 1],
      yOutputs: [30, 30, 0, 0],
    },
  }

  const actRange = ranges[index] || {
    inputs: [0, 1],
    opacityOutputs: [0, 0],
    yOutputs: [0, 0],
  }

  const opacity = useTransform(scrollYProgress, actRange.inputs, actRange.opacityOutputs)
  const y = useTransform(scrollYProgress, actRange.inputs, actRange.yOutputs)
  const display = useTransform(opacity, (val) => (val > 0.01 ? 'flex' : 'none'))
  const visibility = useTransform(opacity, (val) => (val > 0.01 ? 'visible' : 'hidden'))

  return (
    <motion.div
      style={{
        opacity,
        y,
        display,
        visibility,
      }}
      className="absolute inset-x-0 mx-auto max-w-3xl flex flex-col items-center text-center px-2 sm:px-4 will-change-[opacity,transform]"
    >
      {/* Pillar Badge */}
      <div className="inline-flex items-center gap-2 rounded-full border border-[#E3A857]/40 bg-[#2F3E33]/80 backdrop-blur-md px-3 sm:px-4 py-1 sm:py-1.5 shadow-lg mb-3 sm:mb-6">
        <span
          className="h-2 w-2 rounded-full"
          style={{ backgroundColor: act.accentColor }}
        />
        <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-[#FBF6EE]">
          {act.pillarName}
        </span>
      </div>

      {/* Main Cinematic Headline */}
      <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#FBF6EE] drop-shadow-[0_4px_16px_rgba(0,0,0,0.7)] leading-tight mb-3 sm:mb-5 max-w-3xl">
        {act.headline}
      </h2>

      {/* Anchor Scripture Card */}
      <div className="relative my-2 sm:my-4 max-w-2xl rounded-2xl border border-white/15 bg-[#2F3E33]/70 backdrop-blur-lg p-4 sm:p-7 shadow-2xl">
        <Quote className="hidden sm:block absolute top-4 left-4 h-6 w-6 text-[#C1683B] opacity-50 -scale-x-100" />
        <p className="text-sm sm:text-xl font-serif italic text-[#FBF6EE] leading-relaxed px-1 sm:px-4">
          &ldquo;{act.scriptureText}&rdquo;
        </p>
        <div className="mt-3 sm:mt-4 flex items-center justify-center gap-2">
          <span className="h-px w-6 sm:w-8 bg-[#C1683B]/50" />
          <span className="text-[11px] sm:text-xs font-semibold tracking-widest uppercase text-[#E3A857]">
            {act.scriptureRef}
          </span>
          <span className="h-px w-6 sm:w-8 bg-[#C1683B]/50" />
        </div>
      </div>

      {/* Subheadline / Theology Narrative */}
      <p className="mt-2 sm:mt-4 max-w-2xl text-xs sm:text-base text-[#E2D9CC] leading-relaxed drop-shadow-md">
        {act.subheadline}
      </p>

      {/* Atmospheric Transition Hint */}
      <div className="hidden sm:block mt-5 text-[11px] tracking-wide text-[#E2D9CC]/60 italic">
        {act.atmosphericTransition}
      </div>
    </motion.div>
  )
}

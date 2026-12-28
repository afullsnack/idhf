'use client'

import { useEffect, useRef, type RefObject } from 'react'
import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from 'motion/react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight01Icon, ChevronDownIcon } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import { cn } from '@/components/craft'
import { getInducteePhotoUrl, mediaUrl } from '@/lib/inductee-media'
import type { Artifact, Inductee, Media } from '@/payload-types'

const DESKTOP_QUERY = '(min-width: 1024px)'

function slideShellClass(className?: string) {
  return cn(
    'relative flex min-h-svh w-full shrink-0 items-center overflow-hidden py-16 lg:h-full lg:min-h-0 lg:w-screen lg:py-0',
    className,
  )
}

interface IAboutSectionProps {
  inductees?: Inductee[]
  artifacts?: Artifact[]
}

export default function AboutSection({ inductees = [], artifacts = [] }: IAboutSectionProps) {
  const ref = useRef<HTMLElement>(null)
  const statsSlideRef = useRef<HTMLDivElement>(null)
  const scrollYProgress = useMotionValue(0)
  const smooth = useSpring(scrollYProgress, { stiffness: 90, damping: 26, restDelta: 0.001 })
  const statsFade = useTransform(smooth, [0.72, 0.82], [0, 1])
  const statsY = useTransform(smooth, [0.72, 0.82], [56, 0])
  const pathProgress = useTransform(smooth, [0.8, 0.96], [0, 1])
  const hintFade = useTransform(smooth, [0.94, 1], [0, 1])

  useEffect(() => {
    const section = ref.current
    if (!section) return

    const apply = () => {
      const desktop = window.matchMedia(DESKTOP_QUERY).matches
      let next = 0
      if (desktop) {
        const total = section.offsetHeight - window.innerHeight
        next = total <= 0 ? 0 : Math.min(1, Math.max(0, -section.getBoundingClientRect().top / total))
      } else {
        const slide = statsSlideRef.current
        if (slide) {
          const { top, height } = slide.getBoundingClientRect()
          const start = window.innerHeight * 0.92
          const end = Math.min(window.innerHeight * 0.2, height * 0.35)
          const local = Math.min(1, Math.max(0, (start - top) / Math.max(1, start - end)))
          next = 0.72 + local * 0.28
        }
      }
      if (Math.abs(scrollYProgress.get() - next) > 0.0001) scrollYProgress.set(next)
    }

    apply()
    window.addEventListener('scroll', apply, { passive: true })
    window.addEventListener('resize', apply)
    return () => {
      window.removeEventListener('scroll', apply)
      window.removeEventListener('resize', apply)
    }
  }, [scrollYProgress])

  return (
    <section
      ref={ref}
      className="about-pin not-prose relative h-[400vh] bg-background max-lg:h-auto max-lg:overflow-x-hidden"
    >
      <div className="sticky top-0 flex h-dvh w-full items-center overflow-hidden max-lg:static max-lg:h-auto max-lg:overflow-visible">
        <div className="about-track flex h-full w-[400vw] will-change-transform max-lg:w-full max-lg:flex-col lg:flex-row lg:flex-nowrap">
          <AboutCopySlide />
          <InducteesSlide inductees={inductees} />
          <ArtifactsSlide artifacts={artifacts} />
          <StatsSlide
            slideRef={statsSlideRef}
            pathProgress={pathProgress}
            statsFade={statsFade}
            statsY={statsY}
            hintFade={hintFade}
          />
        </div>

        <div className="absolute right-0 bottom-0 left-0 hidden h-1 bg-muted lg:block">
          <motion.div style={{ scaleX: smooth }} className="h-full origin-left bg-primary" />
        </div>
      </div>
    </section>
  )
}

function SlideLabel({ index, title }: { index: string; title: string }) {
  return (
    <div className="absolute top-7 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2 text-[11px] font-semibold tracking-[0.35em] text-muted-foreground uppercase">
      <span className="text-foreground">{index}</span>
      <span className="h-px w-8 bg-border" />
      <span>{title}</span>
    </div>
  )
}

/* ---------------------------------- Slide 1 ---------------------------------- */

function AboutCopySlide() {
  return (
    <div className={slideShellClass()}>
      <SlideLabel index="01" title="About Us" />
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-8 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="flex flex-col gap-6">
          <span className="text-xs font-semibold tracking-[0.3em] text-amber-700 uppercase">
            A Sanctuary of Cultural Pride
          </span>
          <h2 className="text-4xl leading-[1.05] font-semibold tracking-tight text-foreground md:text-5xl">
            The Idoma Hall of Fame
          </h2>
          <p className="max-w-xl text-pretty leading-relaxed text-muted-foreground">
            More than a repository of names, it is a living testament to the resilience, creativity,
            and brilliance that define the spirit of Idoma. Through our comprehensive museum
            experience, educational programs, and annual celebrations, we preserve and promote the
            rich heritage of our people.
          </p>
          <blockquote className="relative max-w-xl border-l-2 border-amber-600 pl-5 text-pretty leading-relaxed text-foreground/80 italic">
            Recognizing and honoring outstanding individuals who have left an indelible mark on the
            cultural, social, and intellectual landscape of the Idoma people.
            <footer className="mt-3 text-sm text-muted-foreground not-italic">
              Founded by <strong className="font-semibold text-foreground">Engr. Agaba Ikwue (FNSE)</strong>
            </footer>
          </blockquote>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <Button
              size="lg"
              nativeButton={false}
              render={<a href="#" />}
              className="rounded-full bg-primary text-primary-foreground hover:bg-primary/85"
            >
              Learn Our Story
              <span data-icon="inline-end">
                <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2.25} />
              </span>
            </Button>
            <Button
              size="lg"
              variant="ghost"
              nativeButton={false}
              render={<a href="#" />}
              className="rounded-full border border-border bg-input/40 text-foreground hover:bg-input/70"
            >
              Visit Museum
            </Button>
          </div>
        </div>

        <div className="relative hidden items-center justify-center overflow-hidden rounded-3xl bg-neutral-950 p-10 lg:flex lg:min-h-[460px]">
          <div
            className="absolute inset-0 opacity-60"
            style={{
              background:
                'radial-gradient(120% 120% at 50% 0%, rgba(124,74,30,0.55) 0%, rgba(13,9,6,0.9) 60%)',
            }}
          />
          <img
            src="/logo.png"
            alt="Idoma Hall of Fame logo"
            className="relative size-40 object-contain opacity-90"
          />
          <p className="absolute right-6 bottom-6 left-6 text-balance text-center text-sm text-white/60">
            A sanctuary of cultural pride, a repository of achievements, and a testament to the
            enduring spirit of the Idoma people.
          </p>
        </div>
      </div>
    </div>
  )
}

/* ---------------------------------- Slide 2 ---------------------------------- */

const INDUCTEE_LAYOUT = [
  'col-span-1 row-span-2',
  'col-span-2 row-span-1',
  'col-span-2 row-span-1',
  'col-span-1 row-span-1',
  'col-span-1 row-span-1',
  'col-span-1 row-span-1',
]
const INDUCTEE_BADGE_INDEX = 4

function InducteesSlide({ inductees }: { inductees: Inductee[] }) {
  const photos = inductees.map((inductee) => ({
    src: getInducteePhotoUrl(inductee),
    name: inductee.name,
  }))

  return (
    <div className={slideShellClass()}>
      <SlideLabel index="02" title="Inductees" />
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-8 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="flex flex-col gap-5">
          <div className="flex items-end gap-3">
            <span className="text-7xl leading-none font-bold tracking-tight text-foreground md:text-8xl">
              50+
            </span>
            <span className="pb-2 text-lg font-medium text-muted-foreground">Inductees</span>
          </div>
          <p className="max-w-sm text-pretty leading-relaxed text-muted-foreground">
            Honored for their exceptional contributions to Idoma culture, leadership, innovation,
            and community development.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Button
              size="lg"
              nativeButton={false}
              render={<a href="/inductees" />}
              className="rounded-full bg-primary text-primary-foreground hover:bg-primary/85"
            >
              View All Inductees
              <span data-icon="inline-end">
                <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2.25} />
              </span>
            </Button>
            <Button
              size="lg"
              variant="ghost"
              nativeButton={false}
              render={<a href="/nominate" />}
              className="rounded-full border border-border bg-input/40 text-foreground hover:bg-input/70"
            >
              Nominate Someone
            </Button>
          </div>
        </div>

        <div className="grid h-[280px] grid-cols-3 grid-rows-3 gap-3 sm:h-[360px] sm:gap-4 lg:h-[480px]">
          {INDUCTEE_LAYOUT.map((span, i) => {
            const photo = photos.length > 0 ? photos[i % photos.length] : undefined
            if (i === INDUCTEE_BADGE_INDEX) {
              return <StatBadge key="badge" className={span} value="50+" label="Legends honored" />
            }
            return <CollageTile key={i} className={span} src={photo?.src} name={photo?.name} />
          })}
        </div>
      </div>
    </div>
  )
}

/* ---------------------------------- Slide 3 ---------------------------------- */

const ARTIFACT_LAYOUT = [
  'col-span-2 row-span-3',
  'col-span-1 row-span-2',
  'col-span-1 row-span-1',
  'col-span-2 row-span-1',
  'col-span-1 row-span-1',
]
const ARTIFACT_BADGE_INDEX = 2

function ArtifactsSlide({ artifacts }: { artifacts: Artifact[] }) {
  const images = artifacts.map((artifact) => ({
    src: mediaUrl(artifact.image),
    name: artifact.name,
  }))

  return (
    <div className={slideShellClass()}>
      <SlideLabel index="03" title="Artifacts" />
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-8 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="grid h-[320px] grid-cols-3 grid-rows-4 gap-3 sm:h-[420px] sm:gap-4 lg:h-[560px]">
          {ARTIFACT_LAYOUT.map((span, i) => {
            const image = images.length > 0 ? images[i % images.length] : undefined
            if (i === ARTIFACT_BADGE_INDEX) {
              return <StatBadge key="badge" className={span} value="100+" label="Cultural artifacts" />
            }
            return <CollageTile key={i} className={span} src={image?.src} name={image?.name} />
          })}
        </div>

        <div className="flex flex-col gap-5">
          <div className="flex items-end gap-3">
            <span className="text-7xl leading-none font-bold tracking-tight text-foreground md:text-8xl">
              100+
            </span>
            <span className="pb-2 text-lg font-medium text-muted-foreground">Artifacts</span>
          </div>
          <p className="max-w-sm text-pretty leading-relaxed text-muted-foreground">
            Preserved in our digital archive — historical documents, cultural objects, and
            multimedia content that safeguard our heritage for generations to come.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Button
              size="lg"
              nativeButton={false}
              render={<a href="#" />}
              className="rounded-full bg-primary text-primary-foreground hover:bg-primary/85"
            >
              Explore the Digital Archive
              <span data-icon="inline-end">
                <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2.25} />
              </span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

/* Shared collage pieces */

function CollageTile({
  className,
  src,
  name,
}: {
  className: string
  src?: string | null
  name?: string | null
}) {
  return (
    <div
      className={cn(
        'group relative min-h-0 overflow-hidden rounded-2xl ring-1 ring-border',
        className,
      )}
    >
      {src ? (
        <img
          src={src}
          alt={name ?? ''}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.06]"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-amber-50 via-neutral-100 to-neutral-200">
          <img src="/logo.png" alt="" aria-hidden className="size-14 object-contain opacity-40" />
        </div>
      )}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
      {name && (
        <span className="absolute right-2 bottom-2 left-2 truncate text-xs font-medium text-white drop-shadow-sm">
          {name}
        </span>
      )}
    </div>
  )
}

function StatBadge({ className, value, label }: { className: string; value: string; label: string }) {
  return (
    <div
      className={cn(
        'relative flex min-h-0 flex-col items-center justify-center gap-1 overflow-hidden rounded-2xl bg-neutral-950 p-4 text-center',
        className,
      )}
    >
      <div
        className="absolute inset-0 opacity-70"
        style={{
          background: 'radial-gradient(120% 120% at 50% 0%, rgba(124,74,30,0.6) 0%, rgba(13,9,6,1) 65%)',
        }}
      />
      <span className="relative text-4xl font-bold tracking-tight text-white md:text-5xl">{value}</span>
      <span className="relative max-w-[10ch] text-[11px] leading-snug font-medium tracking-wide text-white/70 uppercase">
        {label}
      </span>
    </div>
  )
}

/* ---------------------------------- Slide 4 ---------------------------------- */

const IMPACT_PATH_H = 'M60,120 C180,30 320,210 460,120 C600,30 740,210 880,120 C950,95 1010,100 1040,120'
const IMPACT_PATH_V = 'M40,12 C8,70 72,120 40,176 C8,232 64,280 40,328'

function ImpactFlowPath({
  id,
  d,
  pathProgress,
  start,
  end,
  viewBox,
  className,
}: {
  id: string
  d: string
  pathProgress: MotionValue<number>
  start: { x: number; y: number }
  end: { x: number; y: number }
  viewBox: string
  className?: string
}) {
  return (
    <svg viewBox={viewBox} className={className} fill="none" aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2={start.x === end.x ? '0' : '1'} y2={start.x === end.x ? '1' : '0'}>
          <stop offset="0%" stopColor="#f0b429" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
      </defs>
      <path d={d} stroke="#fcd34d" strokeOpacity="0.18" strokeWidth="2" strokeDasharray="2 10" />
      <motion.path
        d={d}
        stroke={`url(#${id})`}
        strokeWidth="3"
        strokeLinecap="round"
        style={{ pathLength: pathProgress }}
      />
      <motion.g style={{ opacity: pathProgress }}>
        <circle cx={start.x} cy={start.y} r="5" fill="#fcd34d" />
        <motion.circle
          cx={end.x}
          cy={end.y}
          r="7"
          fill="#fbbf24"
          animate={{ scale: [1, 1.7], opacity: [0.9, 0.2] }}
          transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
        />
      </motion.g>
    </svg>
  )
}

function StatsSlide({
  slideRef,
  pathProgress,
  statsFade,
  statsY,
  hintFade,
}: {
  slideRef: RefObject<HTMLDivElement | null>
  pathProgress: MotionValue<number>
  statsFade: MotionValue<number>
  statsY: MotionValue<number>
  hintFade: MotionValue<number>
}) {
  return (
    <div
      ref={slideRef}
      className={slideShellClass('bg-neutral-950 text-white max-lg:min-h-0 max-lg:overflow-visible max-lg:py-20')}
    >
      <div
        className="absolute inset-0 opacity-80"
        style={{
          background: 'radial-gradient(120% 100% at 50% 100%, rgba(124,74,30,0.5) 0%, rgba(13,9,6,0.95) 55%)',
        }}
      />
      <SlideLabel index="04" title="Impact" />

      <div className="relative mx-auto flex w-full max-w-7xl flex-col items-center gap-8 px-4 sm:px-8 lg:gap-14">
        <motion.div
          style={{ opacity: statsFade, y: statsY }}
          className="flex flex-col items-center gap-4 text-center max-lg:!translate-y-0 max-lg:!opacity-100"
        >
          <span className="text-xs font-semibold tracking-[0.35em] text-amber-300/90 uppercase">
            A legacy in motion
          </span>
          <h2 className="text-balance text-3xl leading-[1.05] font-semibold tracking-tight sm:text-4xl md:text-5xl">
            One people. Endless milestones.
          </h2>
        </motion.div>

        <div className="relative grid w-full grid-cols-1 items-center gap-4 lg:grid-cols-2 lg:gap-6">
          <ImpactFlowPath
            id="impact-flow-h"
            d={IMPACT_PATH_H}
            pathProgress={pathProgress}
            start={{ x: 60, y: 120 }}
            end={{ x: 1040, y: 120 }}
            viewBox="0 0 1100 240"
            className="pointer-events-none absolute top-1/2 left-1/2 hidden h-48 -translate-x-1/2 -translate-y-1/2 lg:block"
          />

          <motion.div
            style={{ opacity: statsFade, y: statsY }}
            className="flex flex-col items-center gap-3 text-center max-lg:!translate-y-0 max-lg:!opacity-100 lg:items-start lg:text-left"
          >
            <span className="text-6xl leading-none font-bold tracking-tight sm:text-8xl md:text-9xl">5+</span>
            <h3 className="text-lg font-semibold tracking-wide uppercase sm:text-xl">Annual Events</h3>
            <p className="max-w-xs text-pretty text-sm leading-relaxed text-white/60">
              Celebrating Idoma culture and achievements all year round.
            </p>
          </motion.div>

          <ImpactFlowPath
            id="impact-flow-v"
            d={IMPACT_PATH_V}
            pathProgress={pathProgress}
            start={{ x: 40, y: 12 }}
            end={{ x: 40, y: 328 }}
            viewBox="0 0 80 340"
            className="pointer-events-none h-36 w-12 justify-self-center lg:hidden"
          />

          <motion.div
            style={{ opacity: statsFade, y: statsY }}
            className="flex flex-col items-center gap-3 text-center max-lg:!translate-y-0 max-lg:!opacity-100 lg:items-end lg:text-right"
          >
            <span className="text-6xl leading-none font-bold tracking-tight sm:text-8xl md:text-9xl">1M+</span>
            <h3 className="text-lg font-semibold tracking-wide uppercase sm:text-xl">Community Members</h3>
            <p className="max-w-xs text-pretty text-sm leading-relaxed text-white/60">
              Connected through our shared cultural heritage.
            </p>
          </motion.div>
        </div>

        <motion.div
          style={{ opacity: hintFade }}
          className="flex items-center gap-2 text-xs tracking-[0.35em] text-white/50 uppercase max-lg:!opacity-100"
        >
          Keep scrolling
          <motion.span
            animate={{ y: [0, 5, 0] }}
            transition={{ repeat: Infinity, duration: 1.6, ease: 'easeInOut' }}
          >
            <HugeiconsIcon icon={ChevronDownIcon} className="size-4" strokeWidth={2.5} />
          </motion.span>
        </motion.div>
      </div>
    </div>
  )
}
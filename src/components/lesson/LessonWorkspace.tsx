'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Award,
  CheckCircle2,
  Flame,
  Gauge,
  GitMerge,
  Layers,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Scale,
  ShieldAlert,
  ShieldCheck,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  Sparkles,
  XCircle,
} from 'lucide-react';
import type {
  DifficultyLevel,
  InteractiveLesson,
  MaturityTierKey,
  TrackId,
} from '@/types/curriculum';
import { getLessonById, getLessonsByPillar } from '@/data';
import { getPillarById, getTrackMeta } from '@/lib/tracks';
import {
  computeTierSimulationState,
  resolveLessonTopology,
} from '@/lib/topology';
import { useSystemForgeStore } from '@/store';
import { SystemCanvas } from '@/components/canvas/SystemCanvas';
import { DeepDiveSimulator } from './DeepDiveSimulator';
import { RichText } from './RichText';

export interface LessonWorkspaceProps {
  lesson: InteractiveLesson;
}

const DIFFICULTY_BADGES: Record<
  DifficultyLevel,
  { label: string; className: string }
> = {
  beginner: {
    label: 'Beginner',
    className: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  },
  intermediate: {
    label: 'Intermediate',
    className: 'border-sky-200 bg-sky-50 text-sky-700',
  },
  advanced: {
    label: 'Advanced',
    className: 'border-amber-200 bg-amber-50 text-amber-800',
  },
  enterprise: {
    label: 'Enterprise',
    className: 'border-violet-200 bg-violet-50 text-violet-700',
  },
};

interface TierStyleConfig {
  key: MaturityTierKey;
  label: string;
  subtitle: string;
  dotColor: string;
  activeCardClass: string;
  pillClass: string;
}

const TIER_CONFIGS: readonly TierStyleConfig[] = [
  {
    key: 'bad',
    label: 'Bad',
    subtitle: 'Fragile',
    dotColor: '#E11D48',
    activeCardClass: 'border-rose-400 bg-rose-50/90 ring-2 ring-rose-200',
    pillClass: 'border-rose-300 bg-rose-50 text-rose-800',
  },
  {
    key: 'basic',
    label: 'Basic',
    subtitle: 'Starter',
    dotColor: '#D97706',
    activeCardClass: 'border-amber-400 bg-amber-50/90 ring-2 ring-amber-200',
    pillClass: 'border-amber-300 bg-amber-50 text-amber-900',
  },
  {
    key: 'good',
    label: 'Good',
    subtitle: 'Solid Prod',
    dotColor: '#2563EB',
    activeCardClass: 'border-blue-400 bg-blue-50/90 ring-2 ring-blue-200',
    pillClass: 'border-blue-300 bg-blue-50 text-blue-800',
  },
  {
    key: 'optimal',
    label: 'Optimal',
    subtitle: 'Resilient',
    dotColor: '#059669',
    activeCardClass: 'border-emerald-400 bg-emerald-50/90 ring-2 ring-emerald-200',
    pillClass: 'border-emerald-300 bg-emerald-50 text-emerald-800',
  },
] as const;

const SPEED_OPTIONS: readonly { label: string; ms: number }[] = [
  { label: '0.75x', ms: 2200 },
  { label: '1x', ms: 1600 },
  { label: '1.5x', ms: 1000 },
] as const;

const COMPLEXITY_LEVELS: Record<
  'Low' | 'Medium' | 'High' | 'Very High',
  { segments: number; barClass: string; textClass: string }
> = {
  Low: { segments: 1, barClass: 'bg-emerald-500', textClass: 'text-emerald-700' },
  Medium: { segments: 2, barClass: 'bg-sky-500', textClass: 'text-sky-700' },
  High: { segments: 3, barClass: 'bg-amber-500', textClass: 'text-amber-800' },
  'Very High': { segments: 4, barClass: 'bg-rose-500', textClass: 'text-rose-700' },
};

const COST_LEVELS: Record<'$' | '$$' | '$$$' | '$$$$', number> = {
  $: 1,
  $$: 2,
  $$$: 3,
  $$$$: 4,
};

export function LessonWorkspace({ lesson }: LessonWorkspaceProps) {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const simulationRef = useRef<HTMLElement | null>(null);
  const deepDiveRef = useRef<HTMLElement | null>(null);
  const maturityRef = useRef<HTMLElement | null>(null);
  const decisionsRef = useRef<HTMLElement | null>(null);

  const [isTallCanvas, setIsTallCanvas] = useState(false);

  const activeMaturityTier = useSystemForgeStore((s) => s.activeMaturityTier);
  const isPlaying = useSystemForgeStore((s) => s.isPlaying);
  const currentStepIndex = useSystemForgeStore((s) => s.currentStepIndex);
  const isFailureActive = useSystemForgeStore((s) => s.isFailureActive);
  const playbackSpeedMs = useSystemForgeStore((s) => s.playbackSpeedMs);
  const isSandboxMode = useSystemForgeStore((s) => s.isSandboxMode);
  const completedLessonIds = useSystemForgeStore((s) => s.completedLessonIds);

  const openTrack = useSystemForgeStore((s) => s.openTrack);
  const openLesson = useSystemForgeStore((s) => s.openLesson);
  const setMaturityTier = useSystemForgeStore((s) => s.setMaturityTier);
  const toggleLessonComplete = useSystemForgeStore((s) => s.toggleLessonComplete);
  const playSimulation = useSystemForgeStore((s) => s.playSimulation);
  const pauseSimulation = useSystemForgeStore((s) => s.pauseSimulation);
  const stepForward = useSystemForgeStore((s) => s.stepForward);
  const stepBackward = useSystemForgeStore((s) => s.stepBackward);
  const goToStep = useSystemForgeStore((s) => s.goToStep);
  const resetSimulation = useSystemForgeStore((s) => s.resetSimulation);
  const toggleFailure = useSystemForgeStore((s) => s.toggleFailure);
  const triggerFailure = useSystemForgeStore((s) => s.triggerFailure);
  const clearFailure = useSystemForgeStore((s) => s.clearFailure);
  const setPlaybackSpeedMs = useSystemForgeStore((s) => s.setPlaybackSpeedMs);
  const toggleSandboxMode = useSystemForgeStore((s) => s.toggleSandboxMode);

  const steps = lesson.simulation.normalFlow;
  const totalSteps = steps.length;
  const isMastered = completedLessonIds.includes(lesson.id);

  const primaryTrack = getTrackMeta(lesson.track);
  const pillarMeta = getPillarById(lesson.pillarId);
  const diffBadge = DIFFICULTY_BADGES[lesson.difficulty];
  const allTrackIds: TrackId[] = [
    lesson.track,
    ...(lesson.secondaryTracks ?? []),
  ];
  const isMergeLesson = allTrackIds.length > 1;

  // Scroll back to top whenever switching lessons
  useEffect(() => {
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'auto' });
  }, [lesson.id]);

  // Step-by-step animated playback loop
  useEffect(() => {
    if (!isPlaying || isFailureActive || totalSteps === 0) {
      return;
    }

    const timer = window.setInterval(() => {
      const state = useSystemForgeStore.getState();
      if (!state.isPlaying || state.isFailureActive) {
        return;
      }
      if (state.currentStepIndex >= totalSteps - 1) {
        state.pauseSimulation();
        return;
      }
      state.stepForward(totalSteps);
    }, playbackSpeedMs);

    return () => {
      window.clearInterval(timer);
    };
  }, [isPlaying, isFailureActive, playbackSpeedMs, totalSteps]);

  const resolvedTopology = useMemo(
    () => resolveLessonTopology(lesson, activeMaturityTier),
    [lesson, activeMaturityTier],
  );

  const simState = useMemo(
    () =>
      computeTierSimulationState(
        lesson,
        activeMaturityTier,
        resolvedTopology,
        currentStepIndex,
        isFailureActive,
      ),
    [
      lesson,
      activeMaturityTier,
      resolvedTopology,
      currentStepIndex,
      isFailureActive,
    ],
  );

  const activeStep = simState.currentStep;
  const failureAssessment = simState.failureAssessment;
  const activeTierSpec = lesson.maturityTiers[activeMaturityTier];
  const complexityMeta = COMPLEXITY_LEVELS[activeTierSpec.metrics.complexity];
  const costLevel = COST_LEVELS[activeTierSpec.metrics.infraCost];

  const useDecisions = lesson.whenToUse.filter((d) => d.verdict === 'use');
  const avoidDecisions = lesson.whenToUse.filter((d) => d.verdict === 'avoid');

  const pillarLessons = useMemo(
    () => getLessonsByPillar(lesson.pillarId),
    [lesson.pillarId],
  );
  const currentLessonIdx = pillarLessons.findIndex((l) => l.id === lesson.id);
  const prevLesson =
    currentLessonIdx > 0 ? pillarLessons[currentLessonIdx - 1] : undefined;
  const nextLesson =
    currentLessonIdx >= 0 && currentLessonIdx < pillarLessons.length - 1
      ? pillarLessons[currentLessonIdx + 1]
      : undefined;

  const scrollToSection = (ref: React.RefObject<HTMLElement | null>) => {
    ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleTogglePlay = () => {
    if (totalSteps === 0) {
      return;
    }
    if (isPlaying) {
      pauseSimulation();
      return;
    }
    if (isFailureActive) {
      clearFailure();
    }
    if (currentStepIndex < 0 || currentStepIndex >= totalSteps - 1) {
      goToStep(0);
    }
    playSimulation();
  };

  const handleCycleSpeed = () => {
    const idx = SPEED_OPTIONS.findIndex((opt) => opt.ms === playbackSpeedMs);
    const next = SPEED_OPTIONS[(idx + 1) % SPEED_OPTIONS.length] ?? SPEED_OPTIONS[1];
    if (next) {
      setPlaybackSpeedMs(next.ms);
    }
  };

  const handleTriggerFailureFromBelow = () => {
    if (isFailureActive) {
      clearFailure();
    } else {
      triggerFailure();
      scrollToSection(simulationRef);
    }
  };

  const activeSpeedLabel =
    SPEED_OPTIONS.find((opt) => opt.ms === playbackSpeedMs)?.label ?? '1x';

  const isOnFinalStep = totalSteps > 0 && currentStepIndex >= totalSteps - 1;

  return (
    <div
      ref={scrollContainerRef}
      data-testid="lesson-workspace"
      className="h-full w-full overflow-y-auto bg-[#FAF6F0]"
    >
      {/* Sticky Section Navigation Bar */}
      <div className="sticky top-0 z-30 border-b border-[#E5DACB] bg-[#FFFDF9]/95 px-6 py-2.5 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => openTrack(lesson.track)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#E2D6C5] bg-[#FAF6F0] px-2.5 py-1 text-xs font-semibold text-[#5C5146] transition-colors hover:bg-[#EFE7DC] hover:text-[#1E1915]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{primaryTrack.shortName}</span>
            </button>

            <div className="mx-1 hidden h-4 w-px bg-[#E5DACB] sm:block" />

            <button
              type="button"
              data-testid="section-nav-simulation"
              onClick={() => scrollToSection(simulationRef)}
              className="cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold text-[#4B4138] transition-colors hover:bg-amber-50 hover:text-amber-900"
            >
              1. Play &amp; Drag Diagram
            </button>
            <button
              type="button"
              data-testid="section-nav-deep-dive"
              onClick={() => scrollToSection(deepDiveRef)}
              className="cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold text-[#4B4138] transition-colors hover:bg-amber-50 hover:text-amber-900"
            >
              2. Interactive Deep-Dive
            </button>
            <button
              type="button"
              data-testid="section-nav-maturity"
              onClick={() => scrollToSection(maturityRef)}
              className="cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold text-[#4B4138] transition-colors hover:bg-amber-50 hover:text-amber-900"
            >
              3. Bad → Optimal
            </button>
            <button
              type="button"
              data-testid="section-nav-decisions"
              onClick={() => scrollToSection(decisionsRef)}
              className="cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold text-[#4B4138] transition-colors hover:bg-amber-50 hover:text-amber-900"
            >
              4. Should You Use It?
            </button>
          </div>

          <button
            type="button"
            data-testid="lesson-master-btn"
            aria-pressed={isMastered}
            onClick={() => toggleLessonComplete(lesson.id)}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-all ${
              isMastered
                ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                : 'border-[#E2D6C5] bg-[#FAF6F0] text-[#4B4138] hover:border-emerald-300 hover:bg-emerald-50/70'
            }`}
          >
            {isMastered ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                <span>Mastered</span>
              </>
            ) : (
              <>
                <Award className="h-3.5 w-3.5 text-amber-600" />
                <span>Mark Mastered</span>
              </>
            )}
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-6xl space-y-10 px-6 py-7 pb-16">
        {/* LESSON HEADER */}
        <header className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            {allTrackIds.map((tid) => {
              const meta = getTrackMeta(tid);
              return (
                <span
                  key={tid}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider ${meta.bgTintClass} ${meta.borderClass} ${meta.textClass}`}
                >
                  <span
                    style={{ backgroundColor: meta.accentHex }}
                    className="h-1.5 w-1.5 rounded-full"
                  />
                  {meta.shortName}
                </span>
              );
            })}

            {isMergeLesson ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-emerald-800">
                <GitMerge className="h-3 w-3" />
                Cross-Track Merge
              </span>
            ) : null}

            <span
              className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold ${diffBadge.className}`}
            >
              {diffBadge.label}
            </span>

            {pillarMeta ? (
              <span className="font-mono text-[11px] font-medium text-[#7A6D5E]">
                · {pillarMeta.title}
              </span>
            ) : null}
          </div>

          <h1 className="text-2xl font-extrabold tracking-tight text-[#1E1915] md:text-3xl">
            {lesson.title}
          </h1>
          <p className="max-w-3xl text-sm leading-relaxed text-[#5C5146]">
            {lesson.tagline}
          </p>

          {lesson.prerequisites.length > 0 ? (
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#8D7E6E]">
                Helpful before this:
              </span>
              {lesson.prerequisites.map((prereqId) => {
                const prereq = getLessonById(prereqId);
                if (!prereq) {
                  return null;
                }
                return (
                  <button
                    key={prereqId}
                    type="button"
                    onClick={() => openLesson(prereq.id, prereq.pillarId)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#E2D6C5] bg-[#FFFDF9] px-2 py-0.5 text-[11px] font-semibold text-[#5C5146] transition-colors hover:border-amber-300 hover:bg-amber-50 hover:text-[#1E1915]"
                  >
                    <span>{prereq.title}</span>
                    <ArrowRight className="h-2.5 w-2.5 text-[#9A8B7A]" />
                  </button>
                );
              })}
            </div>
          ) : null}
        </header>

        {/* ================================================================= */}
        {/* SECTION 01: DRAGGABLE REAL-SHAPE DIAGRAM & LIVE ANIMATION         */}
        {/* ================================================================= */}
        <section
          ref={simulationRef}
          id="section-simulation"
          data-testid="lesson-section-simulation"
          className="scroll-mt-16 overflow-hidden rounded-3xl border border-[#DFD2C0] bg-[#FFFFFF] shadow-[0_12px_36px_rgba(120,92,58,0.09)]"
        >
          {/* Section 01 Studio Header & Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFE7DC] bg-[#FFFBF5] px-5 py-3.5">
            <div>
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-amber-700">
                Section 01 · Interactive Draggable Diagram
              </p>
              <h2 className="text-base font-extrabold text-[#1E1915]">
                {lesson.concept.patternName}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Quick Tier Switcher (works live even while Failure is active!) */}
              <div
                className="flex items-center gap-1 rounded-xl border border-[#E5DACB] bg-[#FAF6F0] p-1"
                role="group"
                aria-label="Quick architecture maturity tier switcher"
              >
                {TIER_CONFIGS.map((tier) => {
                  const isActive = activeMaturityTier === tier.key;
                  return (
                    <button
                      key={tier.key}
                      type="button"
                      data-testid={`transport-tier-${tier.key}`}
                      aria-pressed={isActive}
                      onClick={() => setMaturityTier(tier.key)}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition-all ${
                        isActive
                          ? tier.pillClass
                          : 'border-transparent text-[#6B5F52] hover:bg-white hover:text-[#1E1915]'
                      }`}
                    >
                      <span
                        style={{ backgroundColor: tier.dotColor }}
                        className="h-1.5 w-1.5 rounded-full"
                      />
                      <span>{tier.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Chaos Failure Button (Works across ALL 4 tiers!) */}
              <button
                type="button"
                data-testid="sim-failure-btn"
                aria-pressed={isFailureActive}
                onClick={toggleFailure}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-all ${
                  isFailureActive
                    ? 'border-rose-500 bg-rose-600 text-white shadow-sm'
                    : 'border-rose-200 bg-rose-50 text-rose-700 hover:border-rose-300 hover:bg-rose-100'
                }`}
              >
                <Flame className="h-3.5 w-3.5" />
                <span>
                  {isFailureActive ? 'Fix & Recover' : 'Trigger Failure'}
                </span>
              </button>

              {/* Sandbox Mode Toggle */}
              <button
                type="button"
                data-testid="sim-sandbox-btn"
                aria-pressed={isSandboxMode}
                onClick={toggleSandboxMode}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-all ${
                  isSandboxMode
                    ? 'border-amber-400 bg-amber-100 text-amber-950'
                    : 'border-[#E2D6C5] bg-[#FAF6F0] text-[#4B4138] hover:border-amber-300 hover:bg-amber-50'
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>Edit &amp; Share</span>
              </button>

              {/* Expand Height Toggle */}
              <button
                type="button"
                onClick={() => setIsTallCanvas((v) => !v)}
                aria-label={isTallCanvas ? 'Shrink diagram height' : 'Expand diagram height'}
                title={isTallCanvas ? 'Compact diagram height' : 'Expand diagram height'}
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-[#E2D6C5] bg-[#FAF6F0] text-[#5C5146] transition-colors hover:bg-[#EFE7DC] hover:text-[#1E1915]"
              >
                {isTallCanvas ? (
                  <Minimize2 className="h-3.5 w-3.5" />
                ) : (
                  <Maximize2 className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>

          {/* Live Draggable Real-Shape Diagram Canvas */}
          <div
            className={`relative w-full border-b border-[#EFE7DC] transition-all duration-300 ${
              isTallCanvas ? 'h-[640px]' : 'h-[480px]'
            }`}
          >
            <SystemCanvas embedded />
          </div>

          {/* Step-by-Step Animated Simulation Controls & Continuing Steps Strip */}
          <div
            data-testid="simulation-transport-bar"
            className={`p-5 transition-colors ${
              isFailureActive
                ? activeMaturityTier === 'optimal'
                  ? 'bg-emerald-50/70'
                  : 'bg-rose-50/75'
                : 'bg-[#FFFDF9]'
            }`}
          >
            {/* Playback Controls Row */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  data-testid="sim-play-btn"
                  onClick={handleTogglePlay}
                  disabled={totalSteps === 0}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold shadow-xs transition-all ${
                    isPlaying
                      ? 'bg-amber-600 text-white hover:bg-amber-700'
                      : 'bg-[#1E1915] text-white hover:bg-[#362E27]'
                  }`}
                >
                  {isPlaying ? (
                    <>
                      <Pause className="h-3.5 w-3.5" />
                      <span>Pause Flow</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5 fill-current" />
                      <span>Play Animation</span>
                    </>
                  )}
                </button>

                <div className="flex items-center gap-1 rounded-xl border border-[#E2D6C5] bg-[#FAF6F0] p-1">
                  <button
                    type="button"
                    data-testid="sim-step-back-btn"
                    onClick={() => {
                      pauseSimulation();
                      stepBackward();
                    }}
                    disabled={isFailureActive || currentStepIndex <= -1}
                    title="Previous Step"
                    aria-label="Step Back"
                    className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-[#5C5146] transition-colors hover:bg-white hover:text-[#1E1915] disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <SkipBack className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    data-testid="sim-step-forward-btn"
                    onClick={() => {
                      pauseSimulation();
                      if (isFailureActive) {
                        clearFailure();
                      }
                      stepForward(totalSteps);
                    }}
                    disabled={totalSteps === 0 || currentStepIndex >= totalSteps - 1}
                    title="Next Step"
                    aria-label="Step Forward"
                    className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-[#5C5146] transition-colors hover:bg-white hover:text-[#1E1915] disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <SkipForward className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    data-testid="sim-reset-btn"
                    onClick={resetSimulation}
                    title="Reset Simulation"
                    aria-label="Reset Simulation"
                    className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-[#5C5146] transition-colors hover:bg-white hover:text-[#1E1915]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleCycleSpeed}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-[#E2D6C5] bg-[#FAF6F0] px-2.5 py-1.5 font-mono text-[11px] font-bold text-[#5C5146] hover:bg-[#EFE7DC]"
                >
                  <Gauge className="h-3.5 w-3.5 text-amber-600" />
                  <span>{activeSpeedLabel}</span>
                </button>
              </div>

              {/* Active Telemetry / Tier Failure Status Pill */}
              <div className="flex flex-wrap items-center gap-2">
                {isFailureActive && failureAssessment ? (
                  <span
                    data-testid="tier-failure-status-pill"
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px] font-bold ${
                      failureAssessment.severity === 'resilient'
                        ? 'border-emerald-300 bg-emerald-100 text-emerald-900'
                        : 'border-rose-300 bg-rose-100 text-rose-800'
                    }`}
                  >
                    <span
                      className={`h-2 w-2 animate-ping rounded-full ${
                        failureAssessment.severity === 'resilient'
                          ? 'bg-emerald-600'
                          : 'bg-rose-500'
                      }`}
                    />
                    Fault Active ({activeMaturityTier.toUpperCase()}) ·{' '}
                    {failureAssessment.severityLabel}
                  </span>
                ) : activeStep !== null ? (
                  <>
                    <span className="font-mono text-xs font-bold text-[#1E1915]">
                      Step {activeStep.stepNumber} / {totalSteps}
                      {simState.cumulativeLatencyMs > 0
                        ? ` · ${simState.cumulativeLatencyMs}ms total`
                        : ''}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-3 py-1 font-mono text-[11px] font-semibold text-amber-900">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-600" />
                      {activeStep.packetLabel}
                    </span>
                  </>
                ) : (
                  <span className="font-mono text-xs text-[#7A6D5E]">
                    Step 0 / {totalSteps} · Drag any shape freely or press Play
                  </span>
                )}
              </div>
            </div>

            {/* Interactive Step-by-Step Timeline Cards */}
            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map((step, idx) => {
                const isCurrent = !isFailureActive && idx === currentStepIndex;
                const isPast = !isFailureActive && idx < currentStepIndex;

                return (
                  <button
                    key={step.stepNumber}
                    type="button"
                    data-testid={`sim-step-card-${step.stepNumber}`}
                    onClick={() => {
                      pauseSimulation();
                      if (isFailureActive) {
                        clearFailure();
                      }
                      goToStep(idx);
                    }}
                    className={`group flex cursor-pointer flex-col rounded-xl border p-3 text-left transition-all ${
                      isCurrent
                        ? 'border-amber-400 bg-amber-50/90 shadow-sm ring-2 ring-amber-200/70'
                        : isPast
                          ? 'border-emerald-200 bg-emerald-50/55 hover:border-emerald-300'
                          : 'border-[#E8DED0] bg-[#FAF6F0]/75 hover:border-[#D4C3AD] hover:bg-[#FFFFFF]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-wider ${
                          isCurrent
                            ? 'text-amber-800'
                            : isPast
                              ? 'text-emerald-700'
                              : 'text-[#8A7B6B]'
                        }`}
                      >
                        {isPast ? (
                          <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                        ) : null}
                        Step {String(step.stepNumber).padStart(2, '0')}
                      </span>
                      {step.latencyDeltaMs !== undefined ? (
                        <span className="rounded bg-white/90 px-1.5 py-0.5 font-mono text-[9.5px] font-semibold text-[#6B5F52] ring-1 ring-[#E6DCD0]">
                          +{step.latencyDeltaMs}ms
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-1 line-clamp-1 text-xs font-bold text-[#1E1915]">
                      {step.title}
                    </p>
                    <p className="mt-0.5 line-clamp-1 font-mono text-[10px] text-[#7A6D5E]">
                      {step.packetLabel}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Active Step / Active Tier Failure Narration Box + Continuing CTA */}
            <div className="mt-4 flex flex-col justify-between gap-4 rounded-2xl border border-[#EAE0D3] bg-[#FAF6F0] p-4 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                {isFailureActive && failureAssessment ? (
                  <>
                    <div
                      className={`flex items-center gap-1.5 text-xs font-bold ${
                        failureAssessment.severity === 'resilient'
                          ? 'text-emerald-800'
                          : 'text-rose-700'
                      }`}
                    >
                      {failureAssessment.severity === 'resilient' ? (
                        <ShieldCheck className="h-4 w-4 shrink-0" />
                      ) : (
                        <AlertTriangle className="h-4 w-4 shrink-0" />
                      )}
                      <span>{failureAssessment.headline}</span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#4B4138]">
                      <RichText text={failureAssessment.whatHappens} />
                    </p>
                    <p className="mt-1 text-[11px] font-medium text-[#6B5F52]">
                      Tip: Click <strong>Bad</strong>, <strong>Basic</strong>,{' '}
                      <strong>Good</strong>, or <strong>Optimal</strong> above while the
                      fault stays active to watch how each tier survives!
                    </p>
                  </>
                ) : activeStep !== null ? (
                  <>
                    <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#1E1915]">
                      <Sparkles className="h-4 w-4 text-amber-600" />
                      <span>
                        Step {activeStep.stepNumber}: {activeStep.title}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#4B4138]">
                      <RichText text={activeStep.explanation} />
                    </p>
                  </>
                ) : (
                  <>
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#1E1915]">
                      <Sparkles className="h-4 w-4 text-amber-600" />
                      <span>Try it hands-on before reading the theory</span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#5C5146]">
                      Drag any shape on the diagram, press <strong>Play Animation</strong> to
                      follow the request hop-by-hop, or click <strong>Trigger Failure</strong>{' '}
                      on any tier (Bad → Optimal) to watch how the system reacts.
                    </p>
                  </>
                )}
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2">
                {!isFailureActive && !isOnFinalStep ? (
                  <button
                    type="button"
                    data-testid="sim-continue-step-btn"
                    onClick={() => {
                      pauseSimulation();
                      stepForward(totalSteps);
                    }}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-amber-700"
                  >
                    <span>
                      {currentStepIndex < 0
                        ? 'Start Step 1'
                        : `Next: Step ${currentStepIndex + 2}`}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                ) : null}

                <button
                  type="button"
                  data-testid="continue-to-deep-dive-btn"
                  onClick={() => scrollToSection(deepDiveRef)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors ${
                    isOnFinalStep
                      ? 'border-emerald-600 bg-emerald-600 text-white shadow-xs hover:bg-emerald-700'
                      : 'border-[#DFD2C0] bg-[#FFFFFF] text-[#2C241D] hover:border-amber-300 hover:bg-amber-50'
                  }`}
                >
                  <span>Deep-Dive Walkthrough</span>
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* SECTION 02: INTERACTIVE DEEP-DIVE WALKTHROUGH (AFTER STEPS!)      */}
        {/* ================================================================= */}
        <section
          ref={deepDiveRef}
          id="section-deep-dive"
          data-testid="lesson-section-deep-dive"
          className="scroll-mt-16"
        >
          <DeepDiveSimulator
            lesson={lesson}
            onTriggerFailureOnMainDiagram={handleTriggerFailureFromBelow}
          />
        </section>

        {/* ================================================================= */}
        {/* SECTION 03: MATURITY LAB (BAD -> BASIC -> GOOD -> OPTIMAL)        */}
        {/* ================================================================= */}
        <section
          ref={maturityRef}
          id="section-maturity"
          data-testid="lesson-section-maturity"
          className="scroll-mt-16 space-y-6"
        >
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#E5DACB] pb-3">
            <div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-amber-700">
                Section 03 · How Teams Evolve This
              </p>
              <h2 className="mt-0.5 flex items-center gap-2 text-2xl font-extrabold tracking-tight text-[#1E1915]">
                <Layers className="h-5 w-5 text-amber-600" />
                <span>Compare Architectures: Bad → Basic → Good → Optimal</span>
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  triggerFailure();
                  scrollToSection(simulationRef);
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
              >
                <Flame className="h-3.5 w-3.5" />
                <span>Break {activeMaturityTier.toUpperCase()} Tier ↑</span>
              </button>

              <button
                type="button"
                onClick={() => scrollToSection(simulationRef)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#DFD2C0] bg-[#FFFFFF] px-3 py-1.5 text-xs font-bold text-[#3C332B] hover:border-amber-300 hover:bg-amber-50"
              >
                <ArrowUp className="h-3.5 w-3.5 text-amber-600" />
                <span>See Shapes on Diagram</span>
              </button>
            </div>
          </div>

          {/* 4 Interactive Tier Cards */}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {TIER_CONFIGS.map((tier) => {
              const isSelected = activeMaturityTier === tier.key;
              const spec = lesson.maturityTiers[tier.key];
              return (
                <button
                  key={tier.key}
                  type="button"
                  data-testid={`tier-btn-${tier.key}`}
                  aria-pressed={isSelected}
                  onClick={() => setMaturityTier(tier.key)}
                  className={`flex cursor-pointer flex-col rounded-2xl border p-4 text-left transition-all ${
                    isSelected
                      ? tier.activeCardClass
                      : 'border-[#E5DACB] bg-[#FFFFFF] hover:border-[#D4C3AD] hover:bg-[#FFFDF9]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#1E1915]">
                      <span
                        style={{ backgroundColor: tier.dotColor }}
                        className="h-2.5 w-2.5 rounded-full"
                      />
                      {tier.label}
                    </span>
                    <span className="font-mono text-[10px] font-semibold text-[#7A6D5E]">
                      {spec.metrics.infraCost}
                    </span>
                  </div>
                  <p className="mt-1.5 line-clamp-1 text-xs font-bold text-[#2C241D]">
                    {spec.title}
                  </p>
                  <p className="mt-0.5 font-mono text-[10.5px] text-[#6B5F52]">
                    {spec.metrics.latency}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Selected Tier Deep Analysis Card */}
          <div className="rounded-2xl border border-[#E5DACB] bg-[#FFFFFF] p-6 shadow-xs">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="max-w-3xl">
                <h3 className="text-lg font-extrabold text-[#1E1915]">
                  {activeTierSpec.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#4B4138]">
                  <RichText text={activeTierSpec.architectureSummary} />
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[#EDE5D9] bg-[#FAF6F0] px-3 py-1.5 font-mono text-[11px] font-semibold">
                {resolvedTopology.addedNodeIds.length > 0 ||
                resolvedTopology.modifiedNodeIds.length > 0 ||
                resolvedTopology.removedNodeIds.length > 0 ? (
                  <>
                    {resolvedTopology.addedNodeIds.length > 0 ? (
                      <span className="text-emerald-700">
                        +{resolvedTopology.addedNodeIds.length} shapes
                      </span>
                    ) : null}
                    {resolvedTopology.modifiedNodeIds.length > 0 ? (
                      <span className="text-amber-700">
                        ~{resolvedTopology.modifiedNodeIds.length} upgraded
                      </span>
                    ) : null}
                    {resolvedTopology.removedNodeIds.length > 0 ? (
                      <span className="text-rose-700">
                        -{resolvedTopology.removedNodeIds.length} removed
                      </span>
                    ) : null}
                  </>
                ) : (
                  <span className="text-[#6B5F52]">Baseline Architecture</span>
                )}
              </div>
            </div>

            {/* 4-Metric Scoreboard */}
            <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
              <div className="rounded-xl border border-[#EDE5D9] bg-[#FAF6F0] p-3.5">
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#8A7B6B]">
                  Typical Speed
                </span>
                <p className="mt-1 font-mono text-sm font-bold text-[#1E1915]">
                  {activeTierSpec.metrics.latency}
                </p>
              </div>

              <div className="rounded-xl border border-[#EDE5D9] bg-[#FAF6F0] p-3.5">
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#8A7B6B]">
                  Uptime / Reliability
                </span>
                <p className="mt-1 font-mono text-sm font-bold text-[#1E1915]">
                  {activeTierSpec.metrics.reliability}
                </p>
              </div>

              <div className="rounded-xl border border-[#EDE5D9] bg-[#FAF6F0] p-3.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#8A7B6B]">
                    Effort to Run
                  </span>
                  <span
                    className={`font-mono text-[11px] font-bold ${complexityMeta.textClass}`}
                  >
                    {activeTierSpec.metrics.complexity}
                  </span>
                </div>
                <div className="mt-2 grid grid-cols-4 gap-1">
                  {[1, 2, 3, 4].map((seg) => (
                    <span
                      key={seg}
                      className={`h-2 rounded-full ${
                        seg <= complexityMeta.segments
                          ? complexityMeta.barClass
                          : 'bg-[#E5DACB]'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-[#EDE5D9] bg-[#FAF6F0] p-3.5">
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#8A7B6B]">
                  Cloud Bill
                </span>
                <div className="mt-1 flex items-center gap-0.5 font-mono text-base font-extrabold">
                  {[1, 2, 3, 4].map((slot) => (
                    <span
                      key={slot}
                      className={
                        slot <= costLevel ? 'text-amber-600' : 'text-[#D6CBB8]'
                      }
                    >
                      $
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Pros & Cons Matrix */}
            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
                <h4 className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                  <Plus className="h-3.5 w-3.5" />
                  <span>What You Gain</span>
                </h4>
                <ul className="mt-2.5 space-y-2">
                  {activeTierSpec.pros.map((pro, idx) => (
                    <li
                      key={`${activeMaturityTier}-pro-${idx}`}
                      className="flex items-start gap-2 text-xs leading-relaxed text-[#2C241D]"
                    >
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      <span>
                        <RichText text={pro} />
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-4">
                <h4 className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-rose-800">
                  <XCircle className="h-3.5 w-3.5" />
                  <span>The Catch / Trade-Offs</span>
                </h4>
                <ul className="mt-2.5 space-y-2">
                  {activeTierSpec.cons.map((con, idx) => (
                    <li
                      key={`${activeMaturityTier}-con-${idx}`}
                      className="flex items-start gap-2 text-xs leading-relaxed text-[#2C241D]"
                    >
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-500" />
                      <span>
                        <RichText text={con} />
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Full 4-Tier Comparison Table */}
            <div className="mt-5 overflow-x-auto rounded-xl border border-[#EDE5D9]">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#EDE5D9] bg-[#FAF6F0] font-mono text-[10px] uppercase tracking-wider text-[#7A6D5E]">
                    <th className="px-4 py-2.5">Tier</th>
                    <th className="px-4 py-2.5">Setup</th>
                    <th className="px-4 py-2.5">Speed</th>
                    <th className="px-4 py-2.5">Uptime</th>
                    <th className="px-4 py-2.5">Complexity</th>
                    <th className="px-4 py-2.5 text-right">Cost</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0E8DD]">
                  {TIER_CONFIGS.map((tier) => {
                    const spec = lesson.maturityTiers[tier.key];
                    const isSelected = activeMaturityTier === tier.key;
                    return (
                      <tr
                        key={`row-${tier.key}`}
                        onClick={() => setMaturityTier(tier.key)}
                        className={`cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-amber-50/75 font-semibold'
                            : 'hover:bg-[#FAF6F0]'
                        }`}
                      >
                        <td className="px-4 py-2.5">
                          <span className="inline-flex items-center gap-1.5 font-bold text-[#1E1915]">
                            <span
                              style={{ backgroundColor: tier.dotColor }}
                              className="h-2 w-2 rounded-full"
                            />
                            {tier.label}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 text-[#3C332B]">
                          {spec.title}
                        </td>
                        <td className="px-4 py-2.5 font-mono text-[#4B4138]">
                          {spec.metrics.latency}
                        </td>
                        <td className="px-4 py-2.5 font-mono text-[#4B4138]">
                          {spec.metrics.reliability}
                        </td>
                        <td className="px-4 py-2.5 font-mono text-[#4B4138]">
                          {spec.metrics.complexity}
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono font-bold text-amber-700">
                          {spec.metrics.infraCost}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* SECTION 04: HONEST DECISION GUIDE (WHEN TO USE VS OVERKILL)       */}
        {/* ================================================================= */}
        <section
          ref={decisionsRef}
          id="section-decisions"
          data-testid="lesson-section-decisions"
          className="scroll-mt-16 space-y-6"
        >
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#E5DACB] pb-3">
            <div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-amber-700">
                Section 04 · Honest Engineering Advice
              </p>
              <h2 className="mt-0.5 flex items-center gap-2 text-2xl font-extrabold tracking-tight text-[#1E1915]">
                <Scale className="h-5 w-5 text-amber-600" />
                <span>Should You Actually Use This—Or Is It Overkill?</span>
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {/* Use When Column */}
            <div className="space-y-3">
              <h3 className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-wider text-emerald-800">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                <span>When to Use ({useDecisions.length})</span>
              </h3>

              {useDecisions.map((item, idx) => (
                <article
                  key={`use-${idx}`}
                  className="rounded-2xl border border-[#E5DACB] border-l-4 border-l-emerald-500 bg-[#FFFFFF] p-5 shadow-xs"
                >
                  <h4 className="text-sm font-bold text-[#1E1915]">
                    {item.scenario}
                  </h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#5C5146]">
                    <RichText text={item.reasoning} />
                  </p>
                </article>
              ))}
            </div>

            {/* Avoid / Overkill Column */}
            <div className="space-y-3">
              <h3 className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-wider text-rose-800">
                <ShieldAlert className="h-4 w-4 text-rose-600" />
                <span>When NOT to Use / Overkill ({avoidDecisions.length})</span>
              </h3>

              {avoidDecisions.map((item, idx) => (
                <article
                  key={`avoid-${idx}`}
                  className="rounded-2xl border border-[#E5DACB] border-l-4 border-l-rose-500 bg-[#FFFFFF] p-5 shadow-xs"
                >
                  <h4 className="text-sm font-bold text-[#1E1915]">
                    {item.scenario}
                  </h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#5C5146]">
                    <RichText text={item.reasoning} />
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* LESSON FOOTER NAVIGATION */}
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5DACB] pt-6">
          {prevLesson ? (
            <button
              type="button"
              onClick={() => openLesson(prevLesson.id, prevLesson.pillarId)}
              className="flex cursor-pointer items-center gap-2.5 rounded-2xl border border-[#E2D6C5] bg-[#FFFFFF] px-4 py-3 text-left transition-all hover:border-amber-300 hover:bg-[#FFFBF4]"
            >
              <ArrowLeft className="h-4 w-4 text-[#8A7B6B]" />
              <div>
                <p className="font-mono text-[10px] font-bold uppercase text-[#8A7B6B]">
                  Previous Topic
                </p>
                <p className="text-xs font-bold text-[#1E1915]">
                  {prevLesson.title}
                </p>
              </div>
            </button>
          ) : (
            <div />
          )}

          {nextLesson ? (
            <button
              type="button"
              data-testid="lesson-next-btn"
              onClick={() => openLesson(nextLesson.id, nextLesson.pillarId)}
              className="flex cursor-pointer items-center gap-2.5 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-right transition-all hover:bg-amber-100"
            >
              <div>
                <p className="font-mono text-[10px] font-bold uppercase text-amber-800">
                  Up Next in {pillarMeta?.title ?? 'Pillar'}
                </p>
                <p className="text-xs font-bold text-[#1E1915]">
                  {nextLesson.title}
                </p>
              </div>
              <ArrowRight className="h-4 w-4 text-amber-700" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => openTrack(lesson.track)}
              className="inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-emerald-600 px-5 py-3 text-xs font-bold text-white shadow-xs hover:bg-emerald-700"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Back to {primaryTrack.shortName} Track</span>
            </button>
          )}
        </footer>
      </div>
    </div>
  );
}

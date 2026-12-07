'use client';

import { useEffect } from 'react';
import {
  Flame,
  Gauge,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
} from 'lucide-react';
import type { InteractiveLesson, MaturityTierKey } from '@/types/curriculum';
import { computeSimulationState } from '@/lib/topology';
import { useSystemForgeStore } from '@/store';

export interface SimulationTransportBarProps {
  lesson: InteractiveLesson;
}

interface TierPillConfig {
  key: MaturityTierKey;
  label: string;
  activeClass: string;
  dotColor: string;
}

const TIER_PILLS: readonly TierPillConfig[] = [
  {
    key: 'bad',
    label: 'Bad',
    activeClass:
      'border-rose-500/70 bg-rose-500/20 text-rose-200 shadow-[0_0_12px_rgba(244,63,94,0.25)]',
    dotColor: '#F43F5E',
  },
  {
    key: 'basic',
    label: 'Basic',
    activeClass:
      'border-amber-500/70 bg-amber-500/20 text-amber-200 shadow-[0_0_12px_rgba(245,158,11,0.25)]',
    dotColor: '#F59E0B',
  },
  {
    key: 'good',
    label: 'Good',
    activeClass:
      'border-blue-500/70 bg-blue-500/20 text-blue-200 shadow-[0_0_12px_rgba(59,130,246,0.25)]',
    dotColor: '#3B82F6',
  },
  {
    key: 'optimal',
    label: 'Optimal',
    activeClass:
      'border-emerald-500/70 bg-emerald-500/20 text-emerald-200 shadow-[0_0_12px_rgba(16,185,129,0.25)]',
    dotColor: '#10B981',
  },
] as const;

const SPEED_OPTIONS: readonly { label: string; ms: number }[] = [
  { label: '0.7x', ms: 2400 },
  { label: '1x', ms: 1600 },
  { label: '1.8x', ms: 900 },
] as const;

export function SimulationTransportBar({ lesson }: SimulationTransportBarProps) {
  const isPlaying = useSystemForgeStore((s) => s.isPlaying);
  const currentStepIndex = useSystemForgeStore((s) => s.currentStepIndex);
  const isFailureActive = useSystemForgeStore((s) => s.isFailureActive);
  const playbackSpeedMs = useSystemForgeStore((s) => s.playbackSpeedMs);
  const activeMaturityTier = useSystemForgeStore((s) => s.activeMaturityTier);
  const isSandboxMode = useSystemForgeStore((s) => s.isSandboxMode);

  const playSimulation = useSystemForgeStore((s) => s.playSimulation);
  const pauseSimulation = useSystemForgeStore((s) => s.pauseSimulation);
  const stepForward = useSystemForgeStore((s) => s.stepForward);
  const stepBackward = useSystemForgeStore((s) => s.stepBackward);
  const goToStep = useSystemForgeStore((s) => s.goToStep);
  const resetSimulation = useSystemForgeStore((s) => s.resetSimulation);
  const toggleFailure = useSystemForgeStore((s) => s.toggleFailure);
  const clearFailure = useSystemForgeStore((s) => s.clearFailure);
  const setPlaybackSpeedMs = useSystemForgeStore((s) => s.setPlaybackSpeedMs);
  const setMaturityTier = useSystemForgeStore((s) => s.setMaturityTier);
  const toggleSandboxMode = useSystemForgeStore((s) => s.toggleSandboxMode);

  const steps = lesson.simulation.normalFlow;
  const simState = computeSimulationState(
    lesson,
    currentStepIndex,
    isFailureActive,
  );
  const totalSteps = simState.totalSteps;
  const activeStep = simState.currentStep;
  const cumulativeLatencyMs = simState.cumulativeLatencyMs;

  // Playback interval timer while isPlaying is true
  useEffect(() => {
    if (!isPlaying || totalSteps === 0) {
      return;
    }

    const intervalId = window.setInterval(() => {
      const state = useSystemForgeStore.getState();
      if (!state.isPlaying) {
        return;
      }
      if (state.currentStepIndex >= totalSteps - 1) {
        state.pauseSimulation();
        return;
      }
      state.stepForward(totalSteps);
    }, playbackSpeedMs);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [isPlaying, playbackSpeedMs, totalSteps, lesson.id]);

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

  const handleStepForward = () => {
    if (totalSteps === 0) {
      return;
    }
    if (isFailureActive) {
      clearFailure();
    }
    stepForward(totalSteps);
  };

  const handleStepBack = () => {
    if (totalSteps === 0) {
      return;
    }
    if (isFailureActive) {
      clearFailure();
    }
    stepBackward();
  };

  const handleCycleSpeed = () => {
    const currentIndex = SPEED_OPTIONS.findIndex(
      (opt) => opt.ms === playbackSpeedMs,
    );
    const nextOption =
      SPEED_OPTIONS[(currentIndex + 1) % SPEED_OPTIONS.length] ??
      SPEED_OPTIONS[1];
    if (nextOption) {
      setPlaybackSpeedMs(nextOption.ms);
    }
  };

  const activeSpeedLabel =
    SPEED_OPTIONS.find((opt) => opt.ms === playbackSpeedMs)?.label ?? '1x';

  return (
    <div
      data-testid="simulation-transport-bar"
      className={`pointer-events-auto absolute bottom-4 left-1/2 z-30 w-[min(95%,900px)] -translate-x-1/2 rounded-2xl border bg-[#0B1220]/92 px-3.5 py-2.5 backdrop-blur-xl transition-all duration-200 ${
        isFailureActive
          ? 'border-rose-500/65 shadow-[0_14px_40px_rgba(0,0,0,0.65),0_0_28px_rgba(244,63,94,0.28)]'
          : 'border-slate-700/75 shadow-[0_14px_40px_rgba(0,0,0,0.65)]'
      }`}
    >
      {/* Top Row: Step Telemetry + Active Packet / Fault Pill + Step Dots */}
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-2">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          {isFailureActive ? (
            <div className="flex min-w-0 items-center gap-2">
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-rose-500/60 bg-rose-500/20 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-rose-200">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-rose-400" />
                Fault Active
              </span>
              <span className="truncate font-mono text-[11px] text-rose-200/90">
                {lesson.simulation.failureScenario.triggerLabel}
              </span>
            </div>
          ) : activeStep !== null ? (
            <div className="flex min-w-0 items-center gap-2">
              <span className="shrink-0 font-mono text-[11px] font-semibold text-slate-200">
                Step {activeStep.stepNumber} / {totalSteps}
                {cumulativeLatencyMs > 0 ? ` · ${cumulativeLatencyMs}ms` : ''}
              </span>
              <span className="inline-flex min-w-0 max-w-[340px] items-center gap-1.5 rounded-full border border-blue-500/35 bg-blue-500/12 px-2.5 py-0.5 font-mono text-[10px] text-blue-200">
                <span className="h-1.5 w-1.5 shrink-0 animate-pulse rounded-full bg-blue-400" />
                <span className="truncate">{activeStep.packetLabel}</span>
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-2 font-mono text-[11px] text-slate-400">
              <span>Step 0 / {totalSteps}</span>
              <span className="text-slate-600">·</span>
              <span className="truncate text-slate-400">
                Ready — Play or step through request lifecycle
              </span>
            </div>
          )}
        </div>

        {/* Interactive Step Indicator Dots */}
        {totalSteps > 0 ? (
          <div
            className="flex shrink-0 items-center gap-1.5"
            role="group"
            aria-label="Simulation steps"
          >
            {steps.map((step, idx) => {
              const isCurrent = !isFailureActive && idx === currentStepIndex;
              const isPast = !isFailureActive && idx < currentStepIndex;
              return (
                <button
                  key={`step-dot-${step.stepNumber}-${idx}`}
                  type="button"
                  onClick={() => {
                    if (isFailureActive) {
                      clearFailure();
                    }
                    pauseSimulation();
                    goToStep(idx);
                  }}
                  title={`Step ${step.stepNumber}: ${step.title}`}
                  aria-label={`Jump to step ${step.stepNumber}: ${step.title}`}
                  className={`h-2 cursor-pointer rounded-full transition-all duration-150 ${
                    isCurrent
                      ? 'w-5 bg-blue-400 shadow-[0_0_10px_rgba(59,130,246,0.85)]'
                      : isPast
                        ? 'w-2 bg-blue-400/55 hover:bg-blue-300'
                        : 'w-2 bg-slate-600/80 hover:bg-slate-400'
                  }`}
                />
              );
            })}
          </div>
        ) : null}
      </div>

      {/* Bottom Row: Playback Transport | Chaos | Quick Tiers | Sandbox */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        {/* Left: Playback Transport Controls */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            data-testid="sim-play-btn"
            onClick={handleTogglePlay}
            disabled={totalSteps === 0}
            aria-label={isPlaying ? 'Pause simulation' : 'Play simulation'}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-40 ${
              isPlaying
                ? 'border-blue-400/70 bg-blue-500/25 text-blue-100 shadow-[0_0_16px_rgba(59,130,246,0.3)]'
                : 'border-blue-500/45 bg-blue-500/15 text-blue-200 hover:border-blue-400 hover:bg-blue-500/25'
            }`}
          >
            {isPlaying ? (
              <>
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                <span>Play</span>
              </>
            )}
          </button>

          <button
            type="button"
            data-testid="sim-step-back-btn"
            onClick={handleStepBack}
            disabled={currentStepIndex < 0}
            title="Step Back"
            aria-label="Step Back"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-700/80 bg-slate-900/80 text-slate-300 transition-colors hover:border-slate-600 hover:bg-slate-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
          >
            <SkipBack className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            data-testid="sim-step-forward-btn"
            onClick={handleStepForward}
            disabled={totalSteps === 0 || currentStepIndex >= totalSteps - 1}
            title="Step Forward"
            aria-label="Step Forward"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-700/80 bg-slate-900/80 text-slate-300 transition-colors hover:border-slate-600 hover:bg-slate-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
          >
            <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            data-testid="sim-reset-btn"
            onClick={resetSimulation}
            title="Reset Simulation"
            aria-label="Reset Simulation"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-700/80 bg-slate-900/80 text-slate-300 transition-colors hover:border-slate-600 hover:bg-slate-800 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={handleCycleSpeed}
            title="Cycle playback speed"
            aria-label={`Playback speed ${activeSpeedLabel}`}
            className="ml-0.5 inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-slate-800 bg-slate-900/70 px-2 font-mono text-[10px] font-medium text-slate-400 transition-colors hover:border-slate-700 hover:text-slate-200"
          >
            <Gauge className="h-3 w-3" aria-hidden="true" />
            <span>{activeSpeedLabel}</span>
          </button>
        </div>

        {/* Center: Quick Compact Maturity Tier Switcher */}
        <div
          className="flex items-center gap-1 rounded-lg border border-slate-800/90 bg-[#090D16]/85 p-1"
          role="group"
          aria-label="Quick architecture maturity tier switcher"
        >
          {TIER_PILLS.map((tier) => {
            const isSelected = activeMaturityTier === tier.key;
            return (
              <button
                key={tier.key}
                type="button"
                data-testid={`transport-tier-${tier.key}`}
                onClick={() => setMaturityTier(tier.key)}
                aria-pressed={isSelected}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2 py-1 font-mono text-[10px] font-semibold uppercase tracking-wide transition-all ${
                  isSelected
                    ? tier.activeClass
                    : 'border-transparent bg-transparent text-slate-400 hover:bg-slate-800/70 hover:text-slate-200'
                }`}
              >
                <span
                  style={{ backgroundColor: tier.dotColor }}
                  className={`h-1.5 w-1.5 rounded-full ${
                    isSelected ? 'opacity-100' : 'opacity-50'
                  }`}
                />
                <span>{tier.label}</span>
              </button>
            );
          })}
        </div>

        {/* Right: Chaos Fault Trigger + Sandbox Toggle */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            data-testid="sim-failure-btn"
            onClick={toggleFailure}
            aria-pressed={isFailureActive}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-[11px] font-semibold transition-all ${
              isFailureActive
                ? 'border-rose-500 bg-rose-500/25 text-rose-100 shadow-[0_0_20px_rgba(244,63,94,0.45)] hover:bg-rose-500/35'
                : 'border-rose-500/40 bg-rose-500/10 text-rose-300 hover:border-rose-400/70 hover:bg-rose-500/20'
            }`}
          >
            {isFailureActive ? (
              <>
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Recover</span>
              </>
            ) : (
              <>
                <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Trigger Failure</span>
              </>
            )}
          </button>

          <button
            type="button"
            data-testid="sim-sandbox-btn"
            onClick={toggleSandboxMode}
            aria-pressed={isSandboxMode}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-[11px] font-semibold transition-all ${
              isSandboxMode
                ? 'border-violet-400/70 bg-violet-500/20 text-violet-100 shadow-[0_0_16px_rgba(139,92,246,0.3)]'
                : 'border-slate-700/80 bg-slate-900/80 text-slate-300 hover:border-slate-600 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Sandbox</span>
            {isSandboxMode ? (
              <span className="h-1.5 w-1.5 rounded-full bg-violet-300" />
            ) : null}
          </button>
        </div>
      </div>
    </div>
  );
}

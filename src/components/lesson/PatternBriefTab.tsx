'use client';

import {
  OctagonAlert,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Cpu,
  Flame,
  GitBranch,
  Layers,
  Radio,
} from 'lucide-react';
import type { InteractiveLesson } from '@/types/curriculum';
import { computeSimulationState } from '@/lib/topology';
import { useSystemForgeStore } from '@/store';
import { getLessonById } from '@/data';

export interface PatternBriefTabProps {
  lesson: InteractiveLesson;
}

export function PatternBriefTab({ lesson }: PatternBriefTabProps) {
  const currentStepIndex = useSystemForgeStore((s) => s.currentStepIndex);
  const isFailureActive = useSystemForgeStore((s) => s.isFailureActive);
  const setInspectorTab = useSystemForgeStore((s) => s.setInspectorTab);
  const openLesson = useSystemForgeStore((s) => s.openLesson);
  const completedLessonIds = useSystemForgeStore((s) => s.completedLessonIds);

  const simState = computeSimulationState(
    lesson,
    currentStepIndex,
    isFailureActive,
  );
  const totalSteps = simState.totalSteps;
  const activeStep = simState.currentStep;

  return (
    <div className="space-y-5">
      {/* Live Fault Injection Alert Banner (highest priority when active) */}
      {isFailureActive ? (
        <div
          role="alert"
          className="rounded-xl border border-rose-500/60 bg-rose-950/30 p-3.5 shadow-[0_0_24px_rgba(244,63,94,0.16)]"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 animate-pulse rounded-full bg-rose-500 shadow-[0_0_8px_#F43F5E]" />
              <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-rose-300">
                Fault Active on Live Canvas
              </span>
            </div>
            <Flame className="h-4 w-4 text-rose-400" aria-hidden="true" />
          </div>

          <p className="mt-2 text-xs font-semibold text-rose-100">
            {lesson.simulation.failureScenario.triggerLabel}
          </p>
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-rose-200/80">
            {lesson.simulation.failureScenario.rootCause}
          </p>

          <button
            type="button"
            onClick={() => setInspectorTab('failure')}
            className="mt-2.5 inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-rose-500/45 bg-rose-500/15 px-2.5 py-1 font-mono text-[11px] font-medium text-rose-200 transition-colors hover:border-rose-400 hover:bg-rose-500/25"
          >
            <span>Open Failure Lab</span>
            <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </button>
        </div>
      ) : activeStep !== null ? (
        /* Active Simulation Step Narration Banner */
        <div
          aria-live="polite"
          className="rounded-xl border border-blue-500/45 bg-blue-950/25 p-3.5 shadow-[0_0_22px_rgba(59,130,246,0.14)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Radio
                className="h-3.5 w-3.5 animate-pulse text-blue-400"
                aria-hidden="true"
              />
              <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-blue-300">
                Step {activeStep.stepNumber} / {totalSteps}
              </span>
            </div>

            {typeof activeStep.latencyDeltaMs === 'number' ? (
              <span className="inline-flex items-center gap-1 rounded border border-cyan-500/35 bg-cyan-500/10 px-1.5 py-0.5 font-mono text-[10px] font-medium text-cyan-300">
                <Clock className="h-3 w-3" aria-hidden="true" />+
                {activeStep.latencyDeltaMs}ms
              </span>
            ) : null}
          </div>

          <h3 className="mt-2 text-[13px] font-semibold text-slate-100">
            {activeStep.title}
          </h3>

          <div className="mt-1.5 inline-flex max-w-full items-center gap-1.5 rounded border border-blue-400/30 bg-[#0B111E]/90 px-2 py-0.5 font-mono text-[11px] text-blue-200">
            <span className="text-blue-400">PKT</span>
            <span className="truncate">{activeStep.packetLabel}</span>
          </div>

          <p className="mt-2 text-xs leading-relaxed text-slate-200/95">
            {activeStep.explanation}
          </p>
        </div>
      ) : null}

      {/* Pattern Name & Problem Statement ("Why Naive Systems Break") */}
      <section className="rounded-xl border border-slate-800/90 bg-[#0B111E]/90 p-4">
        <div className="flex items-center gap-2">
          <Layers className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" />
          <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-blue-300">
            Architecture Pattern
          </span>
        </div>

        <h3 className="mt-1.5 text-base font-semibold tracking-tight text-slate-50">
          {lesson.concept.patternName}
        </h3>

        <div className="mt-3 rounded-lg border border-amber-500/25 border-l-2 border-l-amber-500 bg-amber-950/15 p-3">
          <div className="flex items-center gap-1.5">
            <OctagonAlert
              className="h-3.5 w-3.5 text-amber-400"
              aria-hidden="true"
            />
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-300">
              Why Naive Systems Break
            </span>
          </div>
          <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-slate-200/95">
            {lesson.concept.problemStatement}
          </p>
        </div>
      </section>

      {/* Under the Hood — Production Mechanics */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
          <div className="flex items-center gap-2">
            <Cpu className="h-4 w-4 text-cyan-400" aria-hidden="true" />
            <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-200">
              Under the Hood — Production Mechanics
            </h3>
          </div>
          <span className="font-mono text-[10px] text-slate-500">INTERNALS</span>
        </div>

        <div className="rounded-lg border border-slate-800/85 bg-slate-900/75 p-3.5">
          <p className="whitespace-pre-line text-xs leading-relaxed text-slate-200/95">
            {lesson.concept.howItWorks}
          </p>
        </div>
      </section>

      {/* Numbered Key Engineering Rules Checklist */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
          <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-200">
            Key Engineering Rules
          </h3>
          <span className="rounded border border-slate-700/80 bg-slate-900 px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
            {lesson.concept.keyEngineeringRules.length} rules
          </span>
        </div>

        <ol className="space-y-2">
          {lesson.concept.keyEngineeringRules.map((rule, index) => (
            <li
              key={`rule-${index}-${rule.slice(0, 24)}`}
              className="flex items-start gap-2.5 rounded-lg border border-slate-800/80 bg-slate-900/65 p-3 transition-colors hover:border-slate-700/85"
            >
              <span className="mt-0.5 flex h-5 w-6 shrink-0 items-center justify-center rounded border border-blue-500/30 bg-blue-500/10 font-mono text-[10px] font-semibold text-blue-300">
                {String(index + 1).padStart(2, '0')}
              </span>
              <p className="text-xs leading-relaxed text-slate-200/95">{rule}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Prerequisites Chips */}
      {lesson.prerequisites.length > 0 ? (
        <section className="space-y-2.5">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
            <div className="flex items-center gap-2">
              <GitBranch
                className="h-3.5 w-3.5 text-violet-400"
                aria-hidden="true"
              />
              <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-200">
                Prerequisites
              </h3>
            </div>
            <span className="font-mono text-[10px] text-slate-500">
              DAG UPSTREAM
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {lesson.prerequisites.map((prereqId) => {
              const prereq = getLessonById(prereqId);
              if (!prereq) {
                return (
                  <span
                    key={prereqId}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/50 px-2.5 py-1.5 font-mono text-[11px] text-slate-500"
                  >
                    {prereqId}
                  </span>
                );
              }

              const isCompleted = completedLessonIds.includes(prereq.id);

              return (
                <button
                  key={prereq.id}
                  type="button"
                  onClick={() => openLesson(prereq.id, prereq.pillarId)}
                  className="group inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900/80 px-2.5 py-1.5 text-left text-xs text-slate-200 transition-all hover:border-blue-500/60 hover:bg-slate-800/90 hover:text-white"
                >
                  {isCompleted ? (
                    <CheckCircle2
                      className="h-3.5 w-3.5 shrink-0 text-emerald-400"
                      aria-hidden="true"
                    />
                  ) : (
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-slate-500 group-hover:bg-blue-400" />
                  )}
                  <span className="font-medium">{prereq.title}</span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-blue-300"
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>
        </section>
      ) : null}
    </div>
  );
}

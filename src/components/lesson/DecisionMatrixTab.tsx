'use client';

import { CheckCircle2, Compass, ShieldAlert, XCircle } from 'lucide-react';
import type { InteractiveLesson, UseCaseDecision } from '@/types/curriculum';

export interface DecisionMatrixTabProps {
  lesson: InteractiveLesson;
}

interface DecisionCardProps {
  decision: UseCaseDecision;
  index: number;
}

function DecisionCard({ decision, index }: DecisionCardProps) {
  const isUse = decision.verdict === 'use';

  return (
    <article
      className={`group rounded-lg border border-slate-800/85 bg-slate-900/75 p-3.5 transition-colors duration-150 ${
        isUse
          ? 'border-l-2 border-l-emerald-500 hover:border-slate-700/90 hover:border-l-emerald-400'
          : 'border-l-2 border-l-rose-500 hover:border-slate-700/90 hover:border-l-rose-400'
      }`}
    >
      <div className="flex items-start gap-2.5">
        <div
          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
            isUse
              ? 'border-emerald-500/35 bg-emerald-500/12 text-emerald-400'
              : 'border-rose-500/35 bg-rose-500/12 text-rose-400'
          }`}
        >
          {isUse ? (
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex items-start justify-between gap-2">
            <h4 className="text-[13px] font-semibold leading-snug text-slate-100">
              {decision.scenario}
            </h4>
            <span
              className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider ${
                isUse
                  ? 'border border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                  : 'border border-rose-500/30 bg-rose-500/10 text-rose-300'
              }`}
            >
              {isUse ? `USE #${index + 1}` : `AVOID #${index + 1}`}
            </span>
          </div>

          <p className="text-xs leading-relaxed text-slate-300/95">
            {decision.reasoning}
          </p>
        </div>
      </div>
    </article>
  );
}

export function DecisionMatrixTab({ lesson }: DecisionMatrixTabProps) {
  const useCases = lesson.whenToUse.filter((item) => item.verdict === 'use');
  const avoidCases = lesson.whenToUse.filter((item) => item.verdict === 'avoid');

  return (
    <div className="space-y-5">
      {/* Header Summary Strip */}
      <div className="rounded-lg border border-slate-800/85 bg-[#0B111E]/90 p-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Compass className="h-4 w-4 text-blue-400" aria-hidden="true" />
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-200">
              Architectural Fit Matrix
            </span>
          </div>
          <div className="flex items-center gap-1.5 font-mono text-[10px]">
            <span className="rounded border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-emerald-300">
              {useCases.length} Fit
            </span>
            <span className="rounded border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 text-rose-300">
              {avoidCases.length} Avoid
            </span>
          </div>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-slate-400">
          Evaluate whether{' '}
          <span className="font-medium text-slate-200">
            {lesson.concept.patternName}
          </span>{' '}
          justifies its operational and infrastructure overhead for your target
          workload.
        </p>
      </div>

      {/* When to Use Section */}
      <section className="space-y-2.5" aria-label="When to Use">
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
          <div className="flex items-center gap-2">
            <CheckCircle2
              className="h-4 w-4 text-emerald-400"
              aria-hidden="true"
            />
            <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
              When to Use
            </h3>
          </div>
          <span className="font-mono text-[10px] text-slate-400">
            PRODUCTION GREEN LIGHT
          </span>
        </div>

        {useCases.length > 0 ? (
          <div className="space-y-2.5">
            {useCases.map((decision, idx) => (
              <DecisionCard
                key={`use-${idx}-${decision.scenario}`}
                decision={decision}
                index={idx}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-slate-800 bg-slate-900/40 p-3 text-xs text-slate-400">
            No recommended scenarios documented for this pattern yet.
          </div>
        )}
      </section>

      {/* When NOT to Use / Overkill Section */}
      <section className="space-y-2.5" aria-label="When NOT to Use or Overkill">
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
          <div className="flex items-center gap-2">
            <ShieldAlert
              className="h-4 w-4 text-rose-400"
              aria-hidden="true"
            />
            <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-rose-300">
              When NOT to Use / Overkill
            </h3>
          </div>
          <span className="font-mono text-[10px] text-slate-400">
            ANTI-PATTERNS
          </span>
        </div>

        {avoidCases.length > 0 ? (
          <div className="space-y-2.5">
            {avoidCases.map((decision, idx) => (
              <DecisionCard
                key={`avoid-${idx}-${decision.scenario}`}
                decision={decision}
                index={idx}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-slate-800 bg-slate-900/40 p-3 text-xs text-slate-400">
            No anti-patterns documented for this pattern yet.
          </div>
        )}
      </section>
    </div>
  );
}

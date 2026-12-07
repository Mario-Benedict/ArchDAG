'use client';

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Clock,
  Cpu,
  DollarSign,
  GitCompareArrows,
  Minus,
  Plus,
  ShieldCheck,
  Table2,
} from 'lucide-react';
import type {
  InteractiveLesson,
  MaturityTierKey,
  MaturityTierSpec,
} from '@/types/curriculum';
import { resolveLessonTopology } from '@/lib/topology';
import { useSystemForgeStore } from '@/store';

export interface MaturityLabTabProps {
  lesson: InteractiveLesson;
}

interface TierVisualConfig {
  key: MaturityTierKey;
  label: string;
  tag: string;
  accentHex: string;
  activeBtnClass: string;
  badgeClass: string;
  cardBorderClass: string;
  rowActiveClass: string;
}

const TIER_ORDER: readonly MaturityTierKey[] = [
  'bad',
  'basic',
  'good',
  'optimal',
] as const;

const TIER_CONFIG_MAP: Record<MaturityTierKey, TierVisualConfig> = {
  bad: {
    key: 'bad',
    label: 'Bad',
    tag: 'ANTI-PATTERN',
    accentHex: '#F43F5E',
    activeBtnClass:
      'border-rose-500/80 bg-rose-500/18 text-rose-100 shadow-[0_0_16px_rgba(244,63,94,0.22)]',
    badgeClass: 'border-rose-500/40 bg-rose-500/15 text-rose-300',
    cardBorderClass: 'border-rose-500/45',
    rowActiveClass: 'bg-rose-500/12 text-rose-100',
  },
  basic: {
    key: 'basic',
    label: 'Basic',
    tag: 'BASELINE',
    accentHex: '#F59E0B',
    activeBtnClass:
      'border-amber-500/80 bg-amber-500/18 text-amber-100 shadow-[0_0_16px_rgba(245,158,11,0.22)]',
    badgeClass: 'border-amber-500/40 bg-amber-500/15 text-amber-300',
    cardBorderClass: 'border-amber-500/45',
    rowActiveClass: 'bg-amber-500/12 text-amber-100',
  },
  good: {
    key: 'good',
    label: 'Good',
    tag: 'PRODUCTION',
    accentHex: '#3B82F6',
    activeBtnClass:
      'border-blue-500/80 bg-blue-500/18 text-blue-100 shadow-[0_0_16px_rgba(59,130,246,0.22)]',
    badgeClass: 'border-blue-500/40 bg-blue-500/15 text-blue-300',
    cardBorderClass: 'border-blue-500/45',
    rowActiveClass: 'bg-blue-500/12 text-blue-100',
  },
  optimal: {
    key: 'optimal',
    label: 'Optimal',
    tag: 'ENTERPRISE',
    accentHex: '#10B981',
    activeBtnClass:
      'border-emerald-500/80 bg-emerald-500/18 text-emerald-100 shadow-[0_0_16px_rgba(16,185,129,0.22)]',
    badgeClass: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
    cardBorderClass: 'border-emerald-500/45',
    rowActiveClass: 'bg-emerald-500/12 text-emerald-100',
  },
};

const TIER_CONFIGS: readonly TierVisualConfig[] = TIER_ORDER.map(
  (key) => TIER_CONFIG_MAP[key],
);

const COMPLEXITY_METER: Record<
  MaturityTierSpec['metrics']['complexity'],
  { level: number; barClass: string; textClass: string }
> = {
  Low: {
    level: 1,
    barClass: 'bg-emerald-400',
    textClass: 'text-emerald-300',
  },
  Medium: {
    level: 2,
    barClass: 'bg-blue-400',
    textClass: 'text-blue-300',
  },
  High: {
    level: 3,
    barClass: 'bg-amber-400',
    textClass: 'text-amber-300',
  },
  'Very High': {
    level: 4,
    barClass: 'bg-rose-400',
    textClass: 'text-rose-300',
  },
};

export function MaturityLabTab({ lesson }: MaturityLabTabProps) {
  const activeMaturityTier = useSystemForgeStore((s) => s.activeMaturityTier);
  const setMaturityTier = useSystemForgeStore((s) => s.setMaturityTier);

  const tierSpec = lesson.maturityTiers[activeMaturityTier];
  const tierVisual = TIER_CONFIG_MAP[activeMaturityTier];
  const complexityInfo = COMPLEXITY_METER[tierSpec.metrics.complexity];
  const costCount = tierSpec.metrics.infraCost.length;

  const resolvedTopology = useMemo(
    () => resolveLessonTopology(lesson, activeMaturityTier),
    [lesson, activeMaturityTier],
  );

  const diffSummary = useMemo(() => {
    const added = resolvedTopology.addedNodeIds.length;
    const modified = resolvedTopology.modifiedNodeIds.length;
    const removed = resolvedTopology.removedNodeIds.length;

    const parts: string[] = [];
    if (added > 0) {
      parts.push(`+${added} ${added === 1 ? 'node' : 'nodes'} added`);
    }
    if (modified > 0) {
      parts.push(`${modified} upgraded`);
    }
    if (removed > 0) {
      parts.push(`-${removed} removed`);
    }

    return {
      added,
      modified,
      removed,
      hasDiff: parts.length > 0,
      text:
        parts.length > 0
          ? `${parts.join(', ')} on live canvas`
          : 'Matches baseline topology on live canvas',
    };
  }, [resolvedTopology]);

  return (
    <div className="space-y-4">
      {/* Interactive 4-Tier Selector */}
      <div
        role="radiogroup"
        aria-label="Architecture maturity tier"
        className="grid grid-cols-4 gap-1.5 rounded-xl border border-slate-800/90 bg-[#090D16]/90 p-1.5"
      >
        {TIER_CONFIGS.map((tier) => {
          const isSelected = activeMaturityTier === tier.key;
          return (
            <button
              key={tier.key}
              type="button"
              role="radio"
              aria-checked={isSelected}
              data-testid={`tier-btn-${tier.key}`}
              onClick={() => setMaturityTier(tier.key)}
              className={`flex cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border px-2 py-2 transition-all duration-150 ${
                isSelected
                  ? tier.activeBtnClass
                  : 'border-transparent bg-slate-900/50 text-slate-400 hover:border-slate-700/80 hover:bg-slate-800/70 hover:text-slate-200'
              }`}
            >
              <span
                style={{ backgroundColor: tier.accentHex }}
                className={`h-1.5 w-6 rounded-full transition-opacity ${
                  isSelected ? 'opacity-100' : 'opacity-40'
                }`}
              />
              <span className="font-mono text-[11px] font-semibold tracking-wide">
                {tier.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Selected Tier Active Details */}
      <motion.div
        key={activeMaturityTier}
        initial={{ opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.16, ease: 'easeOut' }}
        className="space-y-4"
      >
        {/* Tier Header & Architecture Summary */}
        <section
          className={`rounded-xl border bg-[#0B111E]/92 p-4 ${tierVisual.cardBorderClass}`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${tierVisual.badgeClass}`}
            >
              <span
                style={{ backgroundColor: tierVisual.accentHex }}
                className="h-1.5 w-1.5 rounded-full"
              />
              {tierVisual.label} · {tierVisual.tag}
            </span>

            <span className="font-mono text-[10px] text-slate-400">
              {resolvedTopology.nodes.length} nodes ·{' '}
              {resolvedTopology.edges.length} edges
            </span>
          </div>

          <h3 className="mt-2.5 text-[15px] font-semibold leading-snug text-slate-50">
            {tierSpec.title}
          </h3>

          <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
            {tierSpec.architectureSummary}
          </p>

          {/* Live Topology Diff Badge */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800/90 bg-[#090D16]/85 px-2.5 py-2">
            <div className="flex min-w-0 items-center gap-2">
              <GitCompareArrows
                className="h-3.5 w-3.5 shrink-0 text-cyan-400"
                aria-hidden="true"
              />
              <span className="font-mono text-[11px] text-slate-200">
                {diffSummary.text}
              </span>
            </div>

            {diffSummary.hasDiff ? (
              <div className="flex items-center gap-1 font-mono text-[10px]">
                {diffSummary.added > 0 ? (
                  <span className="rounded border border-emerald-500/35 bg-emerald-500/12 px-1.5 py-0.5 text-emerald-300">
                    +{diffSummary.added}
                  </span>
                ) : null}
                {diffSummary.modified > 0 ? (
                  <span className="rounded border border-amber-500/35 bg-amber-500/12 px-1.5 py-0.5 text-amber-300">
                    ~{diffSummary.modified}
                  </span>
                ) : null}
                {diffSummary.removed > 0 ? (
                  <span className="rounded border border-rose-500/35 bg-rose-500/12 px-1.5 py-0.5 text-rose-300">
                    -{diffSummary.removed}
                  </span>
                ) : null}
              </div>
            ) : null}
          </div>
        </section>

        {/* Trade-Off Scoreboard (2x2 Grid) */}
        <section aria-label="Trade-Off Scoreboard" className="grid grid-cols-2 gap-2.5">
          {/* Metric 1: Latency */}
          <div className="rounded-lg border border-slate-800/85 bg-slate-900/75 p-3">
            <div className="flex items-center gap-1.5 text-slate-400">
              <Clock className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider">
                Latency
              </span>
            </div>
            <p className="mt-1.5 font-mono text-xs font-semibold text-slate-100">
              {tierSpec.metrics.latency}
            </p>
          </div>

          {/* Metric 2: Reliability */}
          <div className="rounded-lg border border-slate-800/85 bg-slate-900/75 p-3">
            <div className="flex items-center gap-1.5 text-slate-400">
              <ShieldCheck
                className="h-3.5 w-3.5 text-emerald-400"
                aria-hidden="true"
              />
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider">
                Reliability
              </span>
            </div>
            <p className="mt-1.5 font-mono text-xs font-semibold text-slate-100">
              {tierSpec.metrics.reliability}
            </p>
          </div>

          {/* Metric 3: Complexity (1-4 segmented bar meter) */}
          <div className="rounded-lg border border-slate-800/85 bg-slate-900/75 p-3">
            <div className="flex items-center justify-between gap-1 text-slate-400">
              <div className="flex items-center gap-1.5">
                <Cpu
                  className="h-3.5 w-3.5 text-violet-400"
                  aria-hidden="true"
                />
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider">
                  Complexity
                </span>
              </div>
              <span
                className={`font-mono text-[11px] font-semibold ${complexityInfo.textClass}`}
              >
                {tierSpec.metrics.complexity}
              </span>
            </div>
            <div
              className="mt-2 grid grid-cols-4 gap-1"
              aria-label={`Complexity level ${complexityInfo.level} of 4 (${tierSpec.metrics.complexity})`}
            >
              {[1, 2, 3, 4].map((segment) => (
                <span
                  key={segment}
                  className={`h-1.5 rounded-full transition-colors ${
                    segment <= complexityInfo.level
                      ? complexityInfo.barClass
                      : 'bg-slate-800'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Metric 4: Infra Cost ($ out of $$$$) */}
          <div className="rounded-lg border border-slate-800/85 bg-slate-900/75 p-3">
            <div className="flex items-center gap-1.5 text-slate-400">
              <DollarSign
                className="h-3.5 w-3.5 text-amber-400"
                aria-hidden="true"
              />
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider">
                Infra Cost
              </span>
            </div>
            <div
              className="mt-1.5 flex items-center gap-0.5 font-mono text-sm font-bold tracking-wider"
              aria-label={`Infrastructure cost ${tierSpec.metrics.infraCost} out of $$$$`}
            >
              {[0, 1, 2, 3].map((idx) => (
                <span
                  key={idx}
                  className={
                    idx < costCount ? 'text-amber-300' : 'text-slate-700'
                  }
                >
                  $
                </span>
              ))}
              <span className="ml-1.5 font-mono text-[10px] font-medium text-slate-500">
                ({costCount}/4)
              </span>
            </div>
          </div>
        </section>

        {/* Pros / Cons Matrix */}
        <section
          aria-label="Architectural Pros and Cons"
          className="grid grid-cols-1 gap-2.5"
        >
          {/* Pros Card */}
          <div className="rounded-lg border border-slate-800/85 border-l-2 border-l-emerald-500 bg-slate-900/70 p-3.5">
            <div className="mb-2 flex items-center justify-between">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                Engineering Pros
              </span>
              <span className="font-mono text-[10px] text-slate-500">
                +{tierSpec.pros.length}
              </span>
            </div>
            <ul className="space-y-1.5">
              {tierSpec.pros.map((pro, idx) => (
                <li
                  key={`pro-${idx}-${pro.slice(0, 20)}`}
                  className="flex items-start gap-2 text-xs leading-relaxed text-slate-200"
                >
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border border-emerald-500/35 bg-emerald-500/12 text-emerald-400">
                    <Plus className="h-2.5 w-2.5" aria-hidden="true" />
                  </span>
                  <span>{pro}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Cons Card */}
          <div className="rounded-lg border border-slate-800/85 border-l-2 border-l-rose-500 bg-slate-900/70 p-3.5">
            <div className="mb-2 flex items-center justify-between">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-rose-300">
                Trade-Offs &amp; Cons
              </span>
              <span className="font-mono text-[10px] text-slate-500">
                -{tierSpec.cons.length}
              </span>
            </div>
            <ul className="space-y-1.5">
              {tierSpec.cons.map((con, idx) => (
                <li
                  key={`con-${idx}-${con.slice(0, 20)}`}
                  className="flex items-start gap-2 text-xs leading-relaxed text-slate-200"
                >
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border border-rose-500/35 bg-rose-500/12 text-rose-400">
                    <Minus className="h-2.5 w-2.5" aria-hidden="true" />
                  </span>
                  <span>{con}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </motion.div>

      {/* Compare All 4 Tiers Summary Table */}
      <section className="rounded-xl border border-slate-800/90 bg-[#0B111E]/90 p-3.5">
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Table2 className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            <h4 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-200">
              Compare All 4 Tiers
            </h4>
          </div>
          <span className="font-mono text-[10px] text-slate-500">
            CLICK ROW TO SWAP
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left font-mono text-[11px]">
            <thead>
              <tr className="border-b border-slate-800 text-[10px] uppercase tracking-wider text-slate-500">
                <th className="py-1.5 pr-2 font-medium">Tier</th>
                <th className="px-2 py-1.5 font-medium">Latency</th>
                <th className="px-2 py-1.5 font-medium">Reliability</th>
                <th className="px-2 py-1.5 font-medium">Complex.</th>
                <th className="py-1.5 pl-2 text-right font-medium">Cost</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {TIER_CONFIGS.map((tier) => {
                const spec = lesson.maturityTiers[tier.key];
                const isSelected = activeMaturityTier === tier.key;
                return (
                  <tr
                    key={tier.key}
                    onClick={() => setMaturityTier(tier.key)}
                    className={`cursor-pointer transition-colors ${
                      isSelected
                        ? tier.rowActiveClass
                        : 'text-slate-300 hover:bg-slate-800/50'
                    }`}
                  >
                    <td className="whitespace-nowrap py-2 pr-2 font-semibold">
                      <span className="inline-flex items-center gap-1.5">
                        <span
                          style={{ backgroundColor: tier.accentHex }}
                          className="h-1.5 w-1.5 rounded-full"
                        />
                        {tier.label}
                      </span>
                    </td>
                    <td className="px-2 py-2 text-slate-200">
                      {spec.metrics.latency}
                    </td>
                    <td className="px-2 py-2 text-slate-200">
                      {spec.metrics.reliability}
                    </td>
                    <td className="whitespace-nowrap px-2 py-2 text-slate-300">
                      {spec.metrics.complexity}
                    </td>
                    <td className="whitespace-nowrap py-2 pl-2 text-right font-bold text-amber-300">
                      {spec.metrics.infraCost}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  BrainCircuit,
  CheckCircle2,
  Cpu,
  Database,
  Flame,
  Layers,
  Lightbulb,
  Monitor,
  Network,
  Pause,
  Play,
  Shield,
  ShieldCheck,
  Sparkles,
  Wrench,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import type {
  InteractiveLesson,
  MaturityTierKey,
  NodeCategory,
} from '@/types/curriculum';
import { resolveLessonTopology, resolveTierFailure } from '@/lib/topology';
import { TRACKS } from '@/lib/tracks';
import { useSystemForgeStore } from '@/store';
import { RichText } from './RichText';

export interface DeepDiveSimulatorProps {
  lesson: InteractiveLesson;
  onTriggerFailureOnMainDiagram: () => void;
}

const CATEGORY_ICON: Record<NodeCategory, LucideIcon> = {
  client: Monitor,
  network: Network,
  compute: Cpu,
  database: Database,
  queue: Layers,
  cache: Zap,
  security: Shield,
  ai: BrainCircuit,
  observability: Activity,
};

const TIER_BUTTONS: readonly {
  key: MaturityTierKey;
  label: string;
  dotColor: string;
  activeClass: string;
}[] = [
  {
    key: 'bad',
    label: 'Bad',
    dotColor: '#E11D48',
    activeClass: 'border-rose-400 bg-rose-50 text-rose-900 ring-1 ring-rose-200',
  },
  {
    key: 'basic',
    label: 'Basic',
    dotColor: '#D97706',
    activeClass:
      'border-amber-400 bg-amber-50 text-amber-900 ring-1 ring-amber-200',
  },
  {
    key: 'good',
    label: 'Good',
    dotColor: '#2563EB',
    activeClass: 'border-blue-400 bg-blue-50 text-blue-900 ring-1 ring-blue-200',
  },
  {
    key: 'optimal',
    label: 'Optimal',
    dotColor: '#059669',
    activeClass:
      'border-emerald-400 bg-emerald-50 text-emerald-900 ring-1 ring-emerald-200',
  },
] as const;

const SEVERITY_BADGE = {
  catastrophic: {
    className: 'border-rose-300 bg-rose-100 text-rose-800',
    dotClass: 'bg-rose-600',
  },
  degraded: {
    className: 'border-amber-300 bg-amber-100 text-amber-900',
    dotClass: 'bg-amber-600',
  },
  contained: {
    className: 'border-blue-300 bg-blue-100 text-blue-800',
    dotClass: 'bg-blue-600',
  },
  resilient: {
    className: 'border-emerald-300 bg-emerald-100 text-emerald-800',
    dotClass: 'bg-emerald-600',
  },
} as const;

function splitIntoReadableBeats(text: string): string[] {
  // Split cleanly on numbered sections like "(1)" or sentence boundaries
  const numbered = text.split(/(?=\(\d+\)\s)/g).map((s) => s.trim()).filter(Boolean);
  if (numbered.length >= 2) {
    return numbered;
  }

  const sentences = text
    .split(/(?<=[.!?])\s+(?=[A-Z0-9`*(])/g)
    .map((s) => s.trim())
    .filter(Boolean);

  if (sentences.length <= 2) {
    return [text.trim()];
  }

  // Group into comfortable 1-2 sentence readable beats (max 4 beats)
  const beats: string[] = [];
  const chunkSize = Math.ceil(sentences.length / Math.min(4, sentences.length));
  for (let i = 0; i < sentences.length; i += chunkSize) {
    beats.push(sentences.slice(i, i + chunkSize).join(' '));
  }
  return beats;
}

export function DeepDiveSimulator({
  lesson,
  onTriggerFailureOnMainDiagram,
}: DeepDiveSimulatorProps) {
  const [viewMode, setViewMode] = useState<'walkthrough' | 'read'>('walkthrough');
  const [chapter, setChapter] = useState<number>(0); // 0..3
  const [beatIndex, setBeatIndex] = useState<number>(0);
  const [isAutoWalking, setIsAutoWalking] = useState<boolean>(false);
  const [checkedRules, setCheckedRules] = useState<Record<number, boolean>>({});

  const activeMaturityTier = useSystemForgeStore((s) => s.activeMaturityTier);
  const isFailureActive = useSystemForgeStore((s) => s.isFailureActive);
  const setMaturityTier = useSystemForgeStore((s) => s.setMaturityTier);
  const toggleFailure = useSystemForgeStore((s) => s.toggleFailure);

  // Reset walkthrough state cleanly when switching lessons
  useEffect(() => {
    setChapter(0);
    setBeatIndex(0);
    setIsAutoWalking(false);
    setCheckedRules({});
  }, [lesson.id]);

  const mechanicsBeats = useMemo(
    () => splitIntoReadableBeats(lesson.concept.howItWorks),
    [lesson.concept.howItWorks],
  );

  // Auto-advance animation for Chapter 2 (How It Works Under the Hood)
  useEffect(() => {
    if (!isAutoWalking || viewMode !== 'walkthrough' || chapter !== 1) {
      return;
    }
    const timer = window.setInterval(() => {
      setBeatIndex((prev) => {
        if (prev >= mechanicsBeats.length - 1) {
          setIsAutoWalking(false);
          return prev;
        }
        return prev + 1;
      });
    }, 2400);

    return () => window.clearInterval(timer);
  }, [isAutoWalking, viewMode, chapter, mechanicsBeats.length]);

  const resolvedTopology = useMemo(
    () => resolveLessonTopology(lesson, activeMaturityTier),
    [lesson, activeMaturityTier],
  );

  const tierFailure = useMemo(
    () => resolveTierFailure(lesson, activeMaturityTier, resolvedTopology),
    [lesson, activeMaturityTier, resolvedTopology],
  );

  const badTopology = useMemo(
    () => resolveLessonTopology(lesson, 'bad'),
    [lesson],
  );
  const badFailure = useMemo(
    () => resolveTierFailure(lesson, 'bad', badTopology),
    [lesson, badTopology],
  );

  const sortedBaseNodes = useMemo(
    () =>
      [...lesson.baseDiagram.nodes].sort(
        (a, b) => a.position.x - b.position.x || a.position.y - b.position.y,
      ),
    [lesson.baseDiagram.nodes],
  );

  // Highlighted mini-node index synced with current Chapter 2 beat
  const activeMiniNodeIdx =
    mechanicsBeats.length <= 1
      ? 0
      : Math.min(
          sortedBaseNodes.length - 1,
          Math.floor(
            (beatIndex / Math.max(1, mechanicsBeats.length - 1)) *
              Math.max(1, sortedBaseNodes.length - 1),
          ),
        );

  const nodeLabelById = useMemo(() => {
    const map = new Map<string, string>();
    for (const node of resolvedTopology.nodes) {
      map.set(node.id, node.label);
    }
    return map;
  }, [resolvedTopology.nodes]);

  const understoodCount = Object.values(checkedRules).filter(Boolean).length;
  const severityStyle = SEVERITY_BADGE[tierFailure.severity];

  const chapters = [
    { id: 0, label: '1. The Real Problem', icon: AlertTriangle },
    { id: 1, label: '2. How It Works (Animated)', icon: Sparkles },
    { id: 2, label: '3. Practical Rules', icon: Lightbulb },
    { id: 3, label: '4. Failure By Tier', icon: Flame },
  ] as const;

  return (
    <div className="space-y-5">
      {/* Section Header + Mode Switch (Interactive Walkthrough vs Full Read) */}
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#E5DACB] pb-3.5">
        <div>
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-amber-700">
            Section 02 · Plain-English Deep Dive
          </p>
          <h2 className="mt-0.5 flex items-center gap-2 text-2xl font-extrabold tracking-tight text-[#1E1915]">
            <BookOpen className="h-5 w-5 text-amber-600" />
            <span>How It Really Works (Without the Jargon Wall)</span>
          </h2>
        </div>

        <div
          data-testid="deep-dive-mode-toggle"
          className="flex items-center gap-1 rounded-xl border border-[#E2D6C5] bg-[#F5EFE6] p-1"
          role="tablist"
          aria-label="Deep dive viewing mode"
        >
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'walkthrough'}
            data-testid="deep-dive-mode-sim"
            onClick={() => setViewMode('walkthrough')}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
              viewMode === 'walkthrough'
                ? 'bg-[#FFFFFF] text-[#1E1915] shadow-xs ring-1 ring-[#E2D6C5]'
                : 'text-[#6B5F52] hover:text-[#1E1915]'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-600" />
            <span>Interactive Walkthrough</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'read'}
            data-testid="deep-dive-mode-read"
            onClick={() => {
              setIsAutoWalking(false);
              setViewMode('read');
            }}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
              viewMode === 'read'
                ? 'bg-[#FFFFFF] text-[#1E1915] shadow-xs ring-1 ring-[#E2D6C5]'
                : 'text-[#6B5F52] hover:text-[#1E1915]'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5 text-[#7A6D5E]" />
            <span>Read Full Guide</span>
          </button>
        </div>
      </div>

      {/* ================================================================= */}
      {/* MODE A: INTERACTIVE WALKTHROUGH SIMULATOR                         */}
      {/* ================================================================= */}
      {viewMode === 'walkthrough' ? (
        <div
          data-testid="deep-dive-simulator"
          className="overflow-hidden rounded-3xl border border-[#DFD2C0] bg-[#FFFFFF] shadow-[0_10px_30px_rgba(120,92,58,0.07)]"
        >
          {/* Chapter Progress Strip */}
          <div className="grid grid-cols-2 border-b border-[#EFE7DC] bg-[#FFFBF5] sm:grid-cols-4">
            {chapters.map((item) => {
              const Icon = item.icon;
              const isCurrent = chapter === item.id;
              const isDone = chapter > item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-testid={`deep-dive-chapter-${item.id}`}
                  onClick={() => {
                    setChapter(item.id);
                    setIsAutoWalking(false);
                  }}
                  className={`flex cursor-pointer items-center justify-center gap-2 border-b-2 px-3 py-3 text-xs font-bold transition-all ${
                    isCurrent
                      ? 'border-amber-600 bg-amber-50/75 text-[#1E1915]'
                      : isDone
                        ? 'border-emerald-400 text-emerald-800 hover:bg-[#FAF6F0]'
                        : 'border-transparent text-[#7A6D5E] hover:bg-[#FAF6F0] hover:text-[#1E1915]'
                  }`}
                >
                  {isDone ? (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  ) : (
                    <Icon
                      className={`h-3.5 w-3.5 shrink-0 ${
                        isCurrent ? 'text-amber-600' : 'text-[#9A8B7A]'
                      }`}
                    />
                  )}
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="p-6">
            {/* CHAPTER 0: THE REAL PROBLEM */}
            {chapter === 0 ? (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-amber-800">
                      Think of it this way
                    </span>
                    <h3 className="mt-2 text-lg font-extrabold text-[#1E1915]">
                      Why does the naive approach break in real life?
                    </h3>
                  </div>
                </div>

                {/* Mini Visual: Naive Bottleneck Preview */}
                <div className="rounded-2xl border border-rose-200/80 bg-[#FFF8F6] p-4">
                  <p className="mb-3 font-mono text-[10px] font-bold uppercase tracking-wider text-rose-700">
                    What happens in the naive (“Bad”) setup:
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2.5">
                    {badTopology.nodes.map((node, idx) => {
                      const Icon = CATEGORY_ICON[node.category];
                      const isBottleneck = badFailure.brokenNodeIds.includes(
                        node.id,
                      );
                      return (
                        <div key={node.id} className="flex items-center gap-2.5">
                          <div
                            className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition-all ${
                              isBottleneck
                                ? 'border-rose-400 bg-rose-100/90 text-rose-900 shadow-sm'
                                : 'border-[#E5DACB] bg-white text-[#2C241D]'
                            }`}
                          >
                            <Icon
                              className={`h-4 w-4 ${
                                isBottleneck ? 'text-rose-600' : 'text-[#7A6D5E]'
                              }`}
                            />
                            <span>{node.label}</span>
                            {isBottleneck ? (
                              <span className="rounded bg-rose-600 px-1.5 py-0.5 font-mono text-[9px] text-white">
                                BOTTLENECK
                              </span>
                            ) : null}
                          </div>
                          {idx < badTopology.nodes.length - 1 ? (
                            <ArrowRight className="h-4 w-4 text-rose-400" />
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-2xl border border-[#EDE5D9] bg-[#FFFDF9] p-5 text-sm leading-relaxed text-[#2C241D]">
                  <RichText text={lesson.concept.problemStatement} />
                </div>
              </div>
            ) : null}

            {/* CHAPTER 1: ANIMATED UNDER-THE-HOOD WALKTHROUGH */}
            {chapter === 1 ? (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                      Step-by-step mental model
                    </span>
                    <h3 className="mt-2 text-lg font-extrabold text-[#1E1915]">
                      How {lesson.concept.patternName} solves it
                    </h3>
                  </div>

                  {mechanicsBeats.length > 1 ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        data-testid="deep-dive-autoplay-btn"
                        onClick={() => {
                          if (isAutoWalking) {
                            setIsAutoWalking(false);
                          } else {
                            if (beatIndex >= mechanicsBeats.length - 1) {
                              setBeatIndex(0);
                            }
                            setIsAutoWalking(true);
                          }
                        }}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-amber-600 px-3 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-amber-700"
                      >
                        {isAutoWalking ? (
                          <>
                            <Pause className="h-3.5 w-3.5" />
                            <span>Pause Guide</span>
                          </>
                        ) : (
                          <>
                            <Play className="h-3.5 w-3.5 fill-current" />
                            <span>Auto-Walk</span>
                          </>
                        )}
                      </button>

                      <span className="font-mono text-xs font-bold text-[#7A6D5E]">
                        Part {beatIndex + 1} / {mechanicsBeats.length}
                      </span>
                    </div>
                  ) : null}
                </div>

                {/* Live Mini Component Strip highlighting the moving parts */}
                <div className="rounded-2xl border border-[#E6DCD0] bg-[#FAF6F0] p-4">
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    {sortedBaseNodes.map((node, idx) => {
                      const Icon = CATEGORY_ICON[node.category];
                      const trackColor =
                        TRACKS[node.tracks[0] ?? lesson.track].accentHex;
                      const isLit = idx === activeMiniNodeIdx;
                      const isPassed = idx < activeMiniNodeIdx;

                      return (
                        <div key={node.id} className="flex items-center gap-2">
                          <div
                            style={
                              isLit
                                ? {
                                    borderColor: trackColor,
                                    boxShadow: `0 0 0 3px ${trackColor}28`,
                                  }
                                : undefined
                            }
                            className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition-all duration-300 ${
                              isLit
                                ? 'scale-105 bg-white text-[#1E1915]'
                                : isPassed
                                  ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900'
                                  : 'border-[#E5DACB] bg-white/75 text-[#7A6D5E]'
                            }`}
                          >
                            <Icon
                              style={isLit ? { color: trackColor } : undefined}
                              className="h-4 w-4 shrink-0"
                            />
                            <span className="max-w-[140px] truncate">
                              {node.label}
                            </span>
                          </div>

                          {idx < sortedBaseNodes.length - 1 ? (
                            <ArrowRight
                              className={`h-4 w-4 transition-colors ${
                                idx < activeMiniNodeIdx
                                  ? 'text-emerald-500'
                                  : idx === activeMiniNodeIdx
                                    ? 'animate-pulse text-amber-600'
                                    : 'text-[#CFC3B2]'
                              }`}
                            />
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Active Explanation Beat Card */}
                <div className="rounded-2xl border border-amber-200 bg-amber-50/45 p-5">
                  <p className="text-sm leading-relaxed text-[#241E18]">
                    <RichText
                      text={
                        mechanicsBeats[beatIndex] ?? lesson.concept.howItWorks
                      }
                    />
                  </p>

                  {mechanicsBeats.length > 1 ? (
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-amber-200/70 pt-3">
                      <div className="flex items-center gap-1.5">
                        {mechanicsBeats.map((_, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              setIsAutoWalking(false);
                              setBeatIndex(idx);
                            }}
                            aria-label={`Explanation part ${idx + 1}`}
                            className={`h-2.5 cursor-pointer rounded-full transition-all ${
                              idx === beatIndex
                                ? 'w-7 bg-amber-600'
                                : idx < beatIndex
                                  ? 'w-2.5 bg-emerald-500'
                                  : 'w-2.5 bg-[#DDD1C0] hover:bg-amber-400'
                            }`}
                          />
                        ))}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={beatIndex === 0}
                          onClick={() => {
                            setIsAutoWalking(false);
                            setBeatIndex((p) => Math.max(0, p - 1));
                          }}
                          className="cursor-pointer rounded-lg border border-[#E2D6C5] bg-white px-2.5 py-1 text-xs font-semibold text-[#5C5146] hover:bg-[#FAF6F0] disabled:opacity-40"
                        >
                          Prev Part
                        </button>
                        <button
                          type="button"
                          data-testid="deep-dive-next-beat-btn"
                          disabled={beatIndex >= mechanicsBeats.length - 1}
                          onClick={() => {
                            setIsAutoWalking(false);
                            setBeatIndex((p) =>
                              Math.min(mechanicsBeats.length - 1, p + 1),
                            );
                          }}
                          className="cursor-pointer rounded-lg bg-[#1E1915] px-2.5 py-1 text-xs font-bold text-white hover:bg-[#362E27] disabled:opacity-40"
                        >
                          Next Part →
                        </button>
                      </div>
                    </div>
                  ) : null}
                </div>
              </div>
            ) : null}

            {/* CHAPTER 2: PRACTICAL RULES OF THUMB */}
            {chapter === 2 ? (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-blue-800">
                      Rules of thumb
                    </span>
                    <h3 className="mt-2 text-lg font-extrabold text-[#1E1915]">
                      Keep these practical habits in mind (click to check off)
                    </h3>
                  </div>
                  <span className="rounded-full border border-[#E5DACB] bg-[#FAF6F0] px-3 py-1 font-mono text-xs font-bold text-[#5C5146]">
                    {understoodCount} / {lesson.concept.keyEngineeringRules.length}{' '}
                    checked
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {lesson.concept.keyEngineeringRules.map((rule, idx) => {
                    const isChecked = checkedRules[idx] === true;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() =>
                          setCheckedRules((prev) => ({
                            ...prev,
                            [idx]: !prev[idx],
                          }))
                        }
                        className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 text-left transition-all ${
                          isChecked
                            ? 'border-emerald-300 bg-emerald-50/70'
                            : 'border-[#E8DED0] bg-[#FFFDF9] hover:border-amber-300 hover:bg-amber-50/35'
                        }`}
                      >
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg font-mono text-[11px] font-extrabold ${
                            isChecked
                              ? 'bg-emerald-600 text-white'
                              : 'bg-amber-100 text-amber-900'
                          }`}
                        >
                          {isChecked ? (
                            <CheckCircle2 className="h-4 w-4" />
                          ) : (
                            String(idx + 1).padStart(2, '0')
                          )}
                        </span>
                        <span className="text-xs leading-relaxed text-[#2C241D]">
                          <RichText text={rule} />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {/* CHAPTER 3: FAILURE BY TIER (INTERACTIVE CHAOS COMPARISON) */}
            {chapter === 3 ? (
              <div data-testid="lesson-failure-deep-dive" className="space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-rose-800">
                      Chaos test across every tier
                    </span>
                    <h3 className="mt-2 text-lg font-extrabold text-[#1E1915]">
                      What happens if “{lesson.simulation.failureScenario.triggerLabel}” hits?
                    </h3>
                  </div>

                  <button
                    type="button"
                    data-testid="failure-panel-trigger-btn"
                    onClick={onTriggerFailureOnMainDiagram}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                      isFailureActive
                        ? 'border border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                        : 'bg-rose-600 text-white shadow-xs hover:bg-rose-700'
                    }`}
                  >
                    {isFailureActive ? (
                      <>
                        <ShieldCheck className="h-3.5 w-3.5" />
                        <span>Clear Fault on Diagram</span>
                      </>
                    ) : (
                      <>
                        <Flame className="h-3.5 w-3.5" />
                        <span>Break Main Diagram ({activeMaturityTier.toUpperCase()}) ↑</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Compare all 4 tiers' response to the exact same failure */}
                <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#E8DED0] bg-[#FAF6F0] p-2.5">
                  <span className="px-1.5 text-xs font-bold text-[#5C5146]">
                    Test outage on tier:
                  </span>
                  {TIER_BUTTONS.map((tier) => {
                    const isSelected = activeMaturityTier === tier.key;
                    return (
                      <button
                        key={tier.key}
                        type="button"
                        data-testid={`failure-tier-switch-${tier.key}`}
                        onClick={() => setMaturityTier(tier.key)}
                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-all ${
                          isSelected
                            ? tier.activeClass
                            : 'border-transparent bg-white/80 text-[#6B5F52] hover:bg-white hover:text-[#1E1915]'
                        }`}
                      >
                        <span
                          style={{ backgroundColor: tier.dotColor }}
                          className="h-2 w-2 rounded-full"
                        />
                        <span>{tier.label}</span>
                      </button>
                    );
                  })}

                  <span
                    className={`ml-auto inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10.5px] font-bold ${severityStyle.className}`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${severityStyle.dotClass}`}
                    />
                    {tierFailure.severityLabel}
                  </span>
                </div>

                {/* Broken vs Failover shapes pills */}
                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-rose-700">
                    Hit by fault:
                  </span>
                  {tierFailure.brokenNodeIds.map((nid) => (
                    <span
                      key={nid}
                      className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2 py-0.5 font-mono font-semibold text-rose-800"
                    >
                      <Zap className="h-3 w-3 text-rose-500" />
                      {nodeLabelById.get(nid) ?? nid}
                    </span>
                  ))}

                  {tierFailure.healthyFailoverNodeIds.length > 0 ? (
                    <>
                      <span className="ml-2 font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                        Still serving / Failover:
                      </span>
                      {tierFailure.healthyFailoverNodeIds.slice(0, 3).map((nid) => (
                        <span
                          key={nid}
                          className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-mono font-semibold text-emerald-800"
                        >
                          <ShieldCheck className="h-3 w-3 text-emerald-600" />
                          {nodeLabelById.get(nid) ?? nid}
                        </span>
                      ))}
                    </>
                  ) : null}
                </div>

                {/* 3 Plain-English Incident Cards */}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div className="rounded-xl border border-rose-200 bg-rose-50/45 p-4">
                    <div className="flex items-center gap-1.5 text-rose-800">
                      <Flame className="h-4 w-4" />
                      <h4 className="font-mono text-[10.5px] font-bold uppercase tracking-wider">
                        What Actually Happens
                      </h4>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[#3D342B]">
                      <RichText text={tierFailure.whatHappens} />
                    </p>
                  </div>

                  <div className="rounded-xl border border-amber-200 bg-amber-50/45 p-4">
                    <div className="flex items-center gap-1.5 text-amber-900">
                      <AlertOctagon className="h-4 w-4" />
                      <h4 className="font-mono text-[10.5px] font-bold uppercase tracking-wider">
                        Root Cause Here
                      </h4>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[#3D342B]">
                      <RichText text={tierFailure.whyItHappensHere} />
                    </p>
                  </div>

                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/45 p-4">
                    <div className="flex items-center gap-1.5 text-emerald-800">
                      <Wrench className="h-4 w-4" />
                      <h4 className="font-mono text-[10.5px] font-bold uppercase tracking-wider">
                        How to Fix / Harden
                      </h4>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[#3D342B]">
                      <RichText text={tierFailure.howToImprove} />
                    </p>
                  </div>
                </div>
              </div>
            ) : null}

            {/* Walkthrough Footer Next/Prev Chapter Bar */}
            <div className="mt-6 flex items-center justify-between border-t border-[#EFE7DC] pt-4">
              <button
                type="button"
                disabled={chapter === 0}
                onClick={() => {
                  setIsAutoWalking(false);
                  setChapter((c) => Math.max(0, c - 1));
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#E2D6C5] bg-[#FAF6F0] px-3.5 py-2 text-xs font-semibold text-[#5C5146] hover:bg-[#EFE7DC] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Previous Chapter</span>
              </button>

              {chapter < 3 ? (
                <button
                  type="button"
                  data-testid="deep-dive-next-chapter-btn"
                  onClick={() => {
                    setIsAutoWalking(false);
                    setChapter((c) => Math.min(3, c + 1));
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-amber-600 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-amber-700"
                >
                  <span>Continue: {chapters[chapter + 1]?.label}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => toggleFailure()}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-800 hover:bg-rose-100"
                >
                  <Flame className="h-3.5 w-3.5" />
                  <span>
                    {isFailureActive
                      ? 'Stop Active Chaos Test'
                      : 'Toggle Chaos Test Live'}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* =============================================================== */
        /* MODE B: READ FULL GUIDE (EXPANDED CLEAN EDITORIAL VIEW)         */
        /* =============================================================== */
        <div data-testid="deep-dive-full-read" className="space-y-5">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">
            <article className="rounded-2xl border border-amber-200 bg-amber-50/55 p-6 lg:col-span-2">
              <div className="flex items-center gap-2 text-amber-800">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <h3 className="font-mono text-[11px] font-bold uppercase tracking-wider">
                  What Breaks Without This Pattern
                </h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#3D342B]">
                <RichText text={lesson.concept.problemStatement} />
              </p>
            </article>

            <article className="rounded-2xl border border-[#E5DACB] bg-[#FFFFFF] p-6 shadow-xs lg:col-span-3">
              <div className="flex items-center gap-2 text-[#1E1915]">
                <Cpu className="h-4 w-4 shrink-0 text-amber-600" />
                <h3 className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#6B5F52]">
                  How It Works Under the Hood
                </h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#2C241D]">
                <RichText text={lesson.concept.howItWorks} />
              </p>
            </article>
          </div>

          <div className="rounded-2xl border border-[#E5DACB] bg-[#FFFFFF] p-6 shadow-xs">
            <h3 className="mb-4 font-mono text-xs font-bold uppercase tracking-wider text-[#6B5F52]">
              Practical Rules of Thumb
            </h3>
            <ol className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {lesson.concept.keyEngineeringRules.map((rule, index) => (
                <li
                  key={`${lesson.id}-rule-${index}`}
                  className="flex items-start gap-3 rounded-xl border border-[#EDE5D9] bg-[#FFFDF9] p-3.5"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-amber-100 font-mono text-[11px] font-extrabold text-amber-900">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="text-xs leading-relaxed text-[#2F2720]">
                    <RichText text={rule} />
                  </span>
                </li>
              ))}
            </ol>
          </div>

          <div
            data-testid="lesson-failure-deep-dive"
            className="rounded-2xl border border-rose-200 bg-[#FFFFFF] p-6 shadow-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rose-100 pb-4">
              <div>
                <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-rose-700">
                  Failure Mode on Active Tier ({activeMaturityTier.toUpperCase()}) ·{' '}
                  {tierFailure.severityLabel}
                </p>
                <h3 className="mt-0.5 text-base font-extrabold text-[#1E1915]">
                  {tierFailure.headline}
                </h3>
              </div>

              <button
                type="button"
                data-testid="failure-panel-trigger-btn"
                onClick={onTriggerFailureOnMainDiagram}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                  isFailureActive
                    ? 'border border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                    : 'bg-rose-600 text-white shadow-xs hover:bg-rose-700'
                }`}
              >
                <Flame className="h-3.5 w-3.5" />
                <span>
                  {isFailureActive
                    ? 'Clear Fault & Recover'
                    : 'Trigger Failure on Diagram ↑'}
                </span>
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-4">
                <h4 className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-rose-800">
                  What Happens
                </h4>
                <p className="mt-2 text-xs leading-relaxed text-[#3D342B]">
                  <RichText text={tierFailure.whatHappens} />
                </p>
              </div>
              <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4">
                <h4 className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-amber-900">
                  Root Cause
                </h4>
                <p className="mt-2 text-xs leading-relaxed text-[#3D342B]">
                  <RichText text={tierFailure.whyItHappensHere} />
                </p>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
                <h4 className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-emerald-800">
                  How to Harden
                </h4>
                <p className="mt-2 text-xs leading-relaxed text-[#3D342B]">
                  <RichText text={tierFailure.howToImprove} />
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

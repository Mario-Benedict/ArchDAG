'use client';

import { motion } from 'framer-motion';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Flame,
  GitMerge,
  Layers,
  PanelRightClose,
  PanelRightOpen,
  Scale,
  type LucideIcon,
} from 'lucide-react';
import type {
  DifficultyLevel,
  InspectorTab,
  InteractiveLesson,
  TrackId,
} from '@/types/curriculum';
import { getPillarById, getTrackMeta } from '@/lib/tracks';
import { useSystemForgeStore } from '@/store';
import { PatternBriefTab } from './PatternBriefTab';
import { MaturityLabTab } from './MaturityLabTab';
import { DecisionMatrixTab } from './DecisionMatrixTab';
import { FailureAnalysisTab } from './FailureAnalysisTab';

export interface LessonInspectorDrawerProps {
  lesson: InteractiveLesson;
}

const DIFFICULTY_BADGES: Record<
  DifficultyLevel,
  { label: string; className: string }
> = {
  beginner: {
    label: 'Beginner',
    className: 'border-emerald-500/35 bg-emerald-500/12 text-emerald-300',
  },
  intermediate: {
    label: 'Intermediate',
    className: 'border-sky-500/35 bg-sky-500/12 text-sky-300',
  },
  advanced: {
    label: 'Advanced',
    className: 'border-amber-500/35 bg-amber-500/12 text-amber-300',
  },
  enterprise: {
    label: 'Enterprise',
    className: 'border-violet-500/40 bg-violet-500/15 text-violet-300',
  },
};

interface TabDefinition {
  id: InspectorTab;
  label: string;
  testId: string;
  icon: LucideIcon;
}

const INSPECTOR_TABS: readonly TabDefinition[] = [
  {
    id: 'brief',
    label: 'Pattern Brief',
    testId: 'inspector-tab-brief',
    icon: BookOpen,
  },
  {
    id: 'maturity',
    label: 'Maturity Lab',
    testId: 'inspector-tab-maturity',
    icon: Layers,
  },
  {
    id: 'decisions',
    label: 'When to Use',
    testId: 'inspector-tab-decisions',
    icon: Scale,
  },
  {
    id: 'failure',
    label: 'Failure Lab',
    testId: 'inspector-tab-failure',
    icon: Flame,
  },
] as const;

export function LessonInspectorDrawer({ lesson }: LessonInspectorDrawerProps) {
  const isInspectorOpen = useSystemForgeStore((s) => s.isInspectorOpen);
  const activeInspectorTab = useSystemForgeStore((s) => s.activeInspectorTab);
  const isFailureActive = useSystemForgeStore((s) => s.isFailureActive);
  const completedLessonIds = useSystemForgeStore((s) => s.completedLessonIds);

  const toggleInspector = useSystemForgeStore((s) => s.toggleInspector);
  const setInspectorTab = useSystemForgeStore((s) => s.setInspectorTab);
  const toggleLessonComplete = useSystemForgeStore(
    (s) => s.toggleLessonComplete,
  );

  const isMastered = completedLessonIds.includes(lesson.id);
  const primaryTrackMeta = getTrackMeta(lesson.track);
  const pillarMeta = getPillarById(lesson.pillarId);
  const difficultyBadge = DIFFICULTY_BADGES[lesson.difficulty];

  const allTrackIds: TrackId[] = [
    lesson.track,
    ...(lesson.secondaryTracks ?? []),
  ];
  const isMergeLesson = allTrackIds.length > 1;

  // Collapsed state: floating vertical re-open handle on the right edge
  if (!isInspectorOpen) {
    return (
      <motion.button
        type="button"
        data-testid="inspector-reopen-btn"
        onClick={toggleInspector}
        initial={{ opacity: 0, x: 12 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.16, ease: 'easeOut' }}
        aria-label="Open Engineering Inspector Drawer"
        title="Open Engineering Inspector"
        className={`absolute right-3 top-1/2 z-30 flex -translate-y-1/2 cursor-pointer flex-col items-center gap-2.5 rounded-xl border bg-[#0F1624]/92 px-2.5 py-3.5 text-slate-200 shadow-[0_12px_32px_rgba(0,0,0,0.55)] backdrop-blur-md transition-colors hover:bg-slate-800/95 hover:text-white ${
          isFailureActive
            ? 'border-rose-500/70 shadow-[0_12px_32px_rgba(0,0,0,0.55),0_0_20px_rgba(244,63,94,0.3)]'
            : 'border-slate-700/80 hover:border-slate-600'
        }`}
      >
        <div className="relative">
          <PanelRightOpen className="h-4 w-4 text-blue-400" aria-hidden="true" />
          {isFailureActive ? (
            <span className="absolute -right-1 -top-1 flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-rose-500" />
            </span>
          ) : null}
        </div>
        <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-300 [writing-mode:vertical-rl]">
          Inspector
        </span>
      </motion.button>
    );
  }

  return (
    <motion.aside
      data-testid="inspector-drawer"
      aria-label="Engineering Lesson Inspector"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.18, ease: 'easeOut' }}
      className="relative z-20 flex h-full w-full shrink-0 flex-col border-l border-slate-800/80 bg-[#0F1624]/92 backdrop-blur-md md:w-[35%] md:min-w-[380px] md:max-w-[500px]"
    >
      {/* Top Blueprint Domain Accent Bar */}
      <div
        style={{
          background: isMergeLesson
            ? `linear-gradient(90deg, ${allTrackIds
                .map((tid) => getTrackMeta(tid).accentHex)
                .join(', ')})`
            : primaryTrackMeta.accentHex,
        }}
        className="h-[2px] w-full shrink-0 opacity-90"
      />

      {/* Drawer Header */}
      <header className="shrink-0 border-b border-slate-800/85 bg-[#0B111E]/75 px-4 pb-3.5 pt-3.5">
        {/* Top Meta Row: Track Pills + Difficulty + Collapse Button */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {allTrackIds.map((trackId) => {
              const meta = getTrackMeta(trackId);
              return (
                <span
                  key={trackId}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wide ${meta.bgTintClass} ${meta.borderClass} ${meta.textClass}`}
                >
                  <span
                    style={{ backgroundColor: meta.accentHex }}
                    className="h-1.5 w-1.5 rounded-full"
                  />
                  <span>{meta.shortName}</span>
                </span>
              );
            })}

            {isMergeLesson ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-slate-700/80 bg-slate-800/75 px-2 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-wider text-slate-300">
                <GitMerge className="h-2.5 w-2.5 text-cyan-400" aria-hidden="true" />
                Merge
              </span>
            ) : null}

            <span
              className={`inline-flex items-center rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wide ${difficultyBadge.className}`}
            >
              {difficultyBadge.label}
            </span>
          </div>

          <button
            type="button"
            onClick={toggleInspector}
            title="Collapse Inspector Drawer"
            aria-label="Collapse Inspector Drawer"
            className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-800 bg-slate-900/80 text-slate-400 transition-colors hover:border-slate-700 hover:bg-slate-800 hover:text-slate-100"
          >
            <PanelRightClose className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Pillar Context Subtitle */}
        {pillarMeta ? (
          <p className="mt-2 truncate font-mono text-[10px] uppercase tracking-wider text-slate-500">
            {pillarMeta.title} · Stage {String(lesson.order).padStart(2, '0')}
          </p>
        ) : null}

        {/* Lesson Title & Tagline */}
        <h2 className="mt-1 text-base font-semibold leading-snug tracking-tight text-slate-50">
          {lesson.title}
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-slate-400">
          {lesson.tagline}
        </p>

        {/* Mastery Toggle Bar */}
        <div className="mt-3 flex items-center justify-between gap-2">
          <button
            type="button"
            data-testid="lesson-master-btn"
            onClick={() => toggleLessonComplete(lesson.id)}
            aria-pressed={isMastered}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-[11px] font-semibold transition-all duration-150 ${
              isMastered
                ? 'border-emerald-500/60 bg-emerald-500/18 text-emerald-200 shadow-[0_0_16px_rgba(16,185,129,0.18)] hover:bg-emerald-500/25'
                : 'border-slate-700/85 bg-slate-900/85 text-slate-200 hover:border-emerald-500/50 hover:bg-slate-800 hover:text-emerald-200'
            }`}
          >
            {isMastered ? (
              <>
                <CheckCircle2
                  className="h-3.5 w-3.5 text-emerald-400"
                  aria-hidden="true"
                />
                <span>Mastered ✓</span>
              </>
            ) : (
              <>
                <Award className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                <span>Mark Mastered</span>
              </>
            )}
          </button>

          <span className="font-mono text-[10px] text-slate-500">
            {lesson.simulation.normalFlow.length} sim steps
          </span>
        </div>
      </header>

      {/* 4 Inspector Tab Triggers */}
      <nav
        role="tablist"
        aria-label="Lesson Inspector Sections"
        className="grid shrink-0 grid-cols-4 border-b border-slate-800/85 bg-[#090E1A]/85 px-1.5 pt-1.5"
      >
        {INSPECTOR_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeInspectorTab === tab.id;
          const isFailureTab = tab.id === 'failure';

          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              data-testid={tab.testId}
              onClick={() => setInspectorTab(tab.id)}
              style={{
                borderBottomColor: isActive
                  ? isFailureTab
                    ? '#F43F5E'
                    : primaryTrackMeta.accentHex
                  : 'transparent',
              }}
              className={`relative flex cursor-pointer flex-col items-center justify-center gap-1 rounded-t-md border-b-2 px-1 py-2 transition-colors ${
                isActive
                  ? isFailureTab
                    ? 'bg-rose-500/10 text-rose-200'
                    : 'bg-slate-800/55 text-slate-50'
                  : 'text-slate-400 hover:bg-slate-800/35 hover:text-slate-200'
              }`}
            >
              <div className="relative flex items-center justify-center">
                <Icon
                  className={`h-3.5 w-3.5 ${
                    isFailureTab && (isFailureActive || isActive)
                      ? 'text-rose-400'
                      : isActive
                        ? 'text-slate-100'
                        : 'text-slate-400'
                  }`}
                  aria-hidden="true"
                />
                {isFailureTab && isFailureActive ? (
                  <span
                    data-testid="failure-tab-active-dot"
                    className="absolute -right-2 -top-1 flex h-2 w-2"
                    aria-label="Active fault indicator"
                  >
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-80" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-rose-500 shadow-[0_0_6px_#F43F5E]" />
                  </span>
                ) : null}
              </div>
              <span className="whitespace-nowrap font-mono text-[10px] font-medium tracking-tight">
                {tab.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Scrollable Active Tab Content */}
      <div
        role="tabpanel"
        className="min-h-0 flex-1 overflow-y-auto px-4 py-4"
      >
        <motion.div
          key={`${lesson.id}-${activeInspectorTab}`}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.16, ease: 'easeOut' }}
        >
          {activeInspectorTab === 'brief' ? (
            <PatternBriefTab lesson={lesson} />
          ) : activeInspectorTab === 'maturity' ? (
            <MaturityLabTab lesson={lesson} />
          ) : activeInspectorTab === 'decisions' ? (
            <DecisionMatrixTab lesson={lesson} />
          ) : (
            <FailureAnalysisTab lesson={lesson} />
          )}
        </motion.div>
      </div>
    </motion.aside>
  );
}

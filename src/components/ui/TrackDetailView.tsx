'use client';

import { useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  GitMerge,
  Layers,
  Map as MapIcon,
  Play,
  Sparkles,
} from 'lucide-react';
import type { DifficultyLevel, TrackId } from '@/types/curriculum';
import {
  getLessonsByPillar,
  getLessonsByTrack,
  MERGE_LESSONS,
} from '@/data';
import { getMergePillars, getPillarsByTrack, TRACKS } from '@/lib/tracks';
import { useSystemForgeStore } from '@/store';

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

export interface TrackDetailViewProps {
  mode: 'track' | 'merges';
  trackId?: TrackId;
}

export function TrackDetailView({ mode, trackId }: TrackDetailViewProps) {
  const completedLessonIds = useSystemForgeStore((s) => s.completedLessonIds);
  const goToHub = useSystemForgeStore((s) => s.goToHub);
  const goToMacro = useSystemForgeStore((s) => s.goToMacro);
  const clearTrackFilters = useSystemForgeStore((s) => s.clearTrackFilters);
  const toggleTrackFilter = useSystemForgeStore((s) => s.toggleTrackFilter);
  const setShowMergesOnly = useSystemForgeStore((s) => s.setShowMergesOnly);
  const openPillar = useSystemForgeStore((s) => s.openPillar);
  const openLesson = useSystemForgeStore((s) => s.openLesson);

  const completedSet = useMemo(
    () => new Set(completedLessonIds),
    [completedLessonIds],
  );

  const resolvedTrack =
    mode === 'track' && trackId ? TRACKS[trackId] : undefined;

  const pillars = useMemo(() => {
    if (mode === 'merges') {
      return getMergePillars();
    }
    return trackId ? getPillarsByTrack(trackId) : [];
  }, [mode, trackId]);

  const allTrackLessons = useMemo(() => {
    if (mode === 'merges') {
      return MERGE_LESSONS;
    }
    if (!trackId) {
      return [];
    }
    return getLessonsByTrack(trackId).filter(
      (l) => (l.secondaryTracks?.length ?? 0) === 0,
    );
  }, [mode, trackId]);

  const masteredCount = allTrackLessons.filter((l) =>
    completedSet.has(l.id),
  ).length;
  const pct =
    allTrackLessons.length > 0
      ? Math.round((masteredCount / allTrackLessons.length) * 100)
      : 0;

  const handleOpenFilteredGraph = () => {
    clearTrackFilters();
    if (mode === 'merges') {
      setShowMergesOnly(true);
    } else if (trackId) {
      toggleTrackFilter(trackId);
    }
    goToMacro();
  };

  const accentHex = resolvedTrack?.accentHex ?? '#10B981';

  return (
    <div
      data-testid={
        mode === 'merges' ? 'merges-detail-view' : `track-detail-view-${trackId}`
      }
      className="h-full w-full overflow-y-auto bg-[#FAF6F0]"
    >
      <div className="mx-auto max-w-6xl space-y-8 px-6 py-8 md:px-10">
        {/* SECTION 1: Focused Track Hero Header */}
        <section className="relative overflow-hidden rounded-3xl border border-[#E5DACB] bg-[#FFFFFF] p-6 shadow-[0_8px_28px_rgba(120,92,58,0.07)] md:p-8">
          <div
            style={{ backgroundColor: accentHex }}
            className="absolute inset-x-0 top-0 h-1.5"
          />

          <div className="flex flex-wrap items-start justify-between gap-4 pt-1">
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={goToHub}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#E5DACB] bg-[#FAF6F0] px-2.5 py-1 text-xs font-semibold text-[#5C5146] transition-colors hover:bg-[#EFE7DC] hover:text-[#1E1915]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>All Tracks</span>
                </button>

                {resolvedTrack ? (
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10.5px] font-bold uppercase tracking-wider ${resolvedTrack.bgTintClass} ${resolvedTrack.borderClass} ${resolvedTrack.textClass}`}
                  >
                    <span
                      style={{ backgroundColor: resolvedTrack.accentHex }}
                      className="h-1.5 w-1.5 rounded-full"
                    />
                    {resolvedTrack.shortName}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-mono text-[10.5px] font-bold uppercase tracking-wider text-emerald-700">
                    <GitMerge className="h-3 w-3" />
                    Cross-Track Intersections
                  </span>
                )}
              </div>

              <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-[#1E1915] md:text-3xl">
                {resolvedTrack
                  ? resolvedTrack.name
                  : 'Cross-Track Capstone Architectures'}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[#5C5146]">
                {resolvedTrack
                  ? resolvedTrack.description
                  : 'End-to-end multi-disciplinary architectures uniting Software, Network, Cloud, Data, Security, and AI tracks in full-stack interactive simulations.'}
              </p>
            </div>

            <div className="flex flex-col items-stretch gap-3 sm:items-end">
              <button
                type="button"
                data-testid="track-view-graph-btn"
                onClick={handleOpenFilteredGraph}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#DFD2C0] bg-[#FAF6F0] px-3.5 py-2 text-xs font-bold text-[#2C241D] transition-colors hover:border-amber-300 hover:bg-[#FFFBF4]"
              >
                <MapIcon
                  style={{ color: accentHex }}
                  className="h-3.5 w-3.5"
                />
                <span>View Track Dependency Graph</span>
              </button>

              <div className="rounded-xl border border-[#EDE5D9] bg-[#FAF6F0] px-3.5 py-2">
                <div className="flex items-center justify-between gap-4 font-mono text-[11px]">
                  <span className="text-[#6B5F52]">
                    {masteredCount} / {allTrackLessons.length} Mastered
                  </span>
                  <span style={{ color: accentHex }} className="font-bold">
                    {pct}%
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 w-40 overflow-hidden rounded-full bg-[#E6DDD0]">
                  <div
                    style={{ width: `${pct}%`, backgroundColor: accentHex }}
                    className="h-full rounded-full transition-all duration-300"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: Individual Pillar Sections with Ordered Lessons */}
        <div className="space-y-6 pb-8">
          {pillars.map((pillar, pillarIdx) => {
            const lessons = getLessonsByPillar(pillar.id);
            const pillarMastered = lessons.filter((l) =>
              completedSet.has(l.id),
            ).length;

            return (
              <section
                key={pillar.id}
                data-testid={`track-pillar-section-${pillar.id}`}
                className="rounded-2xl border border-[#E5DACB] bg-[#FFFFFF] p-5 shadow-[0_6px_22px_rgba(120,92,58,0.05)] md:p-6"
              >
                {/* Pillar Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFE7DC] pb-4">
                  <div className="flex items-start gap-3">
                    <span
                      style={{
                        backgroundColor: `${accentHex}15`,
                        color: accentHex,
                        borderColor: `${accentHex}40`,
                      }}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border font-mono text-xs font-extrabold"
                    >
                      P{String(pillarIdx + 1).padStart(2, '0')}
                    </span>
                    <div>
                      <h2 className="text-lg font-extrabold text-[#1E1915]">
                        {pillar.title}
                      </h2>
                      <p className="mt-0.5 text-xs text-[#6B5F52]">
                        {pillar.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <span className="rounded-lg border border-[#EDE5D9] bg-[#FAF6F0] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#665B50]">
                      {pillarMastered}/{lessons.length} mastered
                    </span>
                    <button
                      type="button"
                      data-testid={`track-pillar-graph-${pillar.id}`}
                      onClick={() => openPillar(pillar.id)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E2D7C7] bg-[#FFFDF9] px-2.5 py-1 text-xs font-semibold text-[#4A4036] transition-colors hover:border-amber-300 hover:bg-[#FAF6F0]"
                    >
                      <Layers className="h-3.5 w-3.5 text-amber-600" />
                      <span>Sub-Tree Graph</span>
                    </button>
                  </div>
                </div>

                {/* Ordered Progressive Lessons Grid */}
                <div className="mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-2">
                  {lessons.map((lesson) => {
                    const diff = DIFFICULTY_BADGES[lesson.difficulty];
                    const isDone = completedSet.has(lesson.id);

                    return (
                      <div
                        key={lesson.id}
                        data-testid={`track-lesson-card-${lesson.id}`}
                        role="button"
                        tabIndex={0}
                        onClick={() => openLesson(lesson.id, pillar.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            openLesson(lesson.id, pillar.id);
                          }
                        }}
                        className="group flex cursor-pointer flex-col justify-between rounded-xl border border-[#EAE0D3] bg-[#FFFDF9] p-4 transition-all duration-150 hover:-translate-y-0.5 hover:border-[#D4C2AB] hover:bg-[#FFFFFF] hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span
                                style={{
                                  backgroundColor: `${accentHex}16`,
                                  color: accentHex,
                                }}
                                className="inline-flex h-6 min-w-6 items-center justify-center rounded-md px-1.5 font-mono text-[10.5px] font-bold"
                              >
                                {String(lesson.order).padStart(2, '0')}
                              </span>
                              <span
                                className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${diff.className}`}
                              >
                                {diff.label}
                              </span>
                            </div>

                            {isDone ? (
                              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                                <CheckCircle2 className="h-3 w-3" />
                                Mastered
                              </span>
                            ) : null}
                          </div>

                          <h3 className="mt-2.5 text-sm font-bold leading-snug text-[#1E1915]">
                            {lesson.title}
                          </h3>
                          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#665B50]">
                            {lesson.tagline}
                          </p>
                        </div>

                        <div className="mt-3.5 flex items-center justify-between border-t border-[#F0E8DD] pt-2.5">
                          <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] text-[#7D7062]">
                            <Sparkles className="h-3 w-3 text-amber-500" />
                            <span>
                              {lesson.simulation.normalFlow.length} sim steps ·{' '}
                              {lesson.baseDiagram.nodes.length} shapes
                            </span>
                          </span>

                          <span
                            style={{ color: accentHex }}
                            className="inline-flex items-center gap-1 text-xs font-bold"
                          >
                            <Play className="h-3 w-3 fill-current" />
                            <span>Start Lab</span>
                            <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}

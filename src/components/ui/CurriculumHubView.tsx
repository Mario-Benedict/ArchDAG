'use client';

import { useMemo } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  GitMerge,
  Layers,
  Map as MapIcon,
  Play,
  Search,
  Sparkles,
} from 'lucide-react';
import type { TrackId } from '@/types/curriculum';
import {
  ALL_LESSONS,
  getLessonsByTrack,
  MERGE_LESSONS,
} from '@/data';
import { getPillarsByTrack, TRACK_ORDER, TRACKS } from '@/lib/tracks';
import { useSystemForgeStore } from '@/store';

export function CurriculumHubView() {
  const completedLessonIds = useSystemForgeStore((s) => s.completedLessonIds);
  const openTrack = useSystemForgeStore((s) => s.openTrack);
  const goToMacro = useSystemForgeStore((s) => s.goToMacro);
  const openLesson = useSystemForgeStore((s) => s.openLesson);
  const setCommandPaletteOpen = useSystemForgeStore(
    (s) => s.setCommandPaletteOpen,
  );

  const completedSet = useMemo(
    () => new Set(completedLessonIds),
    [completedLessonIds],
  );

  return (
    <div
      data-testid="curriculum-hub-view"
      className="h-full w-full overflow-y-auto bg-[#FAF6F0]"
    >
      <div className="mx-auto max-w-6xl space-y-10 px-6 py-8 md:px-10">
        {/* SECTION 1: Warm Sunlit Studio Hero */}
        <section className="relative overflow-hidden rounded-3xl border border-[#E5DACB] bg-gradient-to-br from-[#FFFDF9] via-[#FFF9EE] to-[#F7ECDA] p-7 shadow-[0_12px_36px_rgba(120,92,58,0.08)] md:p-9">
          <div className="relative z-10 max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-amber-800">
              <Sparkles className="h-3.5 w-3.5 text-amber-600" />
              <span>Welcome to ArchDAG · {ALL_LESSONS.length} Interactive Labs</span>
            </div>

            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#1E1915] md:text-4xl">
              Understand Real Systems by{' '}
              <span className="bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">
                Watching Them Run &amp; Break
              </span>
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-[#5C5146] md:text-base">
              System design clicks much faster when you can actually see packets move and drag
              the pieces yourself. Choose a single track on the left to focus without noise—every
              topic opens with a draggable real-shape diagram and animated walkthrough, followed
              right away by a plain-English deep dive, Bad → Optimal comparisons, and honest advice
              on when to skip it.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                data-testid="hub-quick-start-btn"
                onClick={() => openLesson('swe-cache-1', 'swe-caching')}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-amber-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-all hover:bg-amber-700"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>Try Live Simulation Lab</span>
              </button>

              <button
                type="button"
                data-testid="hub-open-map-btn"
                onClick={goToMacro}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#DFD2C0] bg-[#FFFFFF] px-4 py-2.5 text-xs font-bold text-[#2C241D] shadow-xs transition-all hover:border-amber-300 hover:bg-[#FFFBF4]"
              >
                <MapIcon className="h-3.5 w-3.5 text-amber-600" />
                <span>Open Full Architecture Map (DAG)</span>
              </button>

              <button
                type="button"
                onClick={() => setCommandPaletteOpen(true)}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#E5DACB] bg-[#F5EFE6]/80 px-3.5 py-2.5 text-xs font-semibold text-[#5C5146] transition-colors hover:bg-[#ECE3D6] hover:text-[#1E1915]"
              >
                <Search className="h-3.5 w-3.5" />
                <span>Search Topics</span>
                <kbd className="rounded border border-[#DACBB7] bg-white px-1.5 py-0.5 font-mono text-[10px] text-[#7A6D5E]">
                  ⌘K
                </kbd>
              </button>
            </div>
          </div>
        </section>

        {/* SECTION 2: 6 Dedicated Engineering Tracks */}
        <section aria-labelledby="tracks-section-heading">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-amber-700">
                Step 1 · Pick One Focus Area
              </p>
              <h2
                id="tracks-section-heading"
                className="mt-1 text-2xl font-extrabold tracking-tight text-[#1E1915]"
              >
                6 Dedicated Engineering Tracks
              </h2>
            </div>
            <p className="text-xs text-[#6B5F52]">
              Take one track at a time—no giant mixed wall of topics unless you open the Map.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {TRACK_ORDER.map((trackId: TrackId) => {
              const track = TRACKS[trackId];
              const pillars = getPillarsByTrack(trackId);
              const lessons = getLessonsByTrack(trackId).filter(
                (l) => (l.secondaryTracks?.length ?? 0) === 0,
              );
              const mastered = lessons.filter((l) =>
                completedSet.has(l.id),
              ).length;
              const pct =
                lessons.length > 0
                  ? Math.round((mastered / lessons.length) * 100)
                  : 0;

              return (
                <article
                  key={trackId}
                  data-testid={`hub-track-card-${trackId}`}
                  onClick={() => openTrack(trackId)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      openTrack(trackId);
                    }
                  }}
                  className="group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-[#E5DACB] bg-[#FFFFFF] p-5 shadow-[0_6px_20px_rgba(120,92,58,0.06)] transition-all duration-200 hover:-translate-y-1 hover:border-[#D4C3AD] hover:shadow-[0_14px_30px_rgba(120,92,58,0.12)] focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                >
                  {/* Top Track Color Bar */}
                  <div
                    style={{ backgroundColor: track.accentHex }}
                    className="absolute inset-x-0 top-0 h-1.5"
                  />

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider ${track.bgTintClass} ${track.borderClass} ${track.textClass}`}
                    >
                      <span
                        style={{ backgroundColor: track.accentHex }}
                        className="h-1.5 w-1.5 rounded-full"
                      />
                      {track.shortName}
                    </span>

                    <span className="font-mono text-[11px] font-semibold text-[#8D7E6E]">
                      {pillars.length} pillars · {lessons.length} labs
                    </span>
                  </div>

                  <h3 className="mt-3 text-lg font-extrabold text-[#1E1915]">
                    {track.name}
                  </h3>
                  <p className="mt-1.5 flex-1 text-xs leading-relaxed text-[#665B50]">
                    {track.description}
                  </p>

                  {/* Pillar Preview Chips */}
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {pillars.slice(0, 3).map((pillar) => (
                      <span
                        key={pillar.id}
                        className="inline-flex items-center gap-1 rounded-md border border-[#EDE5D9] bg-[#FAF6F0] px-2 py-0.5 text-[10.5px] font-medium text-[#574C41]"
                      >
                        <Layers className="h-2.5 w-2.5 text-[#9A8B7A]" />
                        <span className="max-w-[140px] truncate">
                          {pillar.title}
                        </span>
                      </span>
                    ))}
                    {pillars.length > 3 ? (
                      <span className="rounded-md bg-[#F4EDE3] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#7A6D5E]">
                        +{pillars.length - 3} more
                      </span>
                    ) : null}
                  </div>

                  {/* Progress & CTA */}
                  <div className="mt-5 border-t border-[#EFE7DC] pt-3.5">
                    <div className="mb-1.5 flex items-center justify-between text-[11px]">
                      <span className="font-mono text-[#7C6F61]">
                        {mastered}/{lessons.length} mastered
                      </span>
                      <span
                        style={{ color: track.accentHex }}
                        className="inline-flex items-center gap-1 font-bold"
                      >
                        <span>Explore Track</span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EFE7DC]">
                      <div
                        style={{
                          width: `${pct}%`,
                          backgroundColor: track.accentHex,
                        }}
                        className="h-full rounded-full transition-all duration-300"
                      />
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* SECTION 3: Cross-Track Merge Capstones (Cleanly Separated) */}
        <section aria-labelledby="merges-section-heading" className="pb-6">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-700">
                Step 2 · Put It All Together
              </p>
              <h2
                id="merges-section-heading"
                className="mt-1 text-2xl font-extrabold tracking-tight text-[#1E1915]"
              >
                Real-World Multi-Track Capstones
              </h2>
            </div>
            <p className="text-xs text-[#6B5F52]">
              See how backend, networking, cloud, data, security, and AI connect in real products.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {MERGE_LESSONS.map((lesson) => {
              const allTracks: TrackId[] = [
                lesson.track,
                ...(lesson.secondaryTracks ?? []),
              ];
              const isDone = completedSet.has(lesson.id);

              return (
                <article
                  key={lesson.id}
                  data-testid={`hub-merge-card-${lesson.id}`}
                  onClick={() => openLesson(lesson.id, lesson.pillarId)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      openLesson(lesson.id, lesson.pillarId);
                    }
                  }}
                  className="group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-[#E5DACB] bg-[#FFFDF9] p-5 shadow-[0_6px_20px_rgba(120,92,58,0.06)] transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-[0_12px_28px_rgba(120,92,58,0.12)]"
                >
                  <div
                    style={{
                      background: `linear-gradient(90deg, ${allTracks
                        .map((tid) => TRACKS[tid].accentHex)
                        .join(', ')})`,
                    }}
                    className="absolute inset-x-0 top-0 h-1.5"
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                        <GitMerge className="h-3 w-3" />
                        Capstone Merge
                      </span>
                      {allTracks.map((tid) => {
                        const meta = TRACKS[tid];
                        return (
                          <span
                            key={tid}
                            className={`rounded-md border px-1.5 py-0.5 font-mono text-[9.5px] font-bold uppercase ${meta.bgTintClass} ${meta.borderClass} ${meta.textClass}`}
                          >
                            {tid}
                          </span>
                        );
                      })}
                    </div>

                    {isDone ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    ) : null}
                  </div>

                  <h3 className="mt-3 text-base font-extrabold text-[#1E1915]">
                    {lesson.title}
                  </h3>
                  <p className="mt-1.5 flex-1 text-xs leading-relaxed text-[#665B50]">
                    {lesson.tagline}
                  </p>

                  <div className="mt-4 flex items-center justify-between border-t border-[#EFE7DC] pt-3">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#7A6D5E]">
                      <Compass className="h-3.5 w-3.5 text-amber-600" />
                      {lesson.baseDiagram.nodes.length} components ·{' '}
                      {lesson.simulation.normalFlow.length} animated steps
                    </span>

                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                      <span>Launch Capstone</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}

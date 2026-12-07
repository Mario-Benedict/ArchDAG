'use client';

import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Compass,
  GitMerge,
  Home,
  Layers,
  Map as MapIcon,
  Sparkles,
} from 'lucide-react';
import type { TrackId } from '@/types/curriculum';
import {
  ALL_LESSONS,
  getLessonsByPillar,
  getLessonsByTrack,
  MERGE_LESSONS,
} from '@/data';
import {
  getMergePillars,
  getPillarsByTrack,
  TRACK_ORDER,
  TRACKS,
} from '@/lib/tracks';
import { useSystemForgeStore } from '@/store';

export function TrackSidebarPanel() {
  const isSidebarOpen = useSystemForgeStore((s) => s.isSidebarOpen);
  const activeView = useSystemForgeStore((s) => s.activeView);
  const activeTrackId = useSystemForgeStore((s) => s.activeTrackId);
  const zoomLevel = useSystemForgeStore((s) => s.zoomLevel);
  const activePillarId = useSystemForgeStore((s) => s.activePillarId);
  const activeLessonId = useSystemForgeStore((s) => s.activeLessonId);
  const completedLessonIds = useSystemForgeStore((s) => s.completedLessonIds);

  const goToHub = useSystemForgeStore((s) => s.goToHub);
  const openTrack = useSystemForgeStore((s) => s.openTrack);
  const openMerges = useSystemForgeStore((s) => s.openMerges);
  const goToMacro = useSystemForgeStore((s) => s.goToMacro);
  const openLesson = useSystemForgeStore((s) => s.openLesson);

  const [expandedTracks, setExpandedTracks] = useState<Record<string, boolean>>({
    swe: true,
  });
  const [expandedPillars, setExpandedPillars] = useState<Record<string, boolean>>(
    {},
  );

  const completedSet = useMemo(
    () => new Set(completedLessonIds),
    [completedLessonIds],
  );

  const totalLessons = ALL_LESSONS.length;
  const totalMastered = completedLessonIds.length;
  const overallPct =
    totalLessons > 0 ? Math.round((totalMastered / totalLessons) * 100) : 0;

  const mergePillars = useMemo(() => getMergePillars(), []);
  const mergesMastered = useMemo(
    () => MERGE_LESSONS.filter((l) => completedSet.has(l.id)).length,
    [completedSet],
  );

  if (!isSidebarOpen) {
    return null;
  }

  const toggleTrackExpand = (trackId: TrackId) => {
    setExpandedTracks((prev) => ({
      ...prev,
      [trackId]: !prev[trackId],
    }));
  };

  const togglePillarExpand = (pillarId: string) => {
    setExpandedPillars((prev) => ({
      ...prev,
      [pillarId]: !prev[pillarId],
    }));
  };

  const isHubActive = activeView === 'hub' && zoomLevel !== 'lesson';
  const isMapActive =
    activeView === 'graph' && (zoomLevel === 'macro' || zoomLevel === 'pillar');
  const isMergesActive = activeView === 'merges' && zoomLevel !== 'lesson';

  return (
    <aside
      data-testid="track-sidebar-panel"
      aria-label="Tracks and Curriculum Panel"
      className="flex h-full w-[280px] shrink-0 flex-col border-r border-[#E5DACB] bg-[#F5EFE6] text-[#1E1915]"
    >
      {/* Top Workspace Views */}
      <div className="border-b border-[#E5DACB] px-3 py-3">
        <p className="mb-1.5 px-2 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#8D7E6E]">
          Workspace
        </p>

        <nav className="space-y-1">
          <button
            type="button"
            data-testid="sidebar-nav-hub"
            onClick={goToHub}
            className={`flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs font-semibold transition-all ${
              isHubActive
                ? 'bg-[#FFFFFF] text-[#1E1915] shadow-sm ring-1 ring-[#E2D6C5]'
                : 'text-[#5C5146] hover:bg-[#ECE3D6] hover:text-[#1E1915]'
            }`}
          >
            <Home
              className={`h-4 w-4 shrink-0 ${
                isHubActive ? 'text-amber-600' : 'text-[#8D7E6E]'
              }`}
              aria-hidden="true"
            />
            <span className="flex-1 truncate">Curriculum Hub</span>
          </button>

          <button
            type="button"
            data-testid="sidebar-nav-map"
            onClick={goToMacro}
            className={`flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs font-semibold transition-all ${
              isMapActive
                ? 'bg-[#FFFFFF] text-[#1E1915] shadow-sm ring-1 ring-[#E2D6C5]'
                : 'text-[#5C5146] hover:bg-[#ECE3D6] hover:text-[#1E1915]'
            }`}
          >
            <MapIcon
              className={`h-4 w-4 shrink-0 ${
                isMapActive ? 'text-amber-600' : 'text-[#8D7E6E]'
              }`}
              aria-hidden="true"
            />
            <span className="flex-1 truncate">Full Architecture Map</span>
            <span className="rounded-md bg-[#EAE0D2] px-1.5 py-0.5 font-mono text-[9.5px] font-bold text-[#6B5E50]">
              DAG
            </span>
          </button>

          <button
            type="button"
            data-testid="sidebar-nav-merges"
            onClick={openMerges}
            className={`flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs font-semibold transition-all ${
              isMergesActive
                ? 'bg-[#FFFFFF] text-[#1E1915] shadow-sm ring-1 ring-[#E2D6C5]'
                : 'text-[#5C5146] hover:bg-[#ECE3D6] hover:text-[#1E1915]'
            }`}
          >
            <GitMerge
              className={`h-4 w-4 shrink-0 ${
                isMergesActive ? 'text-emerald-600' : 'text-[#8D7E6E]'
              }`}
              aria-hidden="true"
            />
            <span className="flex-1 truncate">Cross-Track Capstones</span>
            <span className="font-mono text-[10px] text-[#8D7E6E]">
              {mergesMastered}/{mergePillars.length}
            </span>
          </button>
        </nav>
      </div>

      {/* Scrollable 6 Tracks Explorer */}
      <div className="min-h-0 flex-1 overflow-y-auto px-3 py-3">
        <div className="mb-2 flex items-center justify-between px-2">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#8D7E6E]">
            Engineering Tracks
          </p>
          <span className="font-mono text-[10px] text-[#9A8B7A]">6 Tracks</span>
        </div>

        <div className="space-y-1.5">
          {TRACK_ORDER.map((trackId) => {
            const track = TRACKS[trackId];
            const pillars = getPillarsByTrack(trackId);
            const trackLessons = getLessonsByTrack(trackId).filter(
              (lesson) => (lesson.secondaryTracks?.length ?? 0) === 0,
            );
            const masteredCount = trackLessons.filter((l) =>
              completedSet.has(l.id),
            ).length;
            const isTrackSelected =
              activeView === 'track' &&
              activeTrackId === trackId &&
              zoomLevel !== 'lesson';
            const isExpanded =
              expandedTracks[trackId] === true ||
              isTrackSelected ||
              (zoomLevel === 'lesson' &&
                pillars.some((p) => p.id === activePillarId));

            return (
              <div
                key={trackId}
                className={`rounded-xl transition-colors ${
                  isTrackSelected
                    ? 'bg-[#FFFFFF] shadow-sm ring-1 ring-[#E2D6C5]'
                    : 'bg-transparent'
                }`}
              >
                <div className="flex items-center gap-1 pr-1.5">
                  <button
                    type="button"
                    data-testid={`sidebar-track-${trackId}`}
                    onClick={() => {
                      openTrack(trackId);
                      setExpandedTracks((prev) => ({
                        ...prev,
                        [trackId]: true,
                      }));
                    }}
                    className={`flex min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-xl px-2.5 py-2 text-left transition-colors ${
                      isTrackSelected
                        ? 'text-[#1E1915]'
                        : 'text-[#4B4138] hover:bg-[#ECE3D6] hover:text-[#1E1915]'
                    }`}
                  >
                    <span
                      style={{ backgroundColor: track.accentHex }}
                      className="h-2.5 w-2.5 shrink-0 rounded-full shadow-xs"
                    />
                    <span className="min-w-0 flex-1 truncate text-xs font-bold">
                      {track.shortName}
                    </span>
                    <span className="font-mono text-[10px] text-[#8D7E6E]">
                      {masteredCount}/{trackLessons.length}
                    </span>
                  </button>

                  <button
                    type="button"
                    aria-label={`Toggle ${track.name} pillars`}
                    onClick={() => toggleTrackExpand(trackId)}
                    className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#8D7E6E] transition-colors hover:bg-[#E7DCCD] hover:text-[#1E1915]"
                  >
                    {isExpanded ? (
                      <ChevronDown className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronRight className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>

                {/* Pillars & Lessons Tree inside Track */}
                {isExpanded ? (
                  <div className="mb-1.5 ml-3.5 space-y-1 border-l-2 border-[#E3D7C7] pl-2.5 pr-1.5 pt-0.5">
                    {pillars.map((pillar) => {
                      const pillarLessons = getLessonsByPillar(pillar.id);
                      const isPillarExpanded =
                        expandedPillars[pillar.id] === true ||
                        activePillarId === pillar.id;

                      return (
                        <div key={pillar.id}>
                          <button
                            type="button"
                            onClick={() => togglePillarExpand(pillar.id)}
                            className={`flex w-full cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1.5 text-left text-[11.5px] font-semibold transition-colors ${
                              activePillarId === pillar.id
                                ? 'bg-[#F8F2E9] text-[#1E1915]'
                                : 'text-[#5C5146] hover:bg-[#ECE3D6]/75 hover:text-[#1E1915]'
                            }`}
                          >
                            <Layers
                              style={{ color: track.accentHex }}
                              className="h-3 w-3 shrink-0 opacity-85"
                              aria-hidden="true"
                            />
                            <span className="min-w-0 flex-1 truncate">
                              {pillar.title}
                            </span>
                            {isPillarExpanded ? (
                              <ChevronDown className="h-3 w-3 shrink-0 text-[#9A8B7A]" />
                            ) : (
                              <ChevronRight className="h-3 w-3 shrink-0 text-[#9A8B7A]" />
                            )}
                          </button>

                          {isPillarExpanded ? (
                            <div className="mt-0.5 space-y-0.5 pl-3">
                              {pillarLessons.map((lesson) => {
                                const isCurrent =
                                  zoomLevel === 'lesson' &&
                                  activeLessonId === lesson.id;
                                const isDone = completedSet.has(lesson.id);

                                return (
                                  <button
                                    key={lesson.id}
                                    type="button"
                                    data-testid={`sidebar-lesson-${lesson.id}`}
                                    onClick={() =>
                                      openLesson(lesson.id, pillar.id)
                                    }
                                    style={
                                      isCurrent
                                        ? {
                                            borderColor: `${track.accentHex}55`,
                                            backgroundColor: `${track.accentHex}14`,
                                          }
                                        : undefined
                                    }
                                    className={`flex w-full cursor-pointer items-center gap-1.5 rounded-lg border px-2 py-1.5 text-left text-[11px] transition-colors ${
                                      isCurrent
                                        ? 'font-bold text-[#1E1915]'
                                        : 'border-transparent text-[#665A4E] hover:bg-[#EDE4D8] hover:text-[#1E1915]'
                                    }`}
                                  >
                                    {isDone ? (
                                      <CheckCircle2 className="h-3 w-3 shrink-0 text-emerald-600" />
                                    ) : (
                                      <span className="font-mono text-[9.5px] font-bold text-[#9A8B7A]">
                                        {String(lesson.order).padStart(2, '0')}
                                      </span>
                                    )}
                                    <span className="min-w-0 flex-1 truncate">
                                      {lesson.title}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Overall Progress Card */}
      <div className="border-t border-[#E5DACB] bg-[#EFE7DB]/80 p-3">
        <div className="rounded-xl border border-[#E2D6C5] bg-[#FFFDF9] p-3 shadow-xs">
          <div className="flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#3C332B]">
              <Compass className="h-3.5 w-3.5 text-amber-600" />
              <span>Mastery Progress</span>
            </span>
            <span className="font-mono text-[11px] font-bold text-amber-700">
              {overallPct}%
            </span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#EFE7DC]">
            <div
              style={{ width: `${overallPct}%` }}
              className="h-full rounded-full bg-gradient-to-r from-amber-500 to-emerald-500 transition-all duration-300"
            />
          </div>
          <div className="mt-1.5 flex items-center justify-between font-mono text-[10px] text-[#7D6F61]">
            <span>
              {totalMastered} / {totalLessons} labs completed
            </span>
            <Sparkles className="h-3 w-3 text-amber-500" />
          </div>
        </div>
      </div>
    </aside>
  );
}

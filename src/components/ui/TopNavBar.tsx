'use client';

import { useMemo } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
} from 'lucide-react';
import { ALL_LESSONS, getLessonById } from '@/data';
import { getPillarById, TRACKS } from '@/lib/tracks';
import { useSystemForgeStore } from '@/store';

export function TopNavBar() {
  const activeView = useSystemForgeStore((s) => s.activeView);
  const activeTrackId = useSystemForgeStore((s) => s.activeTrackId);
  const isSidebarOpen = useSystemForgeStore((s) => s.isSidebarOpen);
  const zoomLevel = useSystemForgeStore((s) => s.zoomLevel);
  const activePillarId = useSystemForgeStore((s) => s.activePillarId);
  const activeLessonId = useSystemForgeStore((s) => s.activeLessonId);
  const completedLessonIds = useSystemForgeStore((s) => s.completedLessonIds);

  const goToHub = useSystemForgeStore((s) => s.goToHub);
  const openTrack = useSystemForgeStore((s) => s.openTrack);
  const openMerges = useSystemForgeStore((s) => s.openMerges);
  const goToMacro = useSystemForgeStore((s) => s.goToMacro);
  const openPillar = useSystemForgeStore((s) => s.openPillar);
  const toggleSidebar = useSystemForgeStore((s) => s.toggleSidebar);
  const setCommandPaletteOpen = useSystemForgeStore(
    (s) => s.setCommandPaletteOpen,
  );

  const activeLesson = useMemo(
    () => (activeLessonId ? getLessonById(activeLessonId) : undefined),
    [activeLessonId],
  );

  const resolvedPillarId = activePillarId ?? activeLesson?.pillarId ?? null;
  const activePillar = useMemo(
    () => (resolvedPillarId ? getPillarById(resolvedPillarId) : undefined),
    [resolvedPillarId],
  );

  const totalLessons = ALL_LESSONS.length;
  const completedCount = completedLessonIds.length;
  const progressPct =
    totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  const ringRadius = 8;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringDashOffset =
    ringCircumference - (progressPct / 100) * ringCircumference;

  const trackForBreadcrumb =
    activeLesson !== undefined
      ? TRACKS[activeLesson.track]
      : activePillar !== undefined
        ? TRACKS[activePillar.track]
        : activeTrackId !== null
          ? TRACKS[activeTrackId]
          : undefined;

  return (
    <header className="relative z-30 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-[#E5DACB] bg-[#FFFDF9]/95 px-3.5 backdrop-blur-md">
      {/* Left: Sidebar Toggle + Brand Mark + Breadcrumbs */}
      <div className="flex min-w-0 items-center gap-2.5">
        <button
          type="button"
          data-testid="sidebar-toggle"
          onClick={toggleSidebar}
          aria-label={isSidebarOpen ? 'Collapse tracks panel' : 'Expand tracks panel'}
          className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#E5DACB] bg-[#FAF6F0] text-[#5C5146] transition-colors hover:bg-[#EFE7DC] hover:text-[#1E1915]"
        >
          {isSidebarOpen ? (
            <PanelLeftClose className="h-4 w-4" />
          ) : (
            <PanelLeftOpen className="h-4 w-4" />
          )}
        </button>

        <button
          type="button"
          onClick={goToHub}
          className="group flex shrink-0 cursor-pointer items-center gap-2.5 rounded-xl px-1.5 py-1 text-left transition-colors hover:bg-[#F5EFE6]"
        >
          <span className="relative flex h-8 w-8 items-center justify-center rounded-xl border border-amber-300/80 bg-gradient-to-br from-amber-500 to-orange-600 shadow-xs">
            <svg
              viewBox="0 0 24 24"
              className="h-4.5 w-4.5"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M5 7L12 12M5 17L12 12M12 12L19 12"
                stroke="#FFF7ED"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <circle cx="5" cy="7" r="2.2" fill="#FFFFFF" />
              <circle cx="5" cy="17" r="2.2" fill="#FDE68A" />
              <circle cx="12" cy="12" r="2.5" fill="#FFFFFF" />
              <circle cx="19" cy="12" r="2.2" fill="#FEF3C7" />
            </svg>
          </span>

          <span className="hidden flex-col sm:flex">
            <span className="text-[14px] font-extrabold tracking-tight text-[#1E1915]">
              ArchDAG
            </span>
            <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.18em] text-[#8D7E6E]">
              System Design Studio
            </span>
          </span>
        </button>

        <div className="hidden h-5 w-px shrink-0 bg-[#E5DACB] md:block" />

        {/* Dynamic Breadcrumbs */}
        <nav
          aria-label="Curriculum hierarchy"
          className="flex min-w-0 items-center gap-1 text-xs"
        >
          <button
            type="button"
            data-testid="breadcrumb-home"
            onClick={goToHub}
            className={`shrink-0 cursor-pointer rounded-lg px-2 py-1 font-semibold transition-colors ${
              activeView === 'hub' && zoomLevel !== 'lesson'
                ? 'bg-[#F4EDE3] text-[#1E1915]'
                : 'text-[#7A6D5E] hover:bg-[#F4EDE3] hover:text-[#1E1915]'
            }`}
          >
            Tracks
          </button>

          {activeView === 'graph' && zoomLevel !== 'lesson' ? (
            <>
              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#B8A998]" />
              <button
                type="button"
                data-testid="breadcrumb-macro"
                onClick={goToMacro}
                className={`shrink-0 cursor-pointer rounded-lg px-2 py-1 font-semibold transition-colors ${
                  zoomLevel === 'macro'
                    ? 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
                    : 'text-[#7A6D5E] hover:bg-[#F4EDE3] hover:text-[#1E1915]'
                }`}
              >
                Macro DAG
              </button>
            </>
          ) : null}

          {activeView === 'merges' && zoomLevel !== 'lesson' ? (
            <>
              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#B8A998]" />
              <button
                type="button"
                onClick={openMerges}
                className="shrink-0 cursor-pointer rounded-lg bg-emerald-50 px-2 py-1 font-semibold text-emerald-800 ring-1 ring-emerald-200"
              >
                Cross-Track Capstones
              </button>
            </>
          ) : null}

          {trackForBreadcrumb &&
          (activeView === 'track' || zoomLevel === 'lesson') ? (
            <>
              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#B8A998]" />
              <button
                type="button"
                data-testid="breadcrumb-track"
                onClick={() => openTrack(trackForBreadcrumb.id)}
                className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1 font-semibold text-[#5C5146] transition-colors hover:bg-[#F4EDE3] hover:text-[#1E1915]"
              >
                <span
                  style={{ backgroundColor: trackForBreadcrumb.accentHex }}
                  className="h-1.5 w-1.5 rounded-full"
                />
                <span>{trackForBreadcrumb.shortName}</span>
              </button>
            </>
          ) : null}

          {activePillar && (zoomLevel === 'pillar' || zoomLevel === 'lesson') ? (
            <>
              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#B8A998]" />
              <button
                type="button"
                data-testid="breadcrumb-pillar"
                onClick={() => openPillar(activePillar.id)}
                className={`max-w-[170px] cursor-pointer truncate rounded-lg px-2 py-1 font-semibold transition-colors md:max-w-[210px] ${
                  zoomLevel === 'pillar'
                    ? 'bg-[#F4EDE3] text-[#1E1915]'
                    : 'text-[#7A6D5E] hover:bg-[#F4EDE3] hover:text-[#1E1915]'
                }`}
              >
                {activePillar.title}
              </button>
            </>
          ) : null}

          {activeLesson && zoomLevel === 'lesson' ? (
            <>
              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#B8A998]" />
              <span
                data-testid="breadcrumb-lesson"
                className="max-w-[200px] truncate rounded-lg bg-amber-50 px-2.5 py-1 font-bold text-[#1E1915] ring-1 ring-amber-200/80 lg:max-w-[280px]"
              >
                {activeLesson.title}
              </span>
            </>
          ) : null}
        </nav>
      </div>

      {/* Right: Search Trigger + Mastery Counter */}
      <div className="flex shrink-0 items-center gap-2.5">
        <button
          type="button"
          data-testid="cmd-k-trigger"
          onClick={() => setCommandPaletteOpen(true)}
          className="group flex cursor-pointer items-center gap-2 rounded-xl border border-[#E2D6C5] bg-[#FAF6F0] px-3 py-1.5 text-xs text-[#6B5F52] transition-all hover:border-amber-300 hover:bg-[#FFFFFF] hover:text-[#1E1915]"
        >
          <Search
            className="h-3.5 w-3.5 text-[#8D7E6E] transition-colors group-hover:text-amber-600"
            aria-hidden="true"
          />
          <span className="hidden sm:inline">Search tracks & labs...</span>
          <kbd className="rounded border border-[#DCCEB9] bg-white px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#7A6D5E]">
            ⌘K
          </kbd>
        </button>

        {/* Mastery Progress Pill */}
        <div
          title={`${completedCount} of ${totalLessons} lessons mastered (${progressPct}%)`}
          className="hidden items-center gap-2 rounded-xl border border-[#E2D6C5] bg-[#FAF6F0] px-3 py-1.5 md:flex"
        >
          <div className="relative flex h-5 w-5 items-center justify-center">
            <svg viewBox="0 0 22 22" className="h-5 w-5 -rotate-90" aria-hidden="true">
              <circle
                cx="11"
                cy="11"
                r={ringRadius}
                fill="none"
                stroke="#E5DACB"
                strokeWidth="2.4"
              />
              <circle
                cx="11"
                cy="11"
                r={ringRadius}
                fill="none"
                stroke={progressPct === 100 ? '#059669' : '#D97706'}
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringDashOffset}
              />
            </svg>
            {progressPct === 100 ? (
              <CheckCircle2 className="absolute h-2.5 w-2.5 text-emerald-600" />
            ) : null}
          </div>
          <div className="flex items-baseline gap-1 font-mono text-[11px]">
            <span className="font-bold text-[#1E1915]">{completedCount}</span>
            <span className="text-[#9A8B7A]">/</span>
            <span className="text-[#7A6D5E]">{totalLessons}</span>
            <span className="ml-0.5 font-sans text-[10.5px] font-semibold text-[#7A6D5E]">
              Mastered
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}

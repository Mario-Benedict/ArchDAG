'use client';

import { useEffect, useMemo } from 'react';
import { SystemCanvas } from '@/components/canvas';
import {
  CommandPalette,
  CurriculumHubView,
  TopNavBar,
  TrackDetailView,
  TrackSidebarPanel,
} from '@/components/ui';
import { LessonWorkspace } from '@/components/lesson';
import { getLessonById } from '@/data';
import { extractSandboxFromHash } from '@/lib/sandboxSerializer';
import { useSystemForgeStore } from '@/store';

export function SystemForgeApp() {
  const activeView = useSystemForgeStore((s) => s.activeView);
  const activeTrackId = useSystemForgeStore((s) => s.activeTrackId);
  const zoomLevel = useSystemForgeStore((s) => s.zoomLevel);
  const activeLessonId = useSystemForgeStore((s) => s.activeLessonId);

  const openLesson = useSystemForgeStore((s) => s.openLesson);
  const importSandboxOverlay = useSystemForgeStore((s) => s.importSandboxOverlay);
  const setSandboxMode = useSystemForgeStore((s) => s.setSandboxMode);

  // Hydrate shared sandbox URL hashes cleanly even on initial Hub view
  useEffect(() => {
    if (typeof window === 'undefined' || !window.location.hash) {
      return;
    }
    const overlay = extractSandboxFromHash(window.location.hash);
    if (!overlay) {
      return;
    }
    const lesson = getLessonById(overlay.lessonId);
    if (!lesson) {
      return;
    }
    openLesson(lesson.id, lesson.pillarId);
    importSandboxOverlay(overlay);
    setSandboxMode(true);
  }, [openLesson, importSandboxOverlay, setSandboxMode]);

  const activeLesson = useMemo(
    () => (activeLessonId ? getLessonById(activeLessonId) : undefined),
    [activeLessonId],
  );

  const isLessonView = zoomLevel === 'lesson' && activeLesson !== undefined;

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-[#FAF6F0] text-[#1E1915]">
      <TopNavBar />

      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Left Tracks & Curriculum Navigation Panel */}
        <TrackSidebarPanel />

        {/* Main Workspace Surface — Cleanly Separated Views */}
        <main className="relative min-w-0 flex-1 overflow-hidden bg-[#FAF6F0]">
          {isLessonView ? (
            <LessonWorkspace lesson={activeLesson} />
          ) : activeView === 'graph' ? (
            <SystemCanvas />
          ) : activeView === 'track' && activeTrackId !== null ? (
            <TrackDetailView mode="track" trackId={activeTrackId} />
          ) : activeView === 'merges' ? (
            <TrackDetailView mode="merges" />
          ) : (
            <CurriculumHubView />
          )}
        </main>
      </div>

      <CommandPalette />
    </div>
  );
}

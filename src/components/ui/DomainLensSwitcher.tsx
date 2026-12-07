'use client';

import { useMemo } from 'react';
import { Eye } from 'lucide-react';
import type {
  DomainLens,
  InteractiveLesson,
  TrackId,
} from '@/types/curriculum';
import { TRACKS, TRACK_ORDER } from '@/lib/tracks';
import { useSystemForgeStore } from '@/store';
import { getLessonById } from '@/data';

export interface DomainLensSwitcherProps {
  lesson?: InteractiveLesson;
  presentTracks?: TrackId[];
}

export function DomainLensSwitcher({
  lesson: lessonProp,
  presentTracks,
}: DomainLensSwitcherProps) {
  const activeLessonId = useSystemForgeStore((s) => s.activeLessonId);
  const domainLens = useSystemForgeStore((s) => s.domainLens);
  const setDomainLens = useSystemForgeStore((s) => s.setDomainLens);

  const lesson = useMemo(
    () => lessonProp ?? (activeLessonId ? getLessonById(activeLessonId) : undefined),
    [lessonProp, activeLessonId],
  );

  const visibleTracks = useMemo<TrackId[]>(() => {
    if (!lesson) {
      return [...TRACK_ORDER];
    }

    const isCrossTrackMerge = (lesson.secondaryTracks?.length ?? 0) > 0;
    if (isCrossTrackMerge) {
      return [...TRACK_ORDER];
    }

    const trackSet = new Set<TrackId>();
    trackSet.add(lesson.track);
    if (lesson.secondaryTracks) {
      for (const tid of lesson.secondaryTracks) {
        trackSet.add(tid);
      }
    }
    if (presentTracks) {
      for (const tid of presentTracks) {
        trackSet.add(tid);
      }
    } else {
      for (const node of lesson.baseDiagram.nodes) {
        for (const tid of node.tracks) {
          trackSet.add(tid);
        }
      }
    }

    return TRACK_ORDER.filter((tid) => trackSet.has(tid));
  }, [lesson, presentTracks]);

  const handleSelect = (lens: DomainLens) => {
    setDomainLens(lens);
  };

  return (
    <div
      data-testid="domain-lens-switcher"
      role="group"
      aria-label="Domain Lens Filter"
      className="pointer-events-auto flex flex-wrap items-center gap-1 rounded-xl border border-[#E2D6C5] bg-[#FFFDF9]/95 px-2 py-1.5 shadow-[0_6px_18px_rgba(102,82,56,0.1)] backdrop-blur-xl"
    >
      <span className="inline-flex items-center gap-1 px-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#7A6D5E]">
        <Eye className="h-3 w-3 text-amber-600" aria-hidden="true" />
        <span>Lens</span>
      </span>

      <div className="h-3.5 w-px bg-[#E5DACB]" aria-hidden="true" />

      <button
        type="button"
        data-testid="domain-lens-all"
        aria-pressed={domainLens === 'all'}
        onClick={() => handleSelect('all')}
        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-[10.5px] font-semibold transition-all ${
          domainLens === 'all'
            ? 'border-amber-300 bg-amber-50 text-[#1E1915]'
            : 'border-transparent text-[#6B5F52] hover:bg-[#F4EDE3] hover:text-[#1E1915]'
        }`}
      >
        All
      </button>

      {visibleTracks.map((trackId) => {
        const meta = TRACKS[trackId];
        const accentHex = meta?.accentHex ?? '#3B82F6';
        const shortLabel = meta?.shortName ?? trackId.toUpperCase();
        const isSelected = domainLens === trackId;

        return (
          <button
            key={trackId}
            type="button"
            data-testid={`domain-lens-${trackId}`}
            aria-pressed={isSelected}
            onClick={() => handleSelect(trackId)}
            {...(isSelected
              ? {
                  style: {
                    borderColor: `${accentHex}88`,
                    backgroundColor: `${accentHex}16`,
                    color: '#1E1915',
                  },
                }
              : {})}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-[10.5px] font-semibold transition-all ${
              isSelected
                ? ''
                : 'border-transparent text-[#6B5F52] hover:bg-[#F4EDE3] hover:text-[#1E1915]'
            }`}
          >
            <span
              style={{ backgroundColor: accentHex }}
              className={`h-2 w-2 rounded-full transition-transform ${
                isSelected ? 'scale-110' : 'opacity-80'
              }`}
            />
            <span>{shortLabel}</span>
          </button>
        );
      })}
    </div>
  );
}

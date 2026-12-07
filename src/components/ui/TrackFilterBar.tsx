'use client';

import { useMemo } from 'react';
import { GitMerge, Layers } from 'lucide-react';
import type { TrackId } from '@/types/curriculum';
import { PILLARS, TRACKS, TRACK_ORDER } from '@/lib/tracks';
import { useSystemForgeStore } from '@/store';

export function TrackFilterBar() {
  const selectedTrackFilters = useSystemForgeStore(
    (s) => s.selectedTrackFilters,
  );
  const showMergesOnly = useSystemForgeStore((s) => s.showMergesOnly);
  const toggleTrackFilter = useSystemForgeStore((s) => s.toggleTrackFilter);
  const clearTrackFilters = useSystemForgeStore((s) => s.clearTrackFilters);
  const setShowMergesOnly = useSystemForgeStore((s) => s.setShowMergesOnly);

  const { pillarCountsByTrack, mergeCount } = useMemo(() => {
    const counts: Record<TrackId, number> = {
      swe: 0,
      network: 0,
      cloud: 0,
      data: 0,
      security: 0,
      ai: 0,
    };
    let merges = 0;

    for (const pillar of PILLARS) {
      if (pillar.isMergeNode) {
        merges += 1;
      } else {
        counts[pillar.track] += 1;
      }
    }

    return { pillarCountsByTrack: counts, mergeCount: merges };
  }, []);

  const isAllActive = selectedTrackFilters.length === 0 && !showMergesOnly;

  return (
    <div
      data-testid="track-filter-bar"
      role="toolbar"
      aria-label="Filter curriculum tracks"
      className="pointer-events-auto flex max-w-[calc(100vw-2rem)] flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-[#E2D6C5] bg-[#FFFDF9]/95 px-2.5 py-2 shadow-[0_10px_28px_rgba(102,82,56,0.12)] backdrop-blur-xl"
    >
      <button
        type="button"
        data-testid="track-filter-all"
        aria-pressed={isAllActive}
        onClick={clearTrackFilters}
        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all ${
          isAllActive
            ? 'border-amber-300 bg-amber-50 text-[#1E1915] shadow-xs'
            : 'border-transparent bg-transparent text-[#6B5F52] hover:bg-[#F4EDE3] hover:text-[#1E1915]'
        }`}
      >
        <Layers className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
        <span>All Tracks</span>
        <span className="rounded-md bg-[#EFE7DC] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#5C5146]">
          {PILLARS.length}
        </span>
      </button>

      <div className="mx-0.5 hidden h-5 w-px bg-[#E5DACB] sm:block" aria-hidden="true" />

      {TRACK_ORDER.map((trackId) => {
        const track = TRACKS[trackId];
        const isSelected = selectedTrackFilters.includes(track.id);
        const count = pillarCountsByTrack[track.id];

        return (
          <button
            key={track.id}
            type="button"
            data-testid={`track-filter-${track.id}`}
            aria-pressed={isSelected}
            onClick={() => toggleTrackFilter(track.id)}
            {...(isSelected
              ? {
                  style: {
                    borderColor: `${track.accentHex}88`,
                    backgroundColor: `${track.accentHex}16`,
                    color: '#1E1915',
                  },
                }
              : {})}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition-all ${
              isSelected
                ? 'shadow-xs'
                : 'border-transparent bg-transparent text-[#6B5F52] hover:bg-[#F4EDE3] hover:text-[#1E1915]'
            }`}
          >
            <span
              style={{ backgroundColor: track.accentHex }}
              className={`h-2 w-2 shrink-0 rounded-full transition-transform ${
                isSelected ? 'scale-110' : 'opacity-85'
              }`}
            />
            <span>{track.shortName}</span>
            <span
              className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                isSelected
                  ? 'bg-white/90 text-[#1E1915]'
                  : 'bg-[#F4EDE3] text-[#7A6D5E]'
              }`}
            >
              {count}
            </span>
          </button>
        );
      })}

      <div className="mx-0.5 hidden h-5 w-px bg-[#E5DACB] sm:block" aria-hidden="true" />

      <button
        type="button"
        data-testid="track-filter-merges"
        aria-pressed={showMergesOnly}
        onClick={() => setShowMergesOnly(!showMergesOnly)}
        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-all ${
          showMergesOnly
            ? 'border-emerald-300 bg-emerald-50 text-emerald-900 shadow-xs'
            : 'border-[#E5DACB] bg-[#FAF6F0] text-[#4B4138] hover:border-emerald-300 hover:bg-emerald-50/50'
        }`}
      >
        <GitMerge className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
        <span>Merges</span>
        <span className="rounded-md bg-white px-1.5 py-0.5 font-mono text-[10px] font-bold text-emerald-700">
          {mergeCount}
        </span>
      </button>
    </div>
  );
}

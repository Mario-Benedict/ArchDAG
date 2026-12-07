'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import {
  ArrowRight,
  CheckCircle2,
  CornerDownLeft,
  GitMerge,
  Layers,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import type {
  DifficultyLevel,
  InteractiveLesson,
  PillarSpec,
  TrackId,
} from '@/types/curriculum';
import { ALL_LESSONS } from '@/data';
import { getPillarById, PILLARS, TRACKS } from '@/lib/tracks';
import { useSystemForgeStore } from '@/store';

type SearchResultItem =
  | {
      kind: 'pillar';
      id: string;
      pillar: PillarSpec;
      track: TrackId;
      title: string;
      subtitle: string;
      isMerge: boolean;
      score: number;
    }
  | {
      kind: 'lesson';
      id: string;
      lesson: InteractiveLesson;
      track: TrackId;
      title: string;
      subtitle: string;
      patternName: string;
      difficulty: DifficultyLevel;
      isMerge: boolean;
      score: number;
    };

const DIFFICULTY_BADGE: Record<DifficultyLevel, string> = {
  beginner: 'text-emerald-700 border-emerald-200 bg-emerald-50',
  intermediate: 'text-sky-700 border-sky-200 bg-sky-50',
  advanced: 'text-amber-800 border-amber-200 bg-amber-50',
  enterprise: 'text-violet-700 border-violet-200 bg-violet-50',
};

function computeMatchScore(query: string, fields: string[]): number {
  if (query.length === 0) {
    return 1;
  }

  const tokens = query.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) {
    return 1;
  }

  const lowerFields = fields.map((f) => f.toLowerCase());
  const joined = lowerFields.join(' ');

  for (const token of tokens) {
    if (!joined.includes(token)) {
      return 0;
    }
  }

  let score = 10;
  const primary = lowerFields[0] ?? '';
  if (primary === query) {
    score += 100;
  } else if (primary.startsWith(query)) {
    score += 60;
  } else if (primary.includes(query)) {
    score += 35;
  }

  for (const token of tokens) {
    if (primary.includes(token)) {
      score += 15;
    }
  }

  return score;
}

export function CommandPalette() {
  const isOpen = useSystemForgeStore((s) => s.isCommandPaletteOpen);
  const setCommandPaletteOpen = useSystemForgeStore(
    (s) => s.setCommandPaletteOpen,
  );
  const openPillar = useSystemForgeStore((s) => s.openPillar);
  const openLesson = useSystemForgeStore((s) => s.openLesson);
  const completedLessonIds = useSystemForgeStore((s) => s.completedLessonIds);

  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);

  const completedSet = useMemo(
    () => new Set(completedLessonIds),
    [completedLessonIds],
  );

  // Global Cmd+K / Ctrl+K shortcut & Escape close
  useEffect(() => {
    const handleGlobalKeyDown = (event: KeyboardEvent) => {
      if (
        (event.metaKey || event.ctrlKey) &&
        event.key.toLowerCase() === 'k'
      ) {
        event.preventDefault();
        const currentlyOpen = useSystemForgeStore.getState().isCommandPaletteOpen;
        setCommandPaletteOpen(!currentlyOpen);
        return;
      }

      if (event.key === 'Escape') {
        const currentlyOpen = useSystemForgeStore.getState().isCommandPaletteOpen;
        if (currentlyOpen) {
          event.preventDefault();
          setCommandPaletteOpen(false);
        }
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => {
      window.removeEventListener('keydown', handleGlobalKeyDown);
    };
  }, [setCommandPaletteOpen]);

  // Autofocus & reset search on open
  useEffect(() => {
    if (!isOpen) {
      return;
    }
    setQuery('');
    setSelectedIndex(0);
    const rafId = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [isOpen]);

  const results = useMemo<SearchResultItem[]>(() => {
    const trimmed = query.trim().toLowerCase();
    const items: SearchResultItem[] = [];

    for (const pillar of PILLARS) {
      const trackMeta = TRACKS[pillar.track];
      const secondaryNames = (pillar.secondaryTracks ?? []).flatMap((tid) => [
        tid,
        TRACKS[tid].name,
        TRACKS[tid].shortName,
      ]);
      const fields = [
        pillar.title,
        pillar.subtitle,
        pillar.track,
        trackMeta.name,
        trackMeta.shortName,
        ...(pillar.isMergeNode ? ['merge', 'cross-track'] : []),
        ...secondaryNames,
      ];
      const score = computeMatchScore(trimmed, fields);
      if (score > 0) {
        items.push({
          kind: 'pillar',
          id: `pillar:${pillar.id}`,
          pillar,
          track: pillar.track,
          title: pillar.title,
          subtitle: pillar.subtitle,
          isMerge: pillar.isMergeNode === true,
          score: score + (pillar.isMergeNode ? 4 : 2),
        });
      }
    }

    for (const lesson of ALL_LESSONS) {
      const trackMeta = TRACKS[lesson.track];
      const parentPillar = getPillarById(lesson.pillarId);
      const secondaryNames = (lesson.secondaryTracks ?? []).flatMap((tid) => [
        tid,
        TRACKS[tid].name,
        TRACKS[tid].shortName,
      ]);
      const fields = [
        lesson.title,
        lesson.concept.patternName,
        lesson.tagline,
        lesson.track,
        trackMeta.name,
        trackMeta.shortName,
        lesson.difficulty,
        ...(parentPillar ? [parentPillar.title, parentPillar.subtitle] : []),
        ...secondaryNames,
      ];
      const score = computeMatchScore(trimmed, fields);
      if (score > 0) {
        items.push({
          kind: 'lesson',
          id: `lesson:${lesson.id}`,
          lesson,
          track: lesson.track,
          title: lesson.title,
          subtitle: lesson.tagline,
          patternName: lesson.concept.patternName,
          difficulty: lesson.difficulty,
          isMerge: (lesson.secondaryTracks?.length ?? 0) > 0,
          score,
        });
      }
    }

    if (trimmed.length === 0) {
      // Show cross-track merges first, then top pillars, then top lessons
      const mergePillars = items.filter(
        (item) => item.kind === 'pillar' && item.isMerge,
      );
      const standardPillars = items
        .filter((item) => item.kind === 'pillar' && !item.isMerge)
        .slice(0, 8);
      const featuredLessons = items
        .filter((item) => item.kind === 'lesson')
        .slice(0, 12);
      return [...mergePillars, ...standardPillars, ...featuredLessons];
    }

    return items.sort((a, b) => b.score - a.score).slice(0, 30);
  }, [query]);

  const activeIndex =
    results.length === 0 ? 0 : Math.min(selectedIndex, results.length - 1);

  // Scroll highlighted result into view
  useEffect(() => {
    if (!isOpen || !listRef.current) {
      return;
    }
    const activeEl = listRef.current.querySelector<HTMLElement>(
      `[data-result-index="${activeIndex}"]`,
    );
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, isOpen]);

  const handleSelectItem = useCallback(
    (item: SearchResultItem) => {
      if (item.kind === 'pillar') {
        openPillar(item.pillar.id);
      } else {
        openLesson(item.lesson.id, item.lesson.pillarId);
      }
      setCommandPaletteOpen(false);
    },
    [openLesson, openPillar, setCommandPaletteOpen],
  );

  const handleInputKeyDown = (
    event: ReactKeyboardEvent<HTMLInputElement>,
  ) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (results.length > 0) {
        setSelectedIndex((prev) => (prev + 1) % results.length);
      }
      return;
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (results.length > 0) {
        setSelectedIndex(
          (prev) => (prev - 1 + results.length) % results.length,
        );
      }
      return;
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      const chosen = results[activeIndex];
      if (chosen) {
        handleSelectItem(chosen);
      }
      return;
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      setCommandPaletteOpen(false);
    }
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div
      data-testid="command-palette"
      role="dialog"
      aria-modal="true"
      aria-label="Search architecture pillars and labs"
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#1E1915]/35 px-4 pt-[11vh] backdrop-blur-xs"
      onClick={() => setCommandPaletteOpen(false)}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-[#DFD2C0] bg-[#FFFDF9] shadow-[0_24px_70px_rgba(68,51,33,0.24)]"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Search Input Header */}
        <div className="flex items-center gap-3 border-b border-[#EFE7DC] px-4 py-3.5">
          <Search
            className="h-4 w-4 shrink-0 text-amber-600"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            data-testid="command-palette-input"
            type="text"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleInputKeyDown}
            placeholder="Search pillars, patterns, tracks, or difficulties (e.g. Kafka, Raft, BGP, RAG, Enterprise)..."
            className="w-full bg-transparent text-sm text-[#1E1915] placeholder-[#9B8C7B] focus:outline-none"
          />
          {query.length > 0 ? (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSelectedIndex(0);
                inputRef.current?.focus();
              }}
              aria-label="Clear search query"
              className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-[#8D7E6E] hover:bg-[#F4EDE3] hover:text-[#1E1915]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => setCommandPaletteOpen(false)}
            className="cursor-pointer rounded-md border border-[#E2D6C5] bg-[#FAF6F0] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#6B5F52] hover:text-[#1E1915]"
          >
            ESC
          </button>
        </div>

        {/* Results List */}
        <div
          ref={listRef}
          role="listbox"
          className="max-h-[55vh] overflow-y-auto p-2"
        >
          {results.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <Sparkles className="h-6 w-6 text-amber-400" aria-hidden="true" />
              <p className="mt-2 text-sm font-semibold text-[#3C332B]">
                No matching pillars or simulation labs
              </p>
              <p className="mt-1 text-xs text-[#7D6F61]">
                Try searching by track (swe, network, cloud, data, security, ai),
                pattern, or difficulty.
              </p>
            </div>
          ) : (
            <div className="space-y-1">
              {results.map((item, idx) => {
                const isHighlighted = idx === activeIndex;
                const trackMeta = TRACKS[item.track];
                const isLessonMastered =
                  item.kind === 'lesson' && completedSet.has(item.lesson.id);

                return (
                  <button
                    key={item.id}
                    type="button"
                    role="option"
                    aria-selected={isHighlighted}
                    data-result-index={idx}
                    data-testid={
                      item.kind === 'pillar'
                        ? `cmd-result-pillar-${item.pillar.id}`
                        : `cmd-result-lesson-${item.lesson.id}`
                    }
                    onMouseEnter={() => setSelectedIndex(idx)}
                    onClick={() => handleSelectItem(item)}
                    className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-left transition-all ${
                      isHighlighted
                        ? 'border-amber-300 bg-amber-50/80 text-[#1E1915]'
                        : 'border-transparent bg-transparent text-[#4B4138] hover:bg-[#FAF6F0]'
                    }`}
                  >
                    <div className="flex min-w-0 flex-1 items-start gap-3">
                      <div
                        style={{
                          borderColor: `${trackMeta.accentHex}44`,
                          backgroundColor: `${trackMeta.accentHex}15`,
                          color: trackMeta.accentHex,
                        }}
                        className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border"
                      >
                        {item.isMerge ? (
                          <GitMerge className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : item.kind === 'pillar' ? (
                          <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="truncate text-[13px] font-bold text-[#1E1915]">
                            {item.title}
                          </span>
                          {isLessonMastered ? (
                            <CheckCircle2
                              className="h-3.5 w-3.5 shrink-0 text-emerald-600"
                              aria-label="Mastered"
                            />
                          ) : null}
                        </div>

                        <p className="mt-0.5 truncate text-xs text-[#6B5F52]">
                          {item.kind === 'lesson'
                            ? `${item.patternName} · ${item.subtitle}`
                            : item.subtitle}
                        </p>

                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                          <span
                            className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-mono text-[9.5px] font-semibold ${trackMeta.bgTintClass} ${trackMeta.borderClass} ${trackMeta.textClass}`}
                          >
                            <span
                              style={{ backgroundColor: trackMeta.accentHex }}
                              className="h-1.5 w-1.5 rounded-full"
                            />
                            {trackMeta.shortName}
                          </span>

                          <span className="rounded border border-[#E5DACB] bg-[#FAF6F0] px-1.5 py-0.5 font-mono text-[9.5px] font-semibold uppercase text-[#6B5F52]">
                            {item.kind === 'pillar'
                              ? item.isMerge
                                ? 'Cross-Track Merge'
                                : 'Pillar'
                              : 'Simulation Lab'}
                          </span>

                          {item.kind === 'lesson' ? (
                            <span
                              className={`rounded border px-1.5 py-0.5 font-mono text-[9.5px] font-semibold capitalize ${DIFFICULTY_BADGE[item.difficulty]}`}
                            >
                              {item.difficulty}
                            </span>
                          ) : null}
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1 text-[#9A8B7A]">
                      {isHighlighted ? (
                        <CornerDownLeft className="h-3.5 w-3.5 text-amber-600" />
                      ) : (
                        <ArrowRight className="h-3.5 w-3.5 opacity-60" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer Hints */}
        <div className="flex items-center justify-between border-t border-[#EFE7DC] bg-[#FAF6F0] px-4 py-2 font-mono text-[10px] font-medium text-[#7A6D5E]">
          <div className="flex items-center gap-3">
            <span>↑↓ Navigate</span>
            <span>↵ Open</span>
            <span>ESC Close</span>
          </div>
          <span>
            {results.length} {results.length === 1 ? 'result' : 'results'}
          </span>
        </div>
      </div>
    </div>
  );
}

'use client';

import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  Check,
  Plus,
  RotateCcw,
  Share2,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import type {
  DiagramNodeSpec,
  InteractiveLesson,
  NodeCategory,
  SandboxOverlay,
  TrackId,
} from '@/types/curriculum';
import { TRACKS, TRACK_ORDER } from '@/lib/tracks';
import { buildSandboxShareUrl } from '@/lib/sandboxSerializer';
import { useSystemForgeStore } from '@/store';
import { getLessonById } from '@/data';

export interface SandboxCreatorPanelProps {
  lesson?: InteractiveLesson;
}

const NODE_CATEGORY_OPTIONS: readonly { value: NodeCategory; label: string }[] =
  [
    { value: 'compute', label: 'Compute / Service' },
    { value: 'database', label: 'Database / Storage' },
    { value: 'cache', label: 'Cache / In-Memory' },
    { value: 'queue', label: 'Queue / Event Stream' },
    { value: 'network', label: 'Network / Gateway' },
    { value: 'security', label: 'Security / Identity' },
    { value: 'ai', label: 'AI / LLM / Agent' },
    { value: 'observability', label: 'Observability / Telemetry' },
    { value: 'client', label: 'Client / Edge User' },
  ] as const;

export function SandboxCreatorPanel({
  lesson: lessonProp,
}: SandboxCreatorPanelProps) {
  const isSandboxMode = useSystemForgeStore((s) => s.isSandboxMode);
  const activeLessonId = useSystemForgeStore((s) => s.activeLessonId);
  const overlaysByLesson = useSystemForgeStore((s) => s.overlaysByLesson);
  const addSandboxNode = useSystemForgeStore((s) => s.addSandboxNode);
  const resetLessonSandbox = useSystemForgeStore((s) => s.resetLessonSandbox);
  const setSandboxMode = useSystemForgeStore((s) => s.setSandboxMode);

  const lesson = useMemo(
    () =>
      lessonProp ?? (activeLessonId ? getLessonById(activeLessonId) : undefined),
    [lessonProp, activeLessonId],
  );

  const lessonId = lesson?.id ?? activeLessonId;
  const defaultTrack: TrackId = lesson?.track ?? 'swe';

  const [label, setLabel] = useState('');
  const [sublabel, setSublabel] = useState('');
  const [category, setCategory] = useState<NodeCategory>('compute');
  const [track, setTrack] = useState<TrackId>(defaultTrack);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  const counterRef = useRef(1);
  const toastTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    setTrack(defaultTrack);
  }, [defaultTrack, lessonId]);

  useEffect(() => {
    return () => {
      if (toastTimeoutRef.current !== null) {
        window.clearTimeout(toastTimeoutRef.current);
      }
    };
  }, []);

  if (!isSandboxMode || !lessonId) {
    return null;
  }

  const currentOverlay: SandboxOverlay | undefined = overlaysByLesson[lessonId];
  const addedNodesCount = currentOverlay?.addedNodes.length ?? 0;
  const addedEdgesCount = currentOverlay?.addedEdges.length ?? 0;
  const movedCount = currentOverlay
    ? Object.keys(currentOverlay.movedPositions).length
    : 0;
  const removedCount = currentOverlay?.removedNodeIds.length ?? 0;
  const hasModifications =
    addedNodesCount > 0 ||
    addedEdgesCount > 0 ||
    movedCount > 0 ||
    removedCount > 0;

  const handleAddNode = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedLabel = label.trim();
    const trimmedSublabel = sublabel.trim();
    const seq = counterRef.current;
    counterRef.current += 1;

    const categoryMeta = NODE_CATEGORY_OPTIONS.find(
      (opt) => opt.value === category,
    );
    const resolvedLabel =
      trimmedLabel.length > 0
        ? trimmedLabel
        : `Custom ${categoryMeta?.label.split(' ')[0] ?? 'Node'} ${seq}`;

    const newNode: DiagramNodeSpec = {
      id: `sandbox-node-${Date.now()}-${seq}`,
      label: resolvedLabel,
      ...(trimmedSublabel.length > 0 ? { sublabel: trimmedSublabel } : {}),
      category,
      tracks: [track],
      position: {
        x: 160 + (addedNodesCount % 4) * 72,
        y: 260 + Math.floor(addedNodesCount / 4) * 64,
      },
      specs: {
        Mode: 'Sandbox',
      },
    };

    addSandboxNode(lessonId, newNode);
    setLabel('');
    setSublabel('');
  };

  const handleCopyShareUrl = async () => {
    const overlayToShare: SandboxOverlay = currentOverlay ?? {
      lessonId,
      addedNodes: [],
      addedEdges: [],
      movedPositions: {},
      removedNodeIds: [],
    };

    const baseUrl =
      typeof window !== 'undefined' ? window.location.href : 'https://archdag.local/';
    const shareUrl = buildSandboxShareUrl(baseUrl, overlayToShare);

    let copied = false;
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(shareUrl);
        copied = true;
      } catch {
        copied = false;
      }
    }

    if (typeof window !== 'undefined') {
      try {
        const hashPart = shareUrl.slice(shareUrl.indexOf('#'));
        window.history.replaceState(null, '', hashPart);
      } catch {
        // Ignore history restrictions in sandboxed iframes
      }
    }

    setShareFeedback(copied ? 'Share URL copied!' : 'Share URL saved to hash!');
    if (toastTimeoutRef.current !== null) {
      window.clearTimeout(toastTimeoutRef.current);
    }
    toastTimeoutRef.current = window.setTimeout(() => {
      setShareFeedback(null);
    }, 2600);
  };

  const handleReset = () => {
    resetLessonSandbox(lessonId);
    setShareFeedback(null);
  };

  return (
    <aside
      data-testid="sandbox-creator-panel"
      aria-label="Sandbox architecture editor"
      className="pointer-events-auto w-[280px] rounded-2xl border border-amber-300 bg-[#FFFDF9]/98 p-3.5 shadow-[0_14px_36px_rgba(102,82,56,0.16)] backdrop-blur-xl"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-[#EFE7DC] pb-2.5">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg border border-amber-200 bg-amber-50 text-amber-700">
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-xs font-bold text-[#1E1915]">
              Sandbox Studio
            </h3>
            <p className="font-mono text-[9.5px] text-amber-700">
              Drag shapes · Connect handles
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setSandboxMode(false)}
          title="Exit Sandbox Mode"
          aria-label="Exit Sandbox Mode"
          className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-[#8D7E6E] transition-colors hover:bg-[#F4EDE3] hover:text-[#1E1915]"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Add Node Form */}
      <form onSubmit={handleAddNode} className="mt-3 space-y-2.5">
        <div>
          <label
            htmlFor="sf-sandbox-label"
            className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-wider text-[#7A6D5E]"
          >
            Component Label
          </label>
          <input
            id="sf-sandbox-label"
            data-testid="sandbox-node-label-input"
            type="text"
            value={label}
            onChange={(event) => setLabel(event.target.value)}
            placeholder="e.g. Redis Rate Limiter"
            className="w-full rounded-lg border border-[#DDD0BE] bg-[#FFFFFF] px-2.5 py-1.5 text-xs text-[#1E1915] placeholder-[#9E8F7E] focus:border-amber-500 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="sf-sandbox-sublabel"
            className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-wider text-[#7A6D5E]"
          >
            Sublabel <span className="text-[#A59786]">(optional)</span>
          </label>
          <input
            id="sf-sandbox-sublabel"
            data-testid="sandbox-node-sublabel-input"
            type="text"
            value={sublabel}
            onChange={(event) => setSublabel(event.target.value)}
            placeholder="e.g. Sliding window · 10k rps"
            className="w-full rounded-lg border border-[#DDD0BE] bg-[#FFFFFF] px-2.5 py-1.5 text-xs text-[#1E1915] placeholder-[#9E8F7E] focus:border-amber-500 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label
              htmlFor="sf-sandbox-category"
              className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-wider text-[#7A6D5E]"
            >
              Shape Type
            </label>
            <select
              id="sf-sandbox-category"
              data-testid="sandbox-node-category-select"
              value={category}
              onChange={(event) =>
                setCategory(event.target.value as NodeCategory)
              }
              className="w-full rounded-lg border border-[#DDD0BE] bg-[#FFFFFF] px-2 py-1.5 text-[11px] text-[#1E1915] focus:border-amber-500 focus:outline-none"
            >
              {NODE_CATEGORY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="sf-sandbox-track"
              className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-wider text-[#7A6D5E]"
            >
              Domain Track
            </label>
            <select
              id="sf-sandbox-track"
              data-testid="sandbox-node-track-select"
              value={track}
              onChange={(event) => setTrack(event.target.value as TrackId)}
              className="w-full rounded-lg border border-[#DDD0BE] bg-[#FFFFFF] px-2 py-1.5 text-[11px] text-[#1E1915] focus:border-amber-500 focus:outline-none"
            >
              {TRACK_ORDER.map((tid) => (
                <option key={tid} value={tid}>
                  {TRACKS[tid].shortName}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          type="submit"
          data-testid="sandbox-add-node-btn"
          className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-amber-600 px-3 py-2 font-mono text-xs font-bold text-white shadow-xs transition-all hover:bg-amber-700"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Add Node</span>
        </button>
      </form>

      {/* Live Overlay Diff Summary */}
      {hasModifications ? (
        <div className="mt-3 flex flex-wrap items-center gap-1.5 rounded-lg border border-[#EDE5D9] bg-[#FAF6F0] px-2.5 py-1.5 font-mono text-[10px] font-semibold">
          {addedNodesCount > 0 ? (
            <span className="text-emerald-700">+{addedNodesCount} nodes</span>
          ) : null}
          {addedEdgesCount > 0 ? (
            <span className="text-cyan-700">+{addedEdgesCount} edges</span>
          ) : null}
          {movedCount > 0 ? (
            <span className="text-amber-700">{movedCount} moved</span>
          ) : null}
          {removedCount > 0 ? (
            <span className="text-rose-700">-{removedCount} removed</span>
          ) : null}
        </div>
      ) : null}

      {/* Share & Reset Actions */}
      <div className="mt-3 flex items-center gap-2 border-t border-[#EFE7DC] pt-3">
        <button
          type="button"
          data-testid="sandbox-share-btn"
          onClick={handleCopyShareUrl}
          className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1.5 font-mono text-[11px] font-bold text-amber-900 transition-all hover:bg-amber-100"
        >
          {shareFeedback ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
              <span className="truncate text-emerald-800">Copied!</span>
            </>
          ) : (
            <>
              <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Copy Share URL</span>
            </>
          )}
        </button>

        <button
          type="button"
          data-testid="sandbox-reset-btn"
          onClick={handleReset}
          disabled={!hasModifications}
          title="Reset Sandbox Changes"
          aria-label="Reset Sandbox"
          className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-lg border border-[#E2D6C5] bg-[#FAF6F0] px-2.5 py-1.5 font-mono text-[11px] font-semibold text-[#5C5146] transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>

      {shareFeedback ? (
        <div
          role="status"
          aria-live="polite"
          data-testid="sandbox-share-toast"
          className="mt-2 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-center font-mono text-[10px] font-semibold text-emerald-800"
        >
          {shareFeedback}
        </div>
      ) : null}
    </aside>
  );
}

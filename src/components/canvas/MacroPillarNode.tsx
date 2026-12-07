'use client';

import { memo, type KeyboardEvent } from 'react';
import { Handle, Position, type Node, type NodeProps } from '@xyflow/react';
import {
  ArrowUpRight,
  CheckCircle2,
  GitMerge,
  Sparkles,
} from 'lucide-react';
import type { PillarSpec, TrackId } from '@/types/curriculum';
import { TRACKS } from '@/lib/tracks';

export interface MacroPillarNodeData extends Record<string, unknown> {
  pillar: PillarSpec;
  totalLessons: number;
  completedLessons: number;
  onOpenPillar: (pillarId: string) => void;
}

export type MacroPillarFlowNode = Node<MacroPillarNodeData, 'macroPillar'>;

function MacroPillarNodeComponent({
  data,
  selected,
}: NodeProps<MacroPillarFlowNode>) {
  const { pillar, totalLessons, completedLessons, onOpenPillar } = data;
  const primaryTrack = TRACKS[pillar.track];
  const accentHex = primaryTrack.accentHex;
  const isMerge = pillar.isMergeNode === true;

  const allTracks: TrackId[] = [
    pillar.track,
    ...(pillar.secondaryTracks ?? []),
  ];
  const trackColors = allTracks.map((tid) => TRACKS[tid].accentHex);

  const progressPct =
    totalLessons > 0
      ? Math.min(100, Math.round((completedLessons / totalLessons) * 100))
      : 0;
  const isFullyMastered = totalLessons > 0 && completedLessons >= totalLessons;

  const handleOpen = () => {
    onOpenPillar(pillar.id);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleOpen();
    }
  };

  const multiTrackGradient =
    trackColors.length > 1
      ? `linear-gradient(90deg, ${trackColors.join(', ')})`
      : accentHex;

  return (
    <div
      data-testid={`macro-pillar-node-${pillar.id}`}
      role="button"
      tabIndex={0}
      onClick={handleOpen}
      onKeyDown={handleKeyDown}
      style={{
        borderColor: selected
          ? accentHex
          : isMerge
            ? `${accentHex}99`
            : '#E5DACB',
        boxShadow: isMerge
          ? `0 10px 26px rgba(102, 82, 56, 0.14), 0 0 0 1px ${accentHex}44`
          : selected
            ? `0 0 0 2px ${accentHex}44, 0 10px 24px rgba(102, 82, 56, 0.14)`
            : '0 6px 18px rgba(102, 82, 56, 0.08)',
      }}
      className={`group relative cursor-pointer rounded-2xl border bg-[#FFFFFF] p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
        isMerge ? 'w-[292px] bg-[#FFFDF8]' : 'w-[274px]'
      }`}
    >
      {/* Top accent strip */}
      <div
        style={{ background: multiTrackGradient }}
        className="absolute inset-x-4 top-0 h-[3px] rounded-b-full"
      />

      {/* Handles */}
      <Handle
        type="target"
        position={Position.Left}
        style={{
          backgroundColor: '#FFFDF9',
          borderColor: accentHex,
        }}
        className="!h-2.5 !w-2.5 !border-2"
      />
      <Handle
        type="source"
        position={Position.Right}
        style={{
          backgroundColor: accentHex,
          borderColor: '#FFFDF9',
        }}
        className="!h-2.5 !w-2.5 !border-2"
      />

      {/* Header Row */}
      <div className="flex items-center justify-between gap-2">
        {isMerge ? (
          <span
            style={{
              borderColor: `${accentHex}55`,
              backgroundColor: `${accentHex}14`,
              color: '#1E1915',
            }}
            className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[9.5px] font-bold uppercase tracking-wider"
          >
            <GitMerge
              style={{ color: accentHex }}
              className="h-3 w-3 shrink-0"
              aria-hidden="true"
            />
            <span>Cross-Track Merge</span>
          </span>
        ) : (
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-wider ${primaryTrack.bgTintClass} ${primaryTrack.borderClass} ${primaryTrack.textClass}`}
          >
            <span
              style={{ backgroundColor: accentHex }}
              className="h-1.5 w-1.5 rounded-full"
            />
            <span>{primaryTrack.shortName}</span>
          </span>
        )}

        <div className="flex items-center gap-1">
          {isFullyMastered ? (
            <CheckCircle2
              className="h-4 w-4 text-emerald-600"
              aria-label="Pillar mastered"
            />
          ) : (
            <span className="font-mono text-[10px] font-medium text-[#9A8B7A]">
              P{String(pillar.order).padStart(2, '0')}
            </span>
          )}
          <ArrowUpRight className="h-3.5 w-3.5 text-[#9A8B7A] transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#1E1915]" />
        </div>
      </div>

      {/* Title & Subtitle */}
      <h3 className="mt-2.5 line-clamp-1 text-[14.5px] font-bold leading-snug text-[#1E1915]">
        {pillar.title}
      </h3>
      <p className="mt-1 line-clamp-2 min-h-[30px] text-[11.5px] leading-relaxed text-[#6B5F52]">
        {pillar.subtitle}
      </p>

      {/* Multi-Track Pills for Cross-Track Merge Nodes */}
      {isMerge ? (
        <div className="mt-2 flex flex-wrap items-center gap-1">
          {allTracks.map((tid) => {
            const meta = TRACKS[tid];
            return (
              <span
                key={tid}
                className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider ${meta.bgTintClass} ${meta.borderClass} ${meta.textClass}`}
              >
                <span
                  style={{ backgroundColor: meta.accentHex }}
                  className="h-1.5 w-1.5 rounded-full"
                />
                {tid}
              </span>
            );
          })}
        </div>
      ) : null}

      {/* Mastery Progress Bar */}
      <div className="mt-3 border-t border-[#EFE7DC] pt-2.5">
        <div className="flex items-center justify-between text-[10.5px]">
          <span className="inline-flex items-center gap-1 font-mono text-[#7C6F61]">
            {isMerge ? (
              <Sparkles
                style={{ color: accentHex }}
                className="h-3 w-3 shrink-0"
                aria-hidden="true"
              />
            ) : null}
            <span>
              {completedLessons} / {totalLessons} mastered
            </span>
          </span>
          <span
            style={{ color: isFullyMastered ? '#059669' : accentHex }}
            className="font-mono font-bold"
          >
            {progressPct}%
          </span>
        </div>

        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#EFE7DC]">
          <div
            style={{
              width: `${progressPct}%`,
              background: isFullyMastered ? '#059669' : multiTrackGradient,
            }}
            className="h-full rounded-full transition-all duration-300"
          />
        </div>
      </div>
    </div>
  );
}

export const MacroPillarNode = memo(MacroPillarNodeComponent);
MacroPillarNode.displayName = 'MacroPillarNode';

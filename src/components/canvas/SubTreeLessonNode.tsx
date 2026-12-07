'use client';

import { memo, type KeyboardEvent } from 'react';
import { Handle, Position, type Node, type NodeProps } from '@xyflow/react';
import {
  ArrowRight,
  CheckCircle2,
  GitMerge,
  Layers,
  Sparkles,
} from 'lucide-react';
import type {
  DifficultyLevel,
  InteractiveLesson,
  TrackId,
} from '@/types/curriculum';
import { TRACKS } from '@/lib/tracks';

export interface SubTreeLessonNodeData extends Record<string, unknown> {
  lesson: InteractiveLesson;
  isCompleted: boolean;
  isVisited: boolean;
  onOpenLesson: (lessonId: string, pillarId: string) => void;
}

export type SubTreeLessonFlowNode = Node<SubTreeLessonNodeData, 'subTreeLesson'>;

const DIFFICULTY_STYLES: Record<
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

function SubTreeLessonNodeComponent({
  data,
  selected,
}: NodeProps<SubTreeLessonFlowNode>) {
  const { lesson, isCompleted, isVisited, onOpenLesson } = data;
  const primaryTrack = TRACKS[lesson.track];
  const accentHex = primaryTrack?.accentHex ?? '#3B82F6';
  const diffStyle = DIFFICULTY_STYLES[lesson.difficulty];
  const stepCode = String(lesson.order).padStart(2, '0');

  const allTracks: TrackId[] = [
    lesson.track,
    ...(lesson.secondaryTracks ?? []),
  ];
  const isCrossTrack = allTracks.length > 1;

  const handleOpen = () => {
    onOpenLesson(lesson.id, lesson.pillarId);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleOpen();
    }
  };

  return (
    <div
      data-testid={`subtree-lesson-node-${lesson.id}`}
      role="button"
      tabIndex={0}
      onClick={handleOpen}
      onKeyDown={handleKeyDown}
      style={{
        borderColor: selected
          ? accentHex
          : isCompleted
            ? '#6EE7B7'
            : '#E5DACB',
        boxShadow: selected
          ? `0 0 0 2px ${accentHex}40, 0 10px 26px rgba(102, 82, 56, 0.14)`
          : '0 8px 22px rgba(102, 82, 56, 0.09)',
      }}
      className="group relative w-[294px] cursor-pointer rounded-2xl border bg-[#FFFFFF] p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
    >
      {/* Top accent rail */}
      <div
        style={{
          background: isCrossTrack
            ? `linear-gradient(90deg, ${allTracks
                .map((tid) => TRACKS[tid]?.accentHex ?? '#3B82F6')
                .join(', ')})`
            : accentHex,
        }}
        className="absolute inset-x-4 top-0 h-[3px] rounded-b-full"
      />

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

      {/* Header: Step number + Difficulty + Mastery */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            style={{
              borderColor: `${accentHex}44`,
              backgroundColor: `${accentHex}14`,
              color: accentHex,
            }}
            className="inline-flex h-6 min-w-7 items-center justify-center rounded-md border px-1.5 font-mono text-[11px] font-bold tracking-wider"
          >
            {stepCode}
          </span>
          <span
            className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold tracking-wide ${diffStyle.className}`}
          >
            {diffStyle.label}
          </span>
        </div>

        {isCompleted ? (
          <span
            data-testid={`subtree-lesson-mastered-${lesson.id}`}
            className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700"
          >
            <CheckCircle2 className="h-3 w-3 shrink-0" />
            <span>Mastered</span>
          </span>
        ) : isVisited ? (
          <span className="inline-flex items-center gap-1 rounded-full border border-[#E5DACB] bg-[#FAF6F0] px-2 py-0.5 font-mono text-[10px] text-[#7A6E60]">
            In Progress
          </span>
        ) : null}
      </div>

      {/* Title & Tagline */}
      <h3 className="mt-3 text-[15px] font-bold leading-snug text-[#1E1915]">
        {lesson.title}
      </h3>
      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#6B5F52]">
        {lesson.tagline}
      </p>

      {/* Pattern Name & Multi-track indicators */}
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <span className="inline-flex max-w-full items-center gap-1.5 rounded-md border border-[#E8DED0] bg-[#FAF6F0] px-2 py-1 font-mono text-[10px] font-medium text-[#4F443A]">
          <Layers className="h-3 w-3 shrink-0 text-[#8E7F6F]" />
          <span className="truncate">{lesson.concept.patternName}</span>
        </span>

        {isCrossTrack ? (
          <span className="inline-flex items-center gap-1 rounded-md border border-[#E8DED0] bg-[#FAF6F0] px-1.5 py-1 text-[10px] font-medium text-[#5C5146]">
            <GitMerge className="h-3 w-3 text-[#8E7F6F]" />
            <span className="flex items-center gap-1">
              {allTracks.map((tid) => (
                <span
                  key={tid}
                  style={{ backgroundColor: TRACKS[tid]?.accentHex ?? '#3B82F6' }}
                  className="h-2 w-2 rounded-full"
                />
              ))}
            </span>
          </span>
        ) : null}
      </div>

      {/* Footer CTA */}
      <div className="mt-3.5 flex items-center justify-between border-t border-[#EFE7DC] pt-3">
        <span className="inline-flex items-center gap-1 font-mono text-[10.5px] text-[#7F7163]">
          <Sparkles className="h-3 w-3 text-amber-500" />
          <span>{lesson.simulation.normalFlow.length} animated steps</span>
        </span>

        <span
          style={{ color: accentHex }}
          className="inline-flex items-center gap-1 text-[11.5px] font-bold tracking-wide transition-colors"
        >
          <span>Open Lab</span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
        </span>
      </div>
    </div>
  );
}

export const SubTreeLessonNode = memo(SubTreeLessonNodeComponent);
SubTreeLessonNode.displayName = 'SubTreeLessonNode';

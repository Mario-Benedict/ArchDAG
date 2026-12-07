'use client';

import { memo, type CSSProperties } from 'react';
import {
  BaseEdge,
  EdgeLabelRenderer,
  getSmoothStepPath,
  type Edge,
  type EdgeProps,
} from '@xyflow/react';
import { AlertTriangle } from 'lucide-react';
import type { TrackId } from '@/types/curriculum';

export interface PacketEdgeData extends Record<string, unknown> {
  label?: string;
  protocol?: string;
  packetLabel?: string;
  tracks: TrackId[];
  isActive: boolean;
  isBroken: boolean;
  isDimmed: boolean;
  accentHex: string;
}

export type PacketFlowEdge = Edge<PacketEdgeData, 'packet'>;

function PacketEdgeComponent({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  markerEnd,
  markerStart,
  style,
  selected,
  data,
}: EdgeProps<PacketFlowEdge>) {
  const [edgePath, labelX, labelY] = getSmoothStepPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
    borderRadius: 16,
  });

  const isActive = data?.isActive ?? false;
  const isBroken = data?.isBroken ?? false;
  const isDimmed = data?.isDimmed ?? false;
  const accentHex = data?.accentHex ?? '#D97706';
  const packetLabel = data?.packetLabel;
  const protocol = data?.protocol;
  const label = data?.label;

  const strokeColor = isBroken
    ? '#E11D48'
    : isActive
      ? accentHex
      : selected
        ? accentHex
        : '#B5A897';

  const strokeWidth = isBroken || isActive ? 2.8 : selected ? 2.2 : 1.75;
  const strokeOpacity =
    isDimmed && !isActive && !isBroken ? 0.2 : isActive || isBroken ? 1 : 0.85;

  const edgeClassName = isBroken
    ? 'sf-edge-broken'
    : isActive
      ? 'sf-edge-animated'
      : undefined;

  const computedStyle: CSSProperties = {
    ...style,
    stroke: strokeColor,
    strokeWidth,
    strokeOpacity,
    transition: 'stroke 200ms ease, stroke-opacity 220ms ease, stroke-width 200ms ease',
    ...(isActive && !isBroken
      ? { filter: `drop-shadow(0 0 5px ${accentHex}70)` }
      : isBroken
        ? { filter: 'drop-shadow(0 0 6px rgba(225, 29, 72, 0.55))' }
        : {}),
  };

  const hasVisibleBadge =
    isBroken ||
    (isActive && Boolean(packetLabel)) ||
    Boolean(protocol) ||
    Boolean(label);

  return (
    <>
      {isActive && !isBroken ? (
        <path
          d={edgePath}
          fill="none"
          stroke={accentHex}
          strokeWidth={8}
          strokeOpacity={0.18}
          className="pointer-events-none"
        />
      ) : null}

      {isBroken ? (
        <path
          d={edgePath}
          fill="none"
          stroke="#E11D48"
          strokeWidth={8}
          strokeOpacity={0.18}
          className="pointer-events-none"
        />
      ) : null}

      <BaseEdge
        id={id}
        path={edgePath}
        {...(markerEnd !== undefined ? { markerEnd } : {})}
        {...(markerStart !== undefined ? { markerStart } : {})}
        {...(edgeClassName !== undefined ? { className: edgeClassName } : {})}
        style={computedStyle}
      />

      {/* Animated Glowing Packet Orbs traveling along the active wire */}
      {isActive && !isBroken ? (
        <g className="pointer-events-none">
          <circle r={8.5} fill={accentHex} fillOpacity={0.22}>
            <animateMotion dur="1.05s" repeatCount="indefinite" path={edgePath} />
          </circle>
          <circle r={5} fill={accentHex} stroke="#FFFFFF" strokeWidth={1.5}>
            <animateMotion dur="1.05s" repeatCount="indefinite" path={edgePath} />
          </circle>
          <circle r={3.5} fill={accentHex} fillOpacity={0.65}>
            <animateMotion
              dur="1.05s"
              begin="0.52s"
              repeatCount="indefinite"
              path={edgePath}
            />
          </circle>
        </g>
      ) : null}

      {isBroken ? (
        <g className="pointer-events-none">
          <circle r={7} fill="#E11D48" fillOpacity={0.25}>
            <animateMotion dur="1.4s" repeatCount="indefinite" path={edgePath} />
          </circle>
          <circle r={4} fill="#E11D48" stroke="#FFFFFF" strokeWidth={1.2}>
            <animateMotion dur="1.4s" repeatCount="indefinite" path={edgePath} />
          </circle>
        </g>
      ) : null}

      {hasVisibleBadge ? (
        <EdgeLabelRenderer>
          <div
            style={{
              position: 'absolute',
              transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
              pointerEvents: 'none',
            }}
            className="nodrag nopan z-10"
          >
            {isBroken ? (
              <div className="flex items-center gap-1.5 rounded-full border border-rose-300 bg-rose-600 px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-white shadow-md">
                <AlertTriangle className="h-3 w-3 shrink-0 text-rose-100" />
                <span className="font-mono uppercase">FAULT</span>
                {label ? (
                  <span className="max-w-[140px] truncate text-rose-100">
                    · {label}
                  </span>
                ) : null}
              </div>
            ) : isActive && packetLabel ? (
              <div
                style={{
                  borderColor: accentHex,
                  boxShadow: `0 4px 16px ${accentHex}38`,
                }}
                className="flex items-center gap-1.5 rounded-full border-2 bg-white px-2.5 py-0.5 text-[10.5px] font-semibold text-[#1E1915]"
              >
                <span
                  style={{ backgroundColor: accentHex }}
                  className="h-2 w-2 shrink-0 animate-pulse rounded-full"
                />
                <span className="max-w-[200px] truncate font-mono tracking-tight">
                  {packetLabel}
                </span>
              </div>
            ) : (
              <div
                style={{ opacity: isDimmed ? 0.22 : 0.96 }}
                className="flex items-center gap-1.5 rounded-md border border-[#E2D7C7] bg-[#FFFDF9]/95 px-2 py-0.5 text-[10px] text-[#5C5146] shadow-sm transition-opacity duration-200"
              >
                {protocol ? (
                  <span
                    style={{ color: accentHex }}
                    className="font-mono text-[9.5px] font-bold uppercase tracking-wider"
                  >
                    {protocol}
                  </span>
                ) : null}
                {protocol && label ? (
                  <span className="text-[#C7B9A5]">·</span>
                ) : null}
                {label ? (
                  <span className="max-w-[150px] truncate font-medium text-[#4A4036]">
                    {label}
                  </span>
                ) : null}
              </div>
            )}
          </div>
        </EdgeLabelRenderer>
      ) : null}
    </>
  );
}

export const PacketEdge = memo(PacketEdgeComponent);
PacketEdge.displayName = 'PacketEdge';

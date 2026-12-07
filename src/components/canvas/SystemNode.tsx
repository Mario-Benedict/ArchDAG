'use client';

import { memo, type CSSProperties, type MouseEvent, type ReactNode } from 'react';
import { Handle, Position, type Node, type NodeProps } from '@xyflow/react';
import {
  Activity,
  AlertTriangle,
  BrainCircuit,
  Cpu,
  Database,
  Layers,
  Monitor,
  Network,
  Shield,
  Trash2,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import type { DiagramNodeSpec, NodeCategory, TrackId } from '@/types/curriculum';
import { TRACKS } from '@/lib/tracks';

export interface SystemNodeData extends Record<string, unknown> {
  spec: DiagramNodeSpec;
  isActive: boolean;
  isBroken: boolean;
  isFailover?: boolean;
  isDimmed: boolean;
  diffStatus?: 'added' | 'modified' | 'base';
  isSandboxMode: boolean;
  isSandboxAdded?: boolean;
  onDeleteSandboxNode?: (nodeId: string) => void;
}

export type SystemFlowNode = Node<SystemNodeData, 'systemNode'>;

const CATEGORY_ICON_MAP: Record<NodeCategory, LucideIcon> = {
  client: Monitor,
  network: Network,
  compute: Cpu,
  database: Database,
  queue: Layers,
  cache: Zap,
  security: Shield,
  ai: BrainCircuit,
  observability: Activity,
};

const CATEGORY_LABEL_MAP: Record<NodeCategory, string> = {
  client: 'CLIENT',
  network: 'NETWORK',
  compute: 'SERVICE',
  database: 'DATABASE',
  queue: 'QUEUE / LOG',
  cache: 'CACHE',
  security: 'SECURITY',
  ai: 'AI CORE',
  observability: 'TELEMETRY',
};

interface ShapeBackdropProps {
  category: NodeCategory;
  strokeColor: string;
  accentHex: string;
  isBroken: boolean;
  isActive: boolean;
  uid: string;
}

/**
 * Renders an authentic architectural silhouette behind the node content
 * so Databases look like 3D cylinders, Queues look like stream pipes,
 * Security looks like shields, Networks look like clouds, Caches look
 * like memory chips, AI looks like neural hexagons, etc.
 */
function ArchitecturalShapeBackdrop({
  category,
  strokeColor,
  accentHex,
  isBroken,
  isActive,
  uid,
}: ShapeBackdropProps) {
  const safeId = uid.replace(/[^a-zA-Z0-9_-]/g, '_');
  const strokeWidth = isBroken || isActive ? 2.4 : 1.75;
  const fillTop = isBroken ? '#FFF1F2' : '#FFFFFF';
  const fillBottom = isBroken ? '#FFE4E6' : '#FBF5EC';
  const tintFill = isBroken ? 'rgba(225, 29, 72, 0.12)' : `${accentHex}16`;
  const subtleStroke = isBroken ? 'rgba(225, 29, 72, 0.35)' : `${accentHex}44`;

  if (category === 'database') {
    return (
      <svg
        viewBox="0 0 220 132"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`db-body-${safeId}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={fillBottom} />
            <stop offset="35%" stopColor={fillTop} />
            <stop offset="100%" stopColor={fillBottom} />
          </linearGradient>
        </defs>
        {/* Cylinder body */}
        <path
          d="M 8,20 L 8,110 A 102,16 0 0,0 212,110 L 212,20 Z"
          fill={`url(#db-body-${safeId})`}
          stroke={strokeColor}
          strokeWidth={strokeWidth}
        />
        {/* Subtle platter divider arcs */}
        <path
          d="M 8,48 A 102,14 0 0,0 212,48"
          fill="none"
          stroke={subtleStroke}
          strokeWidth={1.1}
          strokeDasharray="3 3"
        />
        <path
          d="M 8,88 A 102,14 0 0,0 212,88"
          fill="none"
          stroke={subtleStroke}
          strokeWidth={1.1}
          strokeDasharray="3 3"
        />
        {/* 3D Elliptical Top Cap */}
        <ellipse
          cx="110"
          cy="20"
          rx="102"
          ry="16"
          fill={fillTop}
          stroke={strokeColor}
          strokeWidth={strokeWidth}
        />
        <ellipse
          cx="110"
          cy="20"
          rx="86"
          ry="10"
          fill={tintFill}
          stroke={subtleStroke}
          strokeWidth={1}
        />
      </svg>
    );
  }

  if (category === 'queue') {
    return (
      <svg
        viewBox="0 0 236 116"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`q-body-${safeId}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={fillTop} />
            <stop offset="100%" stopColor={fillBottom} />
          </linearGradient>
        </defs>
        {/* Horizontal Cylinder Tube */}
        <path
          d="M 22,8 L 212,8 A 16,50 0 0,1 212,108 L 22,108 A 16,50 0 0,1 22,8 Z"
          fill={`url(#q-body-${safeId})`}
          stroke={strokeColor}
          strokeWidth={strokeWidth}
        />
        {/* Partition slot ribs */}
        <path
          d="M 40,10 A 12,48 0 0,0 40,106"
          fill="none"
          stroke={subtleStroke}
          strokeWidth={1.2}
        />
        <path
          d="M 186,10 A 12,48 0 0,0 186,106"
          fill="none"
          stroke={subtleStroke}
          strokeWidth={1.2}
        />
        {/* Open 3D right pipe face */}
        <ellipse
          cx="212"
          cy="58"
          rx="15"
          ry="49"
          fill={tintFill}
          stroke={strokeColor}
          strokeWidth={strokeWidth}
        />
        <ellipse
          cx="212"
          cy="58"
          rx="7"
          ry="28"
          fill={fillTop}
          stroke={subtleStroke}
          strokeWidth={1.1}
        />
      </svg>
    );
  }

  if (category === 'security') {
    return (
      <svg
        viewBox="0 0 220 144"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`sec-body-${safeId}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={fillTop} />
            <stop offset="100%" stopColor={fillBottom} />
          </linearGradient>
        </defs>
        {/* Heraldic Shield Path */}
        <path
          d="M 110,5 L 208,22 L 204,76 C 201,106 164,126 110,139 C 56,126 19,106 16,76 L 12,22 Z"
          fill={`url(#sec-body-${safeId})`}
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
        />
        {/* Inner Shield Crest Line */}
        <path
          d="M 110,13 L 198,28 L 194,75 C 192,100 158,118 110,130 C 62,118 28,100 26,75 L 22,28 Z"
          fill={tintFill}
          fillOpacity={0.45}
          stroke={subtleStroke}
          strokeWidth={1}
        />
      </svg>
    );
  }

  if (category === 'network') {
    return (
      <svg
        viewBox="0 0 244 134"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`net-body-${safeId}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={fillTop} />
            <stop offset="100%" stopColor={fillBottom} />
          </linearGradient>
        </defs>
        {/* Crisp Architectural Cloud / Edge Gateway Silhouette */}
        <path
          d="M 52,118 C 22,118 6,102 6,80 C 6,62 18,48 35,44 C 40,22 61,8 88,8 C 107,8 124,15 135,26 C 145,17 160,12 176,14 C 202,17 219,35 219,56 C 231,61 238,73 238,87 C 238,106 222,118 197,118 Z"
          fill={`url(#net-body-${safeId})`}
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
        />
        <path
          d="M 54,110 C 31,110 16,97 16,80 C 16,66 26,55 41,52"
          fill="none"
          stroke={subtleStroke}
          strokeWidth={1.1}
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (category === 'cache') {
    return (
      <svg
        viewBox="0 0 228 118"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        aria-hidden="true"
      >
        {/* Top & Bottom Silicon Memory Pins */}
        {[48, 78, 108, 138, 168].map((x) => (
          <g key={x}>
            <line
              x1={x}
              y1="0"
              x2={x}
              y2="9"
              stroke={strokeColor}
              strokeWidth="2.5"
              strokeLinecap="round"
              opacity={0.75}
            />
            <line
              x1={x}
              y1="109"
              x2={x}
              y2="118"
              stroke={strokeColor}
              strokeWidth="2.5"
              strokeLinecap="round"
              opacity={0.75}
            />
          </g>
        ))}
        {/* Chamfered Octagonal High-Speed Memory Chip */}
        <polygon
          points="26,9 202,9 221,28 221,90 202,109 26,109 7,90 7,28"
          fill={fillTop}
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
        />
        <polygon
          points="31,16 197,16 213,32 213,86 197,102 31,102 15,86 15,32"
          fill={tintFill}
          fillOpacity={0.35}
          stroke={subtleStroke}
          strokeWidth={1}
        />
      </svg>
    );
  }

  if (category === 'ai') {
    return (
      <svg
        viewBox="0 0 236 124"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`ai-body-${safeId}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={fillTop} />
            <stop offset="100%" stopColor={fillBottom} />
          </linearGradient>
        </defs>
        {/* Beveled Neural Hexagon Core */}
        <polygon
          points="30,6 206,6 230,62 206,118 30,118 6,62"
          fill={`url(#ai-body-${safeId})`}
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
        />
        <polygon
          points="36,14 200,14 221,62 200,110 36,110 15,62"
          fill={tintFill}
          fillOpacity={0.4}
          stroke={subtleStroke}
          strokeWidth={1}
        />
        {/* Neural vertex accents */}
        <circle cx="15" cy="62" r="3" fill={strokeColor} opacity={0.75} />
        <circle cx="221" cy="62" r="3" fill={strokeColor} opacity={0.75} />
      </svg>
    );
  }

  return null;
}

function getCategoryWrapperClasses(category: NodeCategory): string {
  switch (category) {
    case 'database':
      return 'min-w-[215px] max-w-[235px] px-5 pb-5 pt-9';
    case 'queue':
      return 'min-w-[228px] max-w-[248px] pl-7 pr-9 py-4';
    case 'security':
      return 'min-w-[214px] max-w-[234px] px-6 pb-8 pt-6 text-center';
    case 'network':
      return 'min-w-[232px] max-w-[254px] px-7 pb-5 pt-7';
    case 'cache':
      return 'min-w-[222px] max-w-[242px] px-6 py-4';
    case 'ai':
      return 'min-w-[230px] max-w-[250px] px-8 py-4';
    case 'client':
    case 'compute':
    case 'observability':
    default:
      return 'min-w-[214px] max-w-[242px]';
  }
}

function SystemNodeComponent({
  id,
  data,
  selected,
}: NodeProps<SystemFlowNode>) {
  const {
    spec,
    isActive,
    isBroken,
    isFailover = false,
    isDimmed,
    diffStatus,
    isSandboxMode,
    isSandboxAdded,
    onDeleteSandboxNode,
  } = data;

  const primaryTrackId: TrackId = spec.tracks[0] ?? 'swe';
  const primaryTrack = TRACKS[primaryTrackId];
  const primaryHex = primaryTrack?.accentHex ?? '#3B82F6';
  const isMultiTrack = spec.tracks.length > 1;
  const Icon = CATEGORY_ICON_MAP[spec.category];
  const categoryLabel = CATEGORY_LABEL_MAP[spec.category];

  const trackColors = spec.tracks.map(
    (trackId) => TRACKS[trackId]?.accentHex ?? '#3B82F6',
  );

  const specEntries = spec.specs ? Object.entries(spec.specs).slice(0, 2) : [];

  const effectiveAccent = isFailover && !isBroken ? '#059669' : primaryHex;

  const statusClass = isBroken
    ? 'sf-node-broken'
    : isActive || isFailover
      ? 'sf-node-active'
      : '';

  const strokeColor = isBroken
    ? '#E11D48'
    : isFailover
      ? '#059669'
      : isActive || selected
        ? primaryHex
        : `${primaryHex}AA`;

  const isSvgSilhouette =
    spec.category === 'database' ||
    spec.category === 'queue' ||
    spec.category === 'security' ||
    spec.category === 'network' ||
    spec.category === 'cache' ||
    spec.category === 'ai';

  const nodeStyle: CSSProperties & { '--sf-accent'?: string } = {
    '--sf-accent': effectiveAccent,
    opacity: isDimmed && !isActive && !isBroken && !isFailover ? 0.28 : 1,
    ...(isSvgSilhouette
      ? {
          filter:
            !isActive && !isBroken
              ? selected
                ? `drop-shadow(0 0 8px ${primaryHex}55) drop-shadow(0 6px 14px rgba(87, 70, 48, 0.14))`
                : 'drop-shadow(0 5px 12px rgba(87, 70, 48, 0.11))'
              : undefined,
        }
      : {
          borderColor: strokeColor,
          boxShadow:
            !isActive && !isBroken
              ? selected
                ? `0 0 0 2px ${primaryHex}44, 0 10px 24px rgba(87, 70, 48, 0.15)`
                : '0 6px 18px rgba(87, 70, 48, 0.1)'
              : undefined,
        }),
  };

  const handleDeleteClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    onDeleteSandboxNode?.(id);
  };

  const handleDotStyle: CSSProperties = {
    backgroundColor: isBroken ? '#E11D48' : primaryHex,
    borderColor: '#FFFDF9',
  };

  const renderInnerContent = (centered = false): ReactNode => (
    <div className={`relative z-10 ${centered ? 'flex flex-col items-center' : ''}`}>
      {/* Header row */}
      <div
        className={`flex items-center gap-2 ${
          centered ? 'justify-center' : 'justify-between'
        }`}
      >
        <div className="flex items-center gap-1.5">
          <span
            style={{
              backgroundColor: isBroken ? '#FFE4E6' : `${primaryHex}1A`,
              color: isBroken ? '#BE123C' : primaryHex,
              borderColor: isBroken ? '#FDA4AF' : `${primaryHex}40`,
            }}
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border"
          >
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <span
            style={{ color: isBroken ? '#BE123C' : primaryHex }}
            className="font-mono text-[9px] font-bold uppercase tracking-widest"
          >
            {categoryLabel}
          </span>
        </div>

        {!centered && isMultiTrack ? (
          <div className="flex items-center gap-0.5">
            {trackColors.map((hex, index) => (
              <span
                key={`${spec.tracks[index] ?? index}`}
                style={{ backgroundColor: hex }}
                className="h-2 w-2 rounded-full ring-1 ring-white"
              />
            ))}
          </div>
        ) : null}
      </div>

      {/* Node Title & Sublabel */}
      <h4 className="mt-1.5 line-clamp-2 text-[12.5px] font-bold leading-snug text-[#1E1915]">
        {spec.label}
      </h4>
      {spec.sublabel ? (
        <p className="mt-0.5 line-clamp-1 text-[10.5px] font-medium text-[#6B5F52]">
          {spec.sublabel}
        </p>
      ) : null}

      {/* Compact Technical Specs */}
      {specEntries.length > 0 ? (
        <div
          className={`mt-2 flex flex-wrap gap-1 ${
            centered ? 'justify-center' : ''
          }`}
        >
          {specEntries.map(([key, value]) => (
            <span
              key={key}
              className="inline-flex max-w-full items-center gap-1 rounded-md border border-[#E6DCCF] bg-[#FAF6F0]/90 px-1.5 py-0.5 font-mono text-[9px] text-[#5C5146]"
            >
              <span className="text-[#8E8070]">{key}:</span>
              <span className="truncate font-semibold text-[#2C241D]">
                {value}
              </span>
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );

  return (
    <div
      data-testid={`system-node-${id}`}
      data-shape={spec.category}
      style={nodeStyle}
      className={`group relative cursor-grab transition-all duration-200 active:cursor-grabbing ${statusClass} ${
        isSvgSilhouette
          ? getCategoryWrapperClasses(spec.category)
          : 'min-w-[216px] max-w-[244px] overflow-visible rounded-xl border-2 bg-[#FFFFFF]'
      }`}
    >
      {/* Real Architectural Silhouette for DB, Queue, Security, Network, Cache, AI */}
      {isSvgSilhouette ? (
        <ArchitecturalShapeBackdrop
          category={spec.category}
          strokeColor={strokeColor}
          accentHex={primaryHex}
          isBroken={isBroken}
          isActive={isActive}
          uid={id}
        />
      ) : null}

      {/* Real Browser Window Frame for Client */}
      {spec.category === 'client' ? (
        <>
          <div className="flex items-center justify-between rounded-t-[10px] border-b border-[#EAE0D3] bg-[#F6EFE6] px-2.5 py-1.5">
            <div className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-rose-400" />
              <span className="h-2 w-2 rounded-full bg-amber-400" />
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
            </div>
            <div className="rounded bg-white/90 px-2 py-0.5 font-mono text-[8.5px] text-[#8A7D6E] ring-1 ring-[#E4D9CA]">
              https://app
            </div>
          </div>
          <div className="p-3">{renderInnerContent(false)}</div>
        </>
      ) : null}

      {/* Real Server Rack / Microservice Chassis for Compute */}
      {spec.category === 'compute' ? (
        <>
          <div
            style={{
              background: isMultiTrack
                ? `linear-gradient(90deg, ${trackColors.join(', ')})`
                : primaryHex,
            }}
            className="h-1.5 w-full rounded-t-[9px]"
          />
          <div className="flex items-center justify-between border-b border-[#EFE6DA] bg-[#FAF6F0] px-3 py-1">
            <div className="flex items-center gap-1">
              <span className="h-1 w-3 rounded-full bg-[#D5C9B9]" />
              <span className="h-1 w-3 rounded-full bg-[#D5C9B9]" />
              <span className="h-1 w-3 rounded-full bg-[#D5C9B9]" />
            </div>
            <div className="flex items-center gap-1">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isBroken
                    ? 'animate-ping bg-rose-500'
                    : isActive
                      ? 'animate-pulse bg-emerald-500'
                      : 'bg-emerald-400'
                }`}
              />
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400/80" />
            </div>
          </div>
          <div className="p-3">{renderInnerContent(false)}</div>
        </>
      ) : null}

      {/* Real Telemetry Oscilloscope Monitor for Observability */}
      {spec.category === 'observability' ? (
        <>
          <div className="relative flex h-7 items-center overflow-hidden rounded-t-[10px] border-b border-[#E8DEC9] bg-[#1F242D] px-2.5">
            <svg
              viewBox="0 0 180 22"
              className="h-5 w-full"
              aria-hidden="true"
            >
              <polyline
                fill="none"
                stroke={isBroken ? '#FB7185' : '#34D399'}
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                points="0,12 24,12 34,12 42,4 50,19 58,9 66,12 104,12 114,5 122,18 130,11 142,12 180,12"
              />
            </svg>
            <span className="ml-1.5 shrink-0 font-mono text-[8px] font-bold uppercase tracking-wider text-emerald-300">
              LIVE
            </span>
          </div>
          <div className="p-3">{renderInnerContent(false)}</div>
        </>
      ) : null}

      {/* Render content inside SVG silhouette shapes */}
      {isSvgSilhouette
        ? renderInnerContent(spec.category === 'security')
        : null}

      {/* Connection Handles (Left/Right primary + Top/Bottom secondary) */}
      <Handle
        type="target"
        position={Position.Left}
        style={handleDotStyle}
        className={`!z-20 !h-2.5 !w-2.5 !border-2 transition-transform ${
          isSandboxMode ? '!scale-110 hover:!scale-125' : ''
        }`}
      />
      <Handle
        type="source"
        position={Position.Right}
        style={handleDotStyle}
        className={`!z-20 !h-2.5 !w-2.5 !border-2 transition-transform ${
          isSandboxMode ? '!scale-110 hover:!scale-125' : ''
        }`}
      />
      <Handle
        id="top-target"
        type="target"
        position={Position.Top}
        style={handleDotStyle}
        className={`!z-20 !h-2 !w-2 !border-[1.5px] transition-opacity ${
          isSandboxMode
            ? 'opacity-90 hover:!scale-125'
            : 'opacity-40 group-hover:opacity-95'
        }`}
      />
      <Handle
        id="bottom-source"
        type="source"
        position={Position.Bottom}
        style={handleDotStyle}
        className={`!z-20 !h-2 !w-2 !border-[1.5px] transition-opacity ${
          isSandboxMode
            ? 'opacity-90 hover:!scale-125'
            : 'opacity-40 group-hover:opacity-95'
        }`}
      />

      {/* Floating Status Badges (Top Right) */}
      <div className="absolute -top-3 right-2 z-30 flex items-center gap-1">
        {isBroken ? (
          <span className="inline-flex items-center gap-1 rounded-full border border-rose-500 bg-rose-600 px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-white shadow-md">
            <AlertTriangle className="h-2.5 w-2.5 text-rose-100" />
            FAULT
          </span>
        ) : null}

        {!isBroken && isFailover ? (
          <span
            data-testid={`system-node-failover-${id}`}
            className="inline-flex items-center gap-1 rounded-full border border-emerald-600 bg-emerald-600 px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-white shadow-md"
          >
            FAILOVER OK
          </span>
        ) : null}

        {!isBroken && diffStatus === 'added' ? (
          <span className="inline-flex items-center rounded-full border border-emerald-600 bg-emerald-600 px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-white shadow-sm">
            + NEW
          </span>
        ) : null}

        {!isBroken && diffStatus === 'modified' ? (
          <span className="inline-flex items-center rounded-full border border-amber-500 bg-amber-500 px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-white shadow-sm">
            UPDATED
          </span>
        ) : null}

        {isSandboxAdded ? (
          <span className="inline-flex items-center rounded-full border border-cyan-600 bg-cyan-600 px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-white shadow-sm">
            CUSTOM
          </span>
        ) : null}

        {isSandboxMode && onDeleteSandboxNode ? (
          <button
            type="button"
            title="Remove node from sandbox"
            aria-label={`Delete ${spec.label}`}
            onClick={handleDeleteClick}
            className="nodrag nopan inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-full border border-rose-300 bg-white text-rose-600 opacity-0 shadow-sm transition-all hover:border-rose-500 hover:bg-rose-50 group-hover:opacity-100 focus:opacity-100"
          >
            <Trash2 className="h-2.5 w-2.5" />
          </button>
        ) : null}
      </div>
    </div>
  );
}

export const SystemNode = memo(SystemNodeComponent);
SystemNode.displayName = 'SystemNode';

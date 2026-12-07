'use client';

import { useEffect, useMemo } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BrainCircuit,
  Cpu,
  Database,
  Flame,
  Layers,
  Monitor,
  Network,
  Play,
  Shield,
  ShieldCheck,
  Sparkles,
  X,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import type {
  DiagramEdgeSpec,
  DiagramNodeSpec,
  InteractiveLesson,
  MaturityTierKey,
  NodeCategory,
} from '@/types/curriculum';
import {
  resolveTierFailure,
  type ResolvedTopology,
} from '@/lib/topology';
import { TRACKS } from '@/lib/tracks';

export interface NodeDetailPopupProps {
  node: DiagramNodeSpec;
  lesson: InteractiveLesson;
  tier: MaturityTierKey;
  topology: ResolvedTopology;
  isActive: boolean;
  isBroken: boolean;
  isFailover: boolean;
  isFailureActive: boolean;
  onSelectNode: (nodeId: string) => void;
  onJumpToStep: (stepIndex: number) => void;
  onToggleFailure: () => void;
  onClose: () => void;
}

const CATEGORY_META: Record<
  NodeCategory,
  { icon: LucideIcon; title: string; plainRole: string }
> = {
  client: {
    icon: Monitor,
    title: 'Client / Entry Surface',
    plainRole:
      'Where real users, browsers, mobile apps, or external callers start requests and wait for responses.',
  },
  network: {
    icon: Network,
    title: 'Network & Traffic Routing',
    plainRole:
      'Steers, load-balances, rate-limits, or terminates incoming traffic before it reaches your core services.',
  },
  compute: {
    icon: Cpu,
    title: 'Application / Compute Service',
    plainRole:
      'Runs business logic, orchestrates downstream calls, and transforms payloads between callers and storage.',
  },
  database: {
    icon: Database,
    title: 'Persistent Database / Storage',
    plainRole:
      'Holds durable state on disk—often the hardest part to scale and the most critical part to protect under load.',
  },
  queue: {
    icon: Layers,
    title: 'Message Queue / Event Stream',
    plainRole:
      'Buffers work asynchronously so traffic spikes or slow consumers do not knock over upstream services.',
  },
  cache: {
    icon: Zap,
    title: 'Fast In-Memory Cache',
    plainRole:
      'Serves hot reads in sub-millisecond memory to keep repetitive traffic off slower databases.',
  },
  security: {
    icon: Shield,
    title: 'Security & Trust Boundary',
    plainRole:
      'Verifies identity, enforces least-privilege permissions, encrypts secrets, or blocks abusive traffic.',
  },
  ai: {
    icon: BrainCircuit,
    title: 'AI Model / Agent Component',
    plainRole:
      'Handles embeddings, semantic retrieval, model inference, guardrails, or multi-step tool execution.',
  },
  observability: {
    icon: Activity,
    title: 'Observability & Telemetry',
    plainRole:
      'Collects logs, metrics, traces, or burn-rate alerts so engineers spot silent failures before users complain.',
  },
};

export function NodeDetailPopup({
  node,
  lesson,
  tier,
  topology,
  isActive,
  isBroken,
  isFailover,
  isFailureActive,
  onSelectNode,
  onJumpToStep,
  onToggleFailure,
  onClose,
}: NodeDetailPopupProps) {
  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const categoryMeta = CATEGORY_META[node.category];
  const Icon = categoryMeta.icon;
  const primaryTrack = TRACKS[node.tracks[0] ?? lesson.track];

  const nodeById = useMemo(
    () => new Map(topology.nodes.map((n) => [n.id, n])),
    [topology.nodes],
  );

  const incomingLinks = useMemo(() => {
    return topology.edges
      .filter((e: DiagramEdgeSpec) => e.target === node.id)
      .map((edge) => ({
        edge,
        peer: nodeById.get(edge.source),
      }))
      .filter(
        (item): item is { edge: DiagramEdgeSpec; peer: DiagramNodeSpec } =>
          item.peer !== undefined,
      );
  }, [topology.edges, node.id, nodeById]);

  const outgoingLinks = useMemo(() => {
    return topology.edges
      .filter((e: DiagramEdgeSpec) => e.source === node.id)
      .map((edge) => ({
        edge,
        peer: nodeById.get(edge.target),
      }))
      .filter(
        (item): item is { edge: DiagramEdgeSpec; peer: DiagramNodeSpec } =>
          item.peer !== undefined,
      );
  }, [topology.edges, node.id, nodeById]);

  const participatingSteps = useMemo(() => {
    return lesson.simulation.normalFlow
      .map((step, index) => ({ step, index }))
      .filter(({ step }) => step.activeNodeIds.includes(node.id));
  }, [lesson.simulation.normalFlow, node.id]);

  const tierFailure = useMemo(
    () => resolveTierFailure(lesson, tier, topology),
    [lesson, tier, topology],
  );

  const isTargetOfFailure = tierFailure.brokenNodeIds.includes(node.id);
  const isResilientBackup = tierFailure.healthyFailoverNodeIds.includes(node.id);
  const specEntries = node.specs ? Object.entries(node.specs) : [];

  return (
    <div
      data-testid="node-detail-popup"
      role="dialog"
      aria-label={`${node.label} component details`}
      className="pointer-events-auto absolute bottom-4 right-4 z-30 flex max-h-[calc(100%-5.5rem)] w-[min(360px,calc(100%-2rem))] flex-col overflow-hidden rounded-2xl border border-[#DFD2C0] bg-[#FFFDF9]/98 shadow-[0_18px_46px_rgba(87,67,44,0.22)] backdrop-blur-xl"
    >
      {/* Top Track Color Rail */}
      <div
        style={{
          background: isBroken
            ? '#E11D48'
            : isFailover
              ? '#059669'
              : primaryTrack.accentHex,
        }}
        className="h-1.5 w-full shrink-0"
      />

      {/* Header */}
      <div className="flex items-start justify-between gap-2.5 border-b border-[#EFE7DC] bg-[#FFFBF5] px-4 py-3">
        <div className="flex min-w-0 items-start gap-2.5">
          <span
            style={{
              backgroundColor: isBroken
                ? '#FFE4E6'
                : `${primaryTrack.accentHex}18`,
              color: isBroken ? '#BE123C' : primaryTrack.accentHex,
              borderColor: isBroken
                ? '#FDA4AF'
                : `${primaryTrack.accentHex}44`,
            }}
            className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border"
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
          </span>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-mono text-[9.5px] font-bold uppercase tracking-wider text-[#7A6D5E]">
                {categoryMeta.title}
              </span>
              {isBroken ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-rose-600 px-1.5 py-0.5 font-mono text-[9px] font-bold text-white">
                  <AlertTriangle className="h-2.5 w-2.5" />
                  FAULT
                </span>
              ) : isFailover ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-1.5 py-0.5 font-mono text-[9px] font-bold text-white">
                  <ShieldCheck className="h-2.5 w-2.5" />
                  FAILOVER OK
                </span>
              ) : isActive ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-1.5 py-0.5 font-mono text-[9px] font-bold text-amber-900">
                  <Sparkles className="h-2.5 w-2.5 text-amber-600" />
                  ACTIVE NOW
                </span>
              ) : null}
            </div>

            <h3 className="mt-0.5 truncate text-sm font-extrabold text-[#1E1915]">
              {node.label}
            </h3>
            {node.sublabel ? (
              <p className="truncate text-[11.5px] font-medium text-[#6B5F52]">
                {node.sublabel}
              </p>
            ) : null}
          </div>
        </div>

        <button
          type="button"
          data-testid="node-popup-close-btn"
          onClick={onClose}
          aria-label="Close component popup"
          className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#8D7E6E] transition-colors hover:bg-[#EFE7DC] hover:text-[#1E1915]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="min-h-0 flex-1 space-y-3.5 overflow-y-auto px-4 py-3.5 text-xs">
        {/* Domain Track Tags */}
        <div className="flex flex-wrap items-center gap-1.5">
          {node.tracks.map((tid) => {
            const meta = TRACKS[tid];
            return (
              <span
                key={tid}
                className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[9.5px] font-bold ${meta.bgTintClass} ${meta.borderClass} ${meta.textClass}`}
              >
                <span
                  style={{ backgroundColor: meta.accentHex }}
                  className="h-1.5 w-1.5 rounded-full"
                />
                {meta.shortName}
              </span>
            );
          })}
        </div>

        {/* Plain-English Role */}
        <div className="rounded-xl border border-[#EDE5D9] bg-[#FAF6F0] p-3">
          <p className="font-mono text-[9.5px] font-bold uppercase tracking-wider text-[#8A7B6B]">
            What this piece does
          </p>
          <p className="mt-1 leading-relaxed text-[#3C332B]">
            {categoryMeta.plainRole}
          </p>
        </div>

        {/* Technical Specs */}
        {specEntries.length > 0 ? (
          <div>
            <p className="mb-1.5 font-mono text-[9.5px] font-bold uppercase tracking-wider text-[#8A7B6B]">
              Configuration &amp; Specs
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {specEntries.map(([key, value]) => (
                <div
                  key={key}
                  className="rounded-lg border border-[#EAE0D3] bg-[#FFFFFF] px-2.5 py-1.5"
                >
                  <span className="block font-mono text-[9px] uppercase text-[#8E8070]">
                    {key}
                  </span>
                  <span className="font-mono text-[11px] font-bold text-[#1E1915]">
                    {value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {/* Connected Neighbors (Clickable to hop across the diagram!) */}
        {incomingLinks.length > 0 || outgoingLinks.length > 0 ? (
          <div className="space-y-2">
            <p className="font-mono text-[9.5px] font-bold uppercase tracking-wider text-[#8A7B6B]">
              Connections (click to inspect)
            </p>

            {incomingLinks.length > 0 ? (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-[#7A6D5E]">
                  <ArrowLeft className="h-3 w-3" />
                  From:
                </span>
                {incomingLinks.map(({ edge, peer }) => (
                  <button
                    key={edge.id}
                    type="button"
                    data-testid={`node-popup-neighbor-${peer.id}`}
                    onClick={() => onSelectNode(peer.id)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#E2D6C5] bg-[#FFFFFF] px-2 py-1 text-[11px] font-semibold text-[#3C332B] transition-colors hover:border-amber-300 hover:bg-amber-50"
                  >
                    <span>{peer.label}</span>
                    {edge.protocol ? (
                      <span className="font-mono text-[9px] text-amber-700">
                        ({edge.protocol})
                      </span>
                    ) : null}
                  </button>
                ))}
              </div>
            ) : null}

            {outgoingLinks.length > 0 ? (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-[#7A6D5E]">
                  <ArrowRight className="h-3 w-3" />
                  Sends to:
                </span>
                {outgoingLinks.map(({ edge, peer }) => (
                  <button
                    key={edge.id}
                    type="button"
                    data-testid={`node-popup-neighbor-${peer.id}`}
                    onClick={() => onSelectNode(peer.id)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#E2D6C5] bg-[#FFFFFF] px-2 py-1 text-[11px] font-semibold text-[#3C332B] transition-colors hover:border-amber-300 hover:bg-amber-50"
                  >
                    <span>{peer.label}</span>
                    {edge.protocol ? (
                      <span className="font-mono text-[9px] text-amber-700">
                        ({edge.protocol})
                      </span>
                    ) : null}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}

        {/* Participating Simulation Steps */}
        {participatingSteps.length > 0 ? (
          <div>
            <p className="mb-1.5 font-mono text-[9.5px] font-bold uppercase tracking-wider text-[#8A7B6B]">
              Active in Simulation Steps
            </p>
            <div className="space-y-1.5">
              {participatingSteps.map(({ step, index }) => (
                <button
                  key={step.stepNumber}
                  type="button"
                  data-testid={`node-popup-step-${step.stepNumber}`}
                  onClick={() => onJumpToStep(index)}
                  className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-[#EAE0D3] bg-[#FFFFFF] px-2.5 py-2 text-left transition-colors hover:border-amber-300 hover:bg-amber-50/70"
                >
                  <div className="min-w-0">
                    <span className="font-mono text-[10px] font-bold text-amber-800">
                      Step {step.stepNumber}: {step.title}
                    </span>
                    <p className="truncate font-mono text-[10px] text-[#7A6D5E]">
                      {step.packetLabel}
                    </p>
                  </div>
                  <Play className="h-3.5 w-3.5 shrink-0 fill-amber-600 text-amber-600" />
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {/* Failure / Resilience Role */}
        <div
          className={`rounded-xl border p-3 ${
            isTargetOfFailure
              ? 'border-rose-200 bg-rose-50/70'
              : isResilientBackup
                ? 'border-emerald-200 bg-emerald-50/70'
                : 'border-[#EDE5D9] bg-[#FAF6F0]'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span
              className={`font-mono text-[9.5px] font-bold uppercase tracking-wider ${
                isTargetOfFailure
                  ? 'text-rose-800'
                  : isResilientBackup
                    ? 'text-emerald-800'
                    : 'text-[#7A6D5E]'
              }`}
            >
              {isTargetOfFailure
                ? `Fault Point (${tier.toUpperCase()} tier)`
                : isResilientBackup
                  ? `Backup / Failover (${tier.toUpperCase()} tier)`
                  : `Resilience Note (${tier.toUpperCase()} tier)`}
            </span>
          </div>

          <p className="mt-1 leading-relaxed text-[#3D342B]">
            {isTargetOfFailure
              ? tierFailure.whatHappens
              : isResilientBackup
                ? `Stays healthy and keeps serving traffic when the primary component fails in this ${tier.toUpperCase()} architecture.`
                : `Not the direct failure trigger here, but stays connected to "${lesson.simulation.failureScenario.triggerLabel}" behavior.`}
          </p>

          <button
            type="button"
            data-testid="node-popup-failure-btn"
            onClick={onToggleFailure}
            className={`mt-2.5 inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition-colors ${
              isFailureActive
                ? 'border border-emerald-300 bg-white text-emerald-800 hover:bg-emerald-50'
                : 'bg-rose-600 text-white hover:bg-rose-700'
            }`}
          >
            <Flame className="h-3.5 w-3.5" />
            <span>
              {isFailureActive
                ? 'Clear Active Failure'
                : `Test "${lesson.simulation.failureScenario.triggerLabel}"`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

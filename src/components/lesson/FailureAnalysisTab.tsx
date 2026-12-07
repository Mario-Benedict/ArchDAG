'use client';

import { useMemo } from 'react';
import {
  Activity,
  AlertTriangle,
  Flame,
  GitCommitHorizontal,
  RotateCcw,
  ServerCrash,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import type { InteractiveLesson } from '@/types/curriculum';
import { useSystemForgeStore } from '@/store';

export interface FailureAnalysisTabProps {
  lesson: InteractiveLesson;
}

export function FailureAnalysisTab({ lesson }: FailureAnalysisTabProps) {
  const isFailureActive = useSystemForgeStore((s) => s.isFailureActive);
  const toggleFailure = useSystemForgeStore((s) => s.toggleFailure);
  const activeMaturityTier = useSystemForgeStore((s) => s.activeMaturityTier);

  const { failureScenario } = lesson.simulation;

  // Resolve human-readable labels for broken nodes & affected edges
  const { nodeLabelsById, edgeLabelsById } = useMemo(() => {
    const nodeMap = new Map<string, string>();
    const edgeMap = new Map<string, string>();

    for (const node of lesson.baseDiagram.nodes) {
      nodeMap.set(node.id, node.label);
    }
    for (const edge of lesson.baseDiagram.edges) {
      edgeMap.set(edge.id, edge.label ?? edge.protocol ?? edge.id);
    }

    const tierSpec = lesson.maturityTiers[activeMaturityTier];
    if (tierSpec.overrideNodes) {
      for (const node of tierSpec.overrideNodes) {
        nodeMap.set(node.id, node.label);
      }
    }
    if (tierSpec.overrideEdges) {
      for (const edge of tierSpec.overrideEdges) {
        edgeMap.set(edge.id, edge.label ?? edge.protocol ?? edge.id);
      }
    }

    return { nodeLabelsById: nodeMap, edgeLabelsById: edgeMap };
  }, [lesson, activeMaturityTier]);

  return (
    <div className="space-y-4">
      {/* Chaos Injection Control Panel */}
      <div
        className={`rounded-xl border p-4 transition-all duration-200 ${
          isFailureActive
            ? 'border-rose-500/60 bg-rose-950/25 shadow-[0_0_24px_rgba(244,63,94,0.16)]'
            : 'border-slate-800/90 bg-[#0B111E]/90'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className={`h-2 w-2 rounded-full ${
                isFailureActive
                  ? 'animate-pulse bg-rose-500 shadow-[0_0_8px_#F43F5E]'
                  : 'bg-emerald-400/80'
              }`}
            />
            <span
              className={`font-mono text-[10px] font-semibold uppercase tracking-widest ${
                isFailureActive ? 'text-rose-300' : 'text-slate-400'
              }`}
            >
              {isFailureActive
                ? 'Active Fault Injection // Degraded'
                : 'Chaos Lab // System Nominal'}
            </span>
          </div>
          <span className="rounded border border-slate-700/70 bg-slate-900/90 px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
            {failureScenario.id}
          </span>
        </div>

        <h3 className="mt-2.5 text-sm font-semibold text-slate-100">
          {failureScenario.triggerLabel}
        </h3>

        <p className="mt-1 text-xs leading-relaxed text-slate-400">
          {isFailureActive
            ? 'Fault state is live on the canvas. Inspect red pulsing nodes and severed data paths to trace the blast radius.'
            : 'Inject this production fault directly into the interactive topology canvas to visualize cascading failure propagation.'}
        </p>

        <button
          type="button"
          data-testid="failure-panel-trigger-btn"
          onClick={toggleFailure}
          className={`mt-3.5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border px-3.5 py-2.5 font-mono text-xs font-semibold tracking-wide transition-all duration-150 ${
            isFailureActive
              ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200 hover:border-emerald-400 hover:bg-emerald-500/25'
              : 'border-rose-500/55 bg-rose-500/15 text-rose-200 hover:border-rose-400 hover:bg-rose-500/25'
          }`}
        >
          {isFailureActive ? (
            <>
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Recover &amp; Clear Fault</span>
            </>
          ) : (
            <>
              <Flame className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Trigger Failure Scenario</span>
            </>
          )}
        </button>
      </div>

      {/* Broken Nodes & Affected Edges Pill Matrix */}
      <div className="rounded-lg border border-slate-800/85 bg-slate-900/65 p-3.5 space-y-3">
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <span className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-rose-300">
              <ServerCrash className="h-3.5 w-3.5" aria-hidden="true" />
              Broken Nodes
            </span>
            <span className="font-mono text-[10px] text-slate-500">
              {failureScenario.brokenNodeIds.length} impacted
            </span>
          </div>
          {failureScenario.brokenNodeIds.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {failureScenario.brokenNodeIds.map((nodeId) => {
                const label = nodeLabelsById.get(nodeId);
                return (
                  <span
                    key={nodeId}
                    className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 font-mono text-[11px] ${
                      isFailureActive
                        ? 'border-rose-500/55 bg-rose-500/18 text-rose-200'
                        : 'border-rose-500/25 bg-rose-950/30 text-rose-300/90'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full bg-rose-400 ${
                        isFailureActive ? 'animate-ping' : ''
                      }`}
                    />
                    <span className="font-sans font-medium">
                      {label ?? nodeId}
                    </span>
                    {label && label !== nodeId ? (
                      <span className="text-[10px] text-rose-300/65">
                        #{nodeId}
                      </span>
                    ) : null}
                  </span>
                );
              })}
            </div>
          ) : (
            <p className="font-mono text-[11px] text-slate-500">
              No nodes directly terminated.
            </p>
          )}
        </div>

        <div className="border-t border-slate-800/75 pt-2.5">
          <div className="mb-1.5 flex items-center justify-between">
            <span className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-300">
              <GitCommitHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              Affected Edges
            </span>
            <span className="font-mono text-[10px] text-slate-500">
              {failureScenario.affectedEdgeIds.length} degraded
            </span>
          </div>
          {failureScenario.affectedEdgeIds.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {failureScenario.affectedEdgeIds.map((edgeId) => {
                const edgeLabel = edgeLabelsById.get(edgeId);
                return (
                  <span
                    key={edgeId}
                    className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 font-mono text-[11px] ${
                      isFailureActive
                        ? 'border-amber-500/50 bg-amber-500/15 text-amber-200'
                        : 'border-slate-700/80 bg-slate-800/70 text-slate-300'
                    }`}
                  >
                    <span>{edgeId}</span>
                    {edgeLabel && edgeLabel !== edgeId ? (
                      <span className="text-[10px] text-slate-400">
                        ({edgeLabel})
                      </span>
                    ) : null}
                  </span>
                );
              })}
            </div>
          ) : (
            <p className="font-mono text-[11px] text-slate-500">
              No edges explicitly marked degraded.
            </p>
          )}
        </div>
      </div>

      {/* 3 Structured Incident Response Cards */}
      <div className="space-y-3">
        {/* Card 1: Root Cause */}
        <section className="rounded-lg border border-slate-800/85 border-l-2 border-l-amber-500 bg-slate-900/75 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <AlertTriangle
                className="h-4 w-4 text-amber-400"
                aria-hidden="true"
              />
              <h4 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-amber-300">
                Root Cause
              </h4>
            </div>
            <span className="font-mono text-[10px] text-slate-500">
              INC-01
            </span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-200/95">
            {failureScenario.rootCause}
          </p>
        </section>

        {/* Card 2: Cascading Blast Radius */}
        <section className="rounded-lg border border-slate-800/85 border-l-2 border-l-rose-500 bg-slate-900/75 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Activity
                className="h-4 w-4 text-rose-400"
                aria-hidden="true"
              />
              <h4 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-rose-300">
                Cascading Blast Radius
              </h4>
            </div>
            <span className="font-mono text-[10px] text-slate-500">
              INC-02
            </span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-200/95">
            {failureScenario.cascadingImpact}
          </p>
        </section>

        {/* Card 3: Production Mitigation & Architectural Fix */}
        <section className="rounded-lg border border-slate-800/85 border-l-2 border-l-emerald-500 bg-slate-900/75 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Wrench
                className="h-4 w-4 text-emerald-400"
                aria-hidden="true"
              />
              <h4 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                Production Mitigation &amp; Architectural Fix
              </h4>
            </div>
            <ShieldCheck
              className="h-3.5 w-3.5 text-emerald-400/80"
              aria-hidden="true"
            />
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-200/95">
            {failureScenario.mitigationHint}
          </p>
        </section>
      </div>
    </div>
  );
}

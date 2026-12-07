'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Background,
  BackgroundVariant,
  Controls,
  MarkerType,
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  useViewportStore,
  type Connection,
  type EdgeChangeset,
  type EdgeTypes,
  type NodeChangeset,
  type NodeMouseHandler,
  type NodeTypes,
  type OnNodeDrag,
} from '@xyflow/react';
import {
  ArrowLeft,
  CheckCircle2,
  GitMerge,
  Layers,
  Move,
  RotateCcw,
} from 'lucide-react';
import type {
  DiagramEdgeSpec,
  MaturityTierKey,
  TrackId,
} from '@/types/curriculum';
import {
  MACRO_EDGES,
  PILLARS,
  TRACKS,
  getPillarById,
} from '@/lib/tracks';
import {
  computeTierSimulationState,
  resolveLessonTopology,
} from '@/lib/topology';
import { extractSandboxFromHash } from '@/lib/sandboxSerializer';
import {
  getLessonById,
  getLessonsByPillar,
} from '@/data';
import { useSystemForgeStore } from '@/store';
import {
  MacroPillarNode,
  type MacroPillarFlowNode,
} from '@/components/canvas/MacroPillarNode';
import {
  SubTreeLessonNode,
  type SubTreeLessonFlowNode,
} from '@/components/canvas/SubTreeLessonNode';
import {
  SystemNode,
  type SystemFlowNode,
} from '@/components/canvas/SystemNode';
import { NodeDetailPopup } from '@/components/canvas/NodeDetailPopup';
import {
  PacketEdge,
  type PacketFlowEdge,
} from '@/components/canvas/PacketEdge';
import { TrackFilterBar } from '@/components/ui/TrackFilterBar';
import { DomainLensSwitcher } from '@/components/ui/DomainLensSwitcher';
import { SandboxCreatorPanel } from '@/components/ui/SandboxCreatorPanel';

type CanvasNode = MacroPillarFlowNode | SubTreeLessonFlowNode | SystemFlowNode;
type CanvasEdge = PacketFlowEdge;

// Module-scope node & edge registries to prevent React Flow remount warnings
const nodeTypes: NodeTypes = {
  macroPillar: MacroPillarNode,
  subTreeLesson: SubTreeLessonNode,
  systemNode: SystemNode,
};

const edgeTypes: EdgeTypes = {
  packet: PacketEdge,
};

const TIER_BADGE_CONFIG: Record<
  MaturityTierKey,
  { label: string; dotColor: string; className: string }
> = {
  bad: {
    label: 'Bad',
    dotColor: '#E11D48',
    className: 'border-rose-200 bg-rose-50 text-rose-700',
  },
  basic: {
    label: 'Basic',
    dotColor: '#D97706',
    className: 'border-amber-200 bg-amber-50 text-amber-800',
  },
  good: {
    label: 'Good',
    dotColor: '#2563EB',
    className: 'border-blue-200 bg-blue-50 text-blue-700',
  },
  optimal: {
    label: 'Optimal',
    dotColor: '#059669',
    className: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  },
};

function mergePersistedNodeMeta(
  nextNode: CanvasNode,
  existing: CanvasNode | undefined,
): CanvasNode {
  if (!existing) {
    return nextNode;
  }
  const extra = {
    ...(existing.selected !== undefined ? { selected: existing.selected } : {}),
    ...(existing.measured !== undefined ? { measured: existing.measured } : {}),
  };
  if (nextNode.type === 'macroPillar') {
    return { ...nextNode, ...extra };
  }
  if (nextNode.type === 'subTreeLesson') {
    return { ...nextNode, ...extra };
  }
  return { ...nextNode, ...extra };
}

function getMiniMapNodeColor(node: CanvasNode): string {
  if (node.type === 'macroPillar') {
    return TRACKS[node.data.pillar.track].accentHex;
  }
  if (node.type === 'subTreeLesson') {
    return TRACKS[node.data.lesson.track].accentHex;
  }
  if (node.type === 'systemNode') {
    if (node.data.isBroken) {
      return '#F43F5E';
    }
    const primaryTrack = node.data.spec.tracks[0] ?? 'swe';
    return TRACKS[primaryTrack].accentHex;
  }
  return '#3B82F6';
}

function ZoomReadoutBadge({
  isLessonView,
  embedded,
}: {
  isLessonView: boolean;
  embedded: boolean;
}) {
  const zoom = useViewportStore((state) => state.transform[2]);
  const zoomPct = Math.round(zoom * 100);

  return (
    <div
      className={`pointer-events-none absolute left-14 z-10 hidden rounded-lg border border-[#E2D7C7] bg-[#FFFDF9]/95 px-2 py-1 font-mono text-[10px] font-semibold text-[#7A6D5E] shadow-sm backdrop-blur-md sm:block ${
        isLessonView && !embedded ? 'bottom-[128px]' : 'bottom-4'
      }`}
    >
      {zoomPct}%
    </div>
  );
}

function SystemCanvasInner({ embedded = false }: { embedded?: boolean }) {
  const { fitView } = useReactFlow<CanvasNode, CanvasEdge>();

  // Graph navigation state
  const zoomLevel = useSystemForgeStore((s) => s.zoomLevel);
  const selectedTrackFilters = useSystemForgeStore(
    (s) => s.selectedTrackFilters,
  );
  const showMergesOnly = useSystemForgeStore((s) => s.showMergesOnly);
  const activePillarId = useSystemForgeStore((s) => s.activePillarId);
  const activeLessonId = useSystemForgeStore((s) => s.activeLessonId);
  const activeMaturityTier = useSystemForgeStore((s) => s.activeMaturityTier);
  const domainLens = useSystemForgeStore((s) => s.domainLens);

  // Graph actions
  const goToMacro = useSystemForgeStore((s) => s.goToMacro);
  const openPillar = useSystemForgeStore((s) => s.openPillar);
  const openLesson = useSystemForgeStore((s) => s.openLesson);

  // Simulation state & actions
  const currentStepIndex = useSystemForgeStore((s) => s.currentStepIndex);
  const isFailureActive = useSystemForgeStore((s) => s.isFailureActive);
  const pauseSimulation = useSystemForgeStore((s) => s.pauseSimulation);
  const goToStep = useSystemForgeStore((s) => s.goToStep);
  const clearFailure = useSystemForgeStore((s) => s.clearFailure);
  const toggleFailure = useSystemForgeStore((s) => s.toggleFailure);

  // Sandbox state & actions
  const isSandboxMode = useSystemForgeStore((s) => s.isSandboxMode);
  const overlaysByLesson = useSystemForgeStore((s) => s.overlaysByLesson);
  const setSandboxMode = useSystemForgeStore((s) => s.setSandboxMode);
  const addSandboxEdge = useSystemForgeStore((s) => s.addSandboxEdge);
  const moveSandboxNode = useSystemForgeStore((s) => s.moveSandboxNode);
  const removeSandboxNode = useSystemForgeStore((s) => s.removeSandboxNode);
  const importSandboxOverlay = useSystemForgeStore(
    (s) => s.importSandboxOverlay,
  );

  // Progress state
  const completedLessonIds = useSystemForgeStore((s) => s.completedLessonIds);
  const visitedLessonIds = useSystemForgeStore((s) => s.visitedLessonIds);

  const completedSet = useMemo(
    () => new Set(completedLessonIds),
    [completedLessonIds],
  );
  const visitedSet = useMemo(
    () => new Set(visitedLessonIds),
    [visitedLessonIds],
  );

  // Hydrate shared sandbox topology from URL hash on initial mount
  const hasHydratedHashRef = useRef(false);
  useEffect(() => {
    if (hasHydratedHashRef.current || typeof window === 'undefined') {
      return;
    }
    hasHydratedHashRef.current = true;

    const hash = window.location.hash;
    if (!hash) {
      return;
    }

    const overlay = extractSandboxFromHash(hash);
    if (!overlay) {
      return;
    }

    const targetLesson = getLessonById(overlay.lessonId);
    if (!targetLesson) {
      return;
    }

    openLesson(targetLesson.id, targetLesson.pillarId);
    importSandboxOverlay(overlay);
    setSandboxMode(true);
  }, [importSandboxOverlay, openLesson, setSandboxMode]);

  // Always-draggable local node positions (per lesson + tier) so users can rearrange freely
  const [localDraggedPositions, setLocalDraggedPositions] = useState<
    Record<string, { x: number; y: number }>
  >({});
  // Clicked component popup state in Level 3 diagrams
  const [inspectedNodeId, setInspectedNodeId] = useState<string | null>(null);

  useEffect(() => {
    setLocalDraggedPositions({});
    setInspectedNodeId(null);
  }, [activeLessonId, activeMaturityTier, zoomLevel]);

  const activePillar = useMemo(
    () => (activePillarId ? getPillarById(activePillarId) : undefined),
    [activePillarId],
  );

  const activeLesson = useMemo(
    () => (activeLessonId ? getLessonById(activeLessonId) : undefined),
    [activeLessonId],
  );

  const activePillarLessons = useMemo(() => {
    if (!activePillarId) {
      return [];
    }
    return [...getLessonsByPillar(activePillarId)].sort(
      (a, b) => a.order - b.order,
    );
  }, [activePillarId]);

  const activePillarMasteredCount = useMemo(
    () =>
      activePillarLessons.filter((lesson) => completedSet.has(lesson.id))
        .length,
    [activePillarLessons, completedSet],
  );

  const currentOverlay = activeLesson
    ? overlaysByLesson[activeLesson.id]
    : undefined;

  const resolvedLessonTopology = useMemo(() => {
    if (zoomLevel !== 'lesson' || !activeLesson) {
      return null;
    }
    return resolveLessonTopology(
      activeLesson,
      activeMaturityTier,
      currentOverlay,
    );
  }, [zoomLevel, activeLesson, activeMaturityTier, currentOverlay]);

  const presentLessonTracks = useMemo<TrackId[]>(() => {
    if (!resolvedLessonTopology) {
      return [];
    }
    const set = new Set<TrackId>();
    for (const node of resolvedLessonTopology.nodes) {
      for (const tid of node.tracks) {
        set.add(tid);
      }
    }
    return Array.from(set);
  }, [resolvedLessonTopology]);

  const handleDeleteSandboxNode = useCallback(
    (nodeId: string) => {
      if (!activeLessonId) {
        return;
      }
      removeSandboxNode(activeLessonId, nodeId);
    },
    [activeLessonId, removeSandboxNode],
  );

  // Derive React Flow nodes and edges for current zoom level
  const { derivedNodes, derivedEdges } = useMemo<{
    derivedNodes: CanvasNode[];
    derivedEdges: CanvasEdge[];
  }>(() => {
    // LEVEL 1: MACRO SKILL GRAPH
    if (zoomLevel === 'macro') {
      const visiblePillars = PILLARS.filter((pillar) => {
        if (showMergesOnly && !pillar.isMergeNode) {
          return false;
        }
        if (selectedTrackFilters.length === 0) {
          return true;
        }
        const matchesPrimary = selectedTrackFilters.includes(pillar.track);
        const matchesSecondary =
          pillar.secondaryTracks?.some((tid) =>
            selectedTrackFilters.includes(tid),
          ) ?? false;
        return matchesPrimary || matchesSecondary;
      });

      const visiblePillarIdSet = new Set(visiblePillars.map((p) => p.id));

      const macroNodes: MacroPillarFlowNode[] = visiblePillars.map((pillar) => {
        const pillarLessons = getLessonsByPillar(pillar.id);
        const completedLessons = pillarLessons.filter((lesson) =>
          completedSet.has(lesson.id),
        ).length;

        return {
          id: pillar.id,
          type: 'macroPillar',
          position: { x: pillar.position.x, y: pillar.position.y },
          draggable: true,
          connectable: false,
          data: {
            pillar,
            totalLessons: pillarLessons.length,
            completedLessons,
            onOpenPillar: openPillar,
          },
        };
      });

      const macroEdges: PacketFlowEdge[] = MACRO_EDGES.filter(
        (edge) =>
          visiblePillarIdSet.has(edge.source) &&
          visiblePillarIdSet.has(edge.target),
      ).map((edge) => {
        const primaryTrack: TrackId = edge.tracks[0] ?? 'swe';
        const accentHex = TRACKS[primaryTrack].accentHex;
        return {
          id: edge.id,
          source: edge.source,
          target: edge.target,
          type: 'packet',
          markerEnd: {
            type: MarkerType.ArrowClosed,
            width: 14,
            height: 14,
            color: `${accentHex}AA`,
          },
          data: {
            ...(edge.label !== undefined ? { label: edge.label } : {}),
            tracks: edge.tracks,
            isActive: false,
            isBroken: false,
            isDimmed: false,
            accentHex,
          },
        };
      });

      return { derivedNodes: macroNodes, derivedEdges: macroEdges };
    }

    // LEVEL 2: PILLAR SUB-TREE
    if (zoomLevel === 'pillar') {
      const subTreeNodes: SubTreeLessonFlowNode[] = activePillarLessons.map(
        (lesson, idx) => ({
          id: lesson.id,
          type: 'subTreeLesson',
          position: {
            x: 60 + idx * 355,
            y: 140 + (idx % 2 === 1 ? 24 : 0),
          },
          draggable: true,
          connectable: false,
          data: {
            lesson,
            isCompleted: completedSet.has(lesson.id),
            isVisited: visitedSet.has(lesson.id),
            onOpenLesson: openLesson,
          },
        }),
      );

      const subTreeEdges: PacketFlowEdge[] = [];
      for (let i = 0; i < activePillarLessons.length - 1; i += 1) {
        const sourceLesson = activePillarLessons[i];
        const targetLesson = activePillarLessons[i + 1];
        if (!sourceLesson || !targetLesson) {
          continue;
        }
        const accentHex = TRACKS[sourceLesson.track].accentHex;
        const isUnlocked = completedSet.has(sourceLesson.id);

        subTreeEdges.push({
          id: `subtree-edge-${sourceLesson.id}-${targetLesson.id}`,
          source: sourceLesson.id,
          target: targetLesson.id,
          type: 'packet',
          markerEnd: {
            type: MarkerType.ArrowClosed,
            width: 15,
            height: 15,
            color: isUnlocked ? accentHex : '#B5A897',
          },
          data: {
            protocol: `STAGE ${String(targetLesson.order).padStart(2, '0')}`,
            tracks: [sourceLesson.track],
            isActive: isUnlocked,
            isBroken: false,
            isDimmed: false,
            accentHex,
          },
        });
      }

      return { derivedNodes: subTreeNodes, derivedEdges: subTreeEdges };
    }

    // LEVEL 3: INTERACTIVE LESSON SIMULATION WORKSPACE
    if (!activeLesson || !resolvedLessonTopology) {
      return { derivedNodes: [], derivedEdges: [] };
    }

    const addedDiffSet = new Set(resolvedLessonTopology.addedNodeIds);
    const modifiedDiffSet = new Set(resolvedLessonTopology.modifiedNodeIds);
    const sandboxAddedSet = new Set(
      currentOverlay?.addedNodes.map((n) => n.id) ?? [],
    );

    const simState = computeTierSimulationState(
      activeLesson,
      activeMaturityTier,
      resolvedLessonTopology,
      currentStepIndex,
      isFailureActive,
    );

    const activeNodeSet = new Set(simState.activeNodeIds);
    const activeEdgeSet = new Set(simState.activeEdgeIds);
    const brokenNodeSet = new Set(simState.brokenNodeIds);
    const affectedEdgeSet = new Set(simState.affectedEdgeIds);
    const failoverNodeSet = new Set(simState.failoverNodeIds);
    const failoverEdgeSet = new Set(simState.failoverEdgeIds);

    const lessonNodes: SystemFlowNode[] = resolvedLessonTopology.nodes.map(
      (spec) => {
        const isSandboxAdded = sandboxAddedSet.has(spec.id);
        const diffStatus: 'added' | 'modified' | 'base' = isSandboxAdded
          ? 'base'
          : addedDiffSet.has(spec.id)
            ? 'added'
            : modifiedDiffSet.has(spec.id)
              ? 'modified'
              : 'base';
        const isDimmed =
          domainLens !== 'all' && !spec.tracks.includes(domainLens);

        const localMoved = localDraggedPositions[spec.id];
        const hasCustomPos =
          isSandboxAdded ||
          currentOverlay?.movedPositions[spec.id] !== undefined;
        const resolvedPosition = localMoved
          ? { x: localMoved.x, y: localMoved.y }
          : hasCustomPos
            ? { x: spec.position.x, y: spec.position.y }
            : {
                x: Math.round(spec.position.x * 1.14),
                y: Math.round(spec.position.y * 1.1),
              };

        return {
          id: spec.id,
          type: 'systemNode',
          position: resolvedPosition,
          draggable: true,
          connectable: isSandboxMode,
          data: {
            spec,
            isActive: activeNodeSet.has(spec.id),
            isBroken: brokenNodeSet.has(spec.id),
            isFailover: failoverNodeSet.has(spec.id),
            isDimmed,
            diffStatus,
            isSandboxMode,
            isSandboxAdded,
            onDeleteSandboxNode: handleDeleteSandboxNode,
          },
        };
      },
    );

    const lessonEdges: PacketFlowEdge[] = resolvedLessonTopology.edges.map(
      (edge) => {
        const edgeTrack: TrackId = edge.tracks[0] ?? activeLesson.track;
        const isFailoverEdge = failoverEdgeSet.has(edge.id);
        const accentHex = isFailoverEdge
          ? '#059669'
          : TRACKS[edgeTrack].accentHex;
        const isActive = activeEdgeSet.has(edge.id) || isFailoverEdge;
        const isBroken = affectedEdgeSet.has(edge.id);
        const isDimmed =
          domainLens !== 'all' && !edge.tracks.includes(domainLens);
        const activePacketLabel = isFailoverEdge
          ? 'Failover route active'
          : isActive && simState.currentStep
            ? simState.currentStep.packetLabel
            : undefined;

        return {
          id: edge.id,
          source: edge.source,
          target: edge.target,
          type: 'packet',
          markerEnd: {
            type: MarkerType.ArrowClosed,
            width: 15,
            height: 15,
            color: isBroken ? '#E11D48' : isActive ? accentHex : '#A89B8C',
          },
          data: {
            ...(edge.label !== undefined ? { label: edge.label } : {}),
            ...(edge.protocol !== undefined ? { protocol: edge.protocol } : {}),
            ...(activePacketLabel !== undefined
              ? { packetLabel: activePacketLabel }
              : {}),
            tracks: edge.tracks,
            isActive,
            isBroken,
            isDimmed,
            accentHex,
          },
        };
      },
    );

    return { derivedNodes: lessonNodes, derivedEdges: lessonEdges };
  }, [
    zoomLevel,
    showMergesOnly,
    selectedTrackFilters,
    completedSet,
    visitedSet,
    openPillar,
    openLesson,
    activePillarLessons,
    activeLesson,
    activeMaturityTier,
    resolvedLessonTopology,
    currentOverlay,
    localDraggedPositions,
    currentStepIndex,
    isFailureActive,
    domainLens,
    isSandboxMode,
    handleDeleteSandboxNode,
  ]);

  // Local React Flow state synchronized with derived graph & v13 Changesets
  const [rfNodes, setRfNodes] = useState<CanvasNode[]>(derivedNodes);
  const [rfEdges, setRfEdges] = useState<CanvasEdge[]>(derivedEdges);

  useEffect(() => {
    setRfNodes((prev) => {
      const prevById = new Map(prev.map((node) => [node.id, node]));
      return derivedNodes.map((nextNode) =>
        mergePersistedNodeMeta(nextNode, prevById.get(nextNode.id)),
      );
    });
  }, [derivedNodes]);

  useEffect(() => {
    setRfEdges(derivedEdges);
  }, [derivedEdges]);

  const handleNodesChange = useCallback(
    (changes: NodeChangeset<CanvasNode>) => {
      setRfNodes((prev) => changes.applyTo(prev));

      if (zoomLevel === 'lesson' && isSandboxMode && activeLessonId) {
        const positionChanges = changes.getByType('position');
        for (const change of positionChanges) {
          if (change.position && change.dragging === false) {
            moveSandboxNode(activeLessonId, change.id, change.position);
          }
        }

        const removeChanges = changes.getByType('remove');
        for (const change of removeChanges) {
          removeSandboxNode(activeLessonId, change.id);
        }
      }
    },
    [
      zoomLevel,
      isSandboxMode,
      activeLessonId,
      moveSandboxNode,
      removeSandboxNode,
    ],
  );

  const handleEdgesChange = useCallback(
    (changes: EdgeChangeset<CanvasEdge>) => {
      setRfEdges((prev) => changes.applyTo(prev));
    },
    [],
  );

  const handleNodeDragStop: OnNodeDrag<CanvasNode> = useCallback(
    (_event, node) => {
      if (zoomLevel === 'lesson') {
        setLocalDraggedPositions((prev) => ({
          ...prev,
          [node.id]: { x: node.position.x, y: node.position.y },
        }));
      }
      if (zoomLevel === 'lesson' && isSandboxMode && activeLessonId) {
        moveSandboxNode(activeLessonId, node.id, node.position);
      }
    },
    [zoomLevel, isSandboxMode, activeLessonId, moveSandboxNode],
  );

  const handleNodeClick: NodeMouseHandler<CanvasNode> = useCallback(
    (_event, node) => {
      if (zoomLevel === 'lesson' && node.type === 'systemNode') {
        setInspectedNodeId((prev) => (prev === node.id ? null : node.id));
      }
    },
    [zoomLevel],
  );

  const handlePaneClick = useCallback(() => {
    if (inspectedNodeId !== null) {
      setInspectedNodeId(null);
    }
  }, [inspectedNodeId]);

  const handleJumpToStepFromPopup = useCallback(
    (stepIndex: number) => {
      pauseSimulation();
      if (isFailureActive) {
        clearFailure();
      }
      goToStep(stepIndex);
    },
    [pauseSimulation, isFailureActive, clearFailure, goToStep],
  );

  const handleConnect = useCallback(
    (connection: Connection) => {
      if (
        zoomLevel !== 'lesson' ||
        !isSandboxMode ||
        !activeLesson ||
        !connection.source ||
        !connection.target ||
        connection.source === connection.target
      ) {
        return;
      }

      const newEdge: DiagramEdgeSpec = {
        id: `sandbox-edge-${connection.source}-${connection.target}-${Date.now()}`,
        source: connection.source,
        target: connection.target,
        label: 'Custom Link',
        protocol: 'SANDBOX',
        tracks: [activeLesson.track],
        animated: true,
      };

      addSandboxEdge(activeLesson.id, newEdge);
    },
    [zoomLevel, isSandboxMode, activeLesson, addSandboxEdge],
  );

  // Smooth auto-fit viewport whenever navigation, tier, or macro filters change
  const filterKey = selectedTrackFilters.join(',');
  useEffect(() => {
    const timerId = window.setTimeout(() => {
      void fitView({ padding: 0.18, duration: 420 });
    }, 55);
    return () => {
      window.clearTimeout(timerId);
    };
  }, [
    fitView,
    zoomLevel,
    activePillarId,
    activeLessonId,
    activeMaturityTier,
    filterKey,
    showMergesOnly,
  ]);

  const tierBadge = TIER_BADGE_CONFIG[activeMaturityTier];
  const topologyAddedCount = resolvedLessonTopology?.addedNodeIds.length ?? 0;
  const topologyModifiedCount =
    resolvedLessonTopology?.modifiedNodeIds.length ?? 0;
  const topologyRemovedCount =
    resolvedLessonTopology?.removedNodeIds.length ?? 0;
  const hasTopologyDiff =
    topologyAddedCount > 0 ||
    topologyModifiedCount > 0 ||
    topologyRemovedCount > 0;

  const hasLocalDragMoves = Object.keys(localDraggedPositions).length > 0;

  const activeLessonSimState = useMemo(() => {
    if (zoomLevel !== 'lesson' || !activeLesson || !resolvedLessonTopology) {
      return null;
    }
    return computeTierSimulationState(
      activeLesson,
      activeMaturityTier,
      resolvedLessonTopology,
      currentStepIndex,
      isFailureActive,
    );
  }, [
    zoomLevel,
    activeLesson,
    activeMaturityTier,
    resolvedLessonTopology,
    currentStepIndex,
    isFailureActive,
  ]);

  const inspectedNode = useMemo(() => {
    if (!inspectedNodeId || !resolvedLessonTopology) {
      return undefined;
    }
    return resolvedLessonTopology.nodes.find((n) => n.id === inspectedNodeId);
  }, [inspectedNodeId, resolvedLessonTopology]);

  return (
    <div
      data-testid="system-canvas-container"
      className="relative h-full w-full overflow-hidden bg-[#FBF8F3]"
    >
      <ReactFlow<CanvasNode, CanvasEdge>
        nodes={rfNodes}
        edges={rfEdges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        onNodesChange={handleNodesChange}
        onEdgesChange={handleEdgesChange}
        onNodeClick={handleNodeClick}
        onPaneClick={handlePaneClick}
        onNodeDragStop={handleNodeDragStop}
        onConnect={handleConnect}
        nodesDraggable={true}
        nodesConnectable={zoomLevel === 'lesson' && isSandboxMode}
        deleteKeyCode={
          zoomLevel === 'lesson' && isSandboxMode
            ? ['Backspace', 'Delete']
            : null
        }
        fitView
        fitViewOptions={{ padding: 0.18 }}
        minZoom={0.22}
        maxZoom={1.85}
        proOptions={{ hideAttribution: true }}
        className="h-full w-full bg-[#FBF8F3]"
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={22}
          size={1.35}
          color="#D8CCBC"
        />

        <Controls
          showInteractive={false}
          position="bottom-left"
          className={zoomLevel === 'lesson' && !embedded ? '!mb-28' : ''}
        />

        <MiniMap<CanvasNode>
          position="bottom-right"
          nodeColor={getMiniMapNodeColor}
          nodeStrokeWidth={2}
          maskColor="rgba(244, 237, 227, 0.72)"
          pannable
          zoomable
          className={zoomLevel === 'lesson' && !embedded ? '!mb-28' : ''}
        />
      </ReactFlow>

      <ZoomReadoutBadge isLessonView={zoomLevel === 'lesson'} embedded={embedded} />

      {/* LEVEL 1 OVERLAY: Floating Track Filter Bar */}
      {zoomLevel === 'macro' ? (
        <div className="pointer-events-none absolute inset-x-0 top-4 z-20 flex justify-center px-4">
          <TrackFilterBar />
        </div>
      ) : null}

      {/* LEVEL 2 OVERLAY: Floating Pillar Header Banner */}
      {zoomLevel === 'pillar' && activePillar ? (
        <div className="pointer-events-none absolute inset-x-0 top-4 z-20 flex justify-center px-4">
          <div
            data-testid="pillar-header-banner"
            style={{
              borderColor: `${TRACKS[activePillar.track].accentHex}55`,
            }}
            className="pointer-events-auto flex w-full max-w-4xl flex-wrap items-center justify-between gap-3 rounded-2xl border bg-[#FFFDF9]/95 px-4 py-3 shadow-[0_10px_28px_rgba(102,82,56,0.12)] backdrop-blur-xl"
          >
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <button
                type="button"
                data-testid="pillar-back-to-macro-btn"
                onClick={goToMacro}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-[#E2D7C7] bg-[#FAF6F0] px-3 py-1.5 text-xs font-semibold text-[#3C332B] transition-colors hover:border-[#CBBBA5] hover:bg-[#F2E9DD] hover:text-[#1E1915]"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Back to Macro DAG</span>
              </button>

              <div className="h-7 w-px shrink-0 bg-[#E5DACB]" aria-hidden="true" />

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  {activePillar.isMergeNode ? (
                    <span
                      style={{
                        borderColor: `${TRACKS[activePillar.track].accentHex}55`,
                        backgroundColor: `${TRACKS[activePillar.track].accentHex}14`,
                      }}
                      className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[9.5px] font-bold uppercase tracking-wider text-[#1E1915]"
                    >
                      <GitMerge
                        style={{ color: TRACKS[activePillar.track].accentHex }}
                        className="h-3 w-3"
                        aria-hidden="true"
                      />
                      Cross-Track Merge
                    </span>
                  ) : (
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-wider ${TRACKS[activePillar.track].bgTintClass} ${TRACKS[activePillar.track].borderClass} ${TRACKS[activePillar.track].textClass}`}
                    >
                      <span
                        style={{
                          backgroundColor: TRACKS[activePillar.track].accentHex,
                        }}
                        className="h-1.5 w-1.5 rounded-full"
                      />
                      {TRACKS[activePillar.track].shortName}
                    </span>
                  )}

                  <h2 className="truncate text-sm font-bold text-[#1E1915]">
                    {activePillar.title}
                  </h2>
                </div>
                <p className="mt-0.5 truncate text-xs text-[#6B5F52]">
                  {activePillar.subtitle}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2 rounded-xl border border-[#E5DACB] bg-[#FAF6F0] px-3 py-1.5 font-mono text-xs">
              <CheckCircle2
                className={`h-3.5 w-3.5 ${
                  activePillarLessons.length > 0 &&
                  activePillarMasteredCount >= activePillarLessons.length
                    ? 'text-emerald-600'
                    : 'text-[#9A8B7A]'
                }`}
                aria-hidden="true"
              />
              <span className="font-bold text-[#1E1915]">
                {activePillarMasteredCount} / {activePillarLessons.length}
              </span>
              <span className="text-[#7A6D5E]">mastered</span>
            </div>
          </div>
        </div>
      ) : null}

      {/* LEVEL 3 OVERLAYS: Domain Lens Switcher (top-left) + Tier/Diff Badge & Sandbox Creator (top-right) */}
      {zoomLevel === 'lesson' && activeLesson ? (
        <>
          <div className="pointer-events-none absolute left-4 top-3.5 z-20 flex max-w-[60%] flex-wrap items-center gap-2">
            <DomainLensSwitcher
              lesson={activeLesson}
              presentTracks={presentLessonTracks}
            />
          </div>

          <div className="pointer-events-none absolute right-4 top-3.5 z-20 flex flex-col items-end gap-2.5">
            {/* Compact Active Maturity Tier & Topology Diff Badge */}
            <div
              data-testid="topology-tier-badge"
              className="pointer-events-auto flex flex-wrap items-center gap-2 rounded-xl border border-[#E2D7C7] bg-[#FFFDF9]/95 px-2.5 py-1.5 shadow-[0_6px_18px_rgba(102,82,56,0.1)] backdrop-blur-xl"
            >
              <span
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider ${tierBadge.className}`}
              >
                <span
                  style={{ backgroundColor: tierBadge.dotColor }}
                  className="h-1.5 w-1.5 rounded-full"
                />
                <span>Tier: {tierBadge.label}</span>
              </span>

              {hasTopologyDiff ? (
                <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold">
                  {topologyAddedCount > 0 ? (
                    <span className="rounded border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-emerald-700">
                      +{topologyAddedCount} new
                    </span>
                  ) : null}
                  {topologyModifiedCount > 0 ? (
                    <span className="rounded border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-amber-800">
                      ~{topologyModifiedCount} updated
                    </span>
                  ) : null}
                  {topologyRemovedCount > 0 ? (
                    <span className="rounded border border-rose-200 bg-rose-50 px-1.5 py-0.5 text-rose-700">
                      -{topologyRemovedCount} removed
                    </span>
                  ) : null}
                </div>
              ) : (
                <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[#7A6D5E]">
                  <Layers className="h-3 w-3 text-[#9A8B7A]" aria-hidden="true" />
                  <span>Base layout</span>
                </span>
              )}

              <span className="hidden h-3 w-px bg-[#E5DACB] sm:inline-block" />

              {hasLocalDragMoves ? (
                <button
                  type="button"
                  data-testid="canvas-reset-positions-btn"
                  onClick={() => {
                    setLocalDraggedPositions({});
                    void fitView({ padding: 0.18, duration: 300 });
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-900 transition-colors hover:bg-amber-100"
                >
                  <RotateCcw className="h-2.5 w-2.5" />
                  <span>Reset Layout</span>
                </button>
              ) : (
                <span className="hidden items-center gap-1 font-mono text-[10px] text-[#8A7B6B] sm:inline-flex">
                  <Move className="h-2.5 w-2.5 text-amber-600" />
                  <span>Click or drag shapes</span>
                </span>
              )}
            </div>

            {isSandboxMode ? (
              <SandboxCreatorPanel lesson={activeLesson} />
            ) : null}
          </div>

          {inspectedNode && resolvedLessonTopology && activeLessonSimState ? (
            <NodeDetailPopup
              node={inspectedNode}
              lesson={activeLesson}
              tier={activeMaturityTier}
              topology={resolvedLessonTopology}
              isActive={activeLessonSimState.activeNodeIds.includes(
                inspectedNode.id,
              )}
              isBroken={activeLessonSimState.brokenNodeIds.includes(
                inspectedNode.id,
              )}
              isFailover={activeLessonSimState.failoverNodeIds.includes(
                inspectedNode.id,
              )}
              isFailureActive={isFailureActive}
              onSelectNode={setInspectedNodeId}
              onJumpToStep={handleJumpToStepFromPopup}
              onToggleFailure={toggleFailure}
              onClose={() => setInspectedNodeId(null)}
            />
          ) : null}
        </>
      ) : null}
    </div>
  );
}

export function SystemCanvas({ embedded = false }: { embedded?: boolean }) {
  return (
    <ReactFlowProvider>
      <SystemCanvasInner embedded={embedded} />
    </ReactFlowProvider>
  );
}

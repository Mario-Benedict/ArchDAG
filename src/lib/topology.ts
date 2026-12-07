import type {
  DiagramEdgeSpec,
  DiagramNodeSpec,
  InteractiveLesson,
  MaturityTierKey,
  SandboxOverlay,
  SimulationStep,
} from '@/types/curriculum';

export interface ResolvedTopology {
  nodes: DiagramNodeSpec[];
  edges: DiagramEdgeSpec[];
  addedNodeIds: string[];
  removedNodeIds: string[];
  modifiedNodeIds: string[];
  isBaseTopology: boolean;
}

export interface ComputedSimulationState {
  currentStepIndex: number;
  currentStep: SimulationStep | null;
  activeNodeIds: string[];
  activeEdgeIds: string[];
  brokenNodeIds: string[];
  affectedEdgeIds: string[];
  cumulativeLatencyMs: number;
  totalSteps: number;
}

export type FailureSeverity =
  | 'catastrophic'
  | 'degraded'
  | 'contained'
  | 'resilient';

export interface TierFailureAssessment {
  tier: MaturityTierKey;
  severity: FailureSeverity;
  severityLabel: string;
  headline: string;
  brokenNodeIds: string[];
  affectedEdgeIds: string[];
  healthyFailoverNodeIds: string[];
  healthyFailoverEdgeIds: string[];
  whatHappens: string;
  whyItHappensHere: string;
  howToImprove: string;
}

export interface TierSimulationState extends ComputedSimulationState {
  failoverNodeIds: string[];
  failoverEdgeIds: string[];
  failureAssessment: TierFailureAssessment | null;
}

function areSpecsEqual(
  a: Record<string, string> | undefined,
  b: Record<string, string> | undefined
): boolean {
  if (a === b) {
    return true;
  }
  if (!a || !b) {
    const nonEmpty = a ?? b;
    return !nonEmpty || Object.keys(nonEmpty).length === 0;
  }
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) {
    return false;
  }
  for (const key of keysA) {
    if (!Object.prototype.hasOwnProperty.call(b, key) || a[key] !== b[key]) {
      return false;
    }
  }
  return true;
}

function isNodeModified(
  base: DiagramNodeSpec,
  candidate: DiagramNodeSpec
): boolean {
  if (base.label !== candidate.label) {
    return true;
  }
  if ((base.sublabel ?? '') !== (candidate.sublabel ?? '')) {
    return true;
  }
  if (base.category !== candidate.category) {
    return true;
  }
  return !areSpecsEqual(base.specs, candidate.specs);
}

function cloneNodeWithPosition(
  node: DiagramNodeSpec,
  positionOverride?: { x: number; y: number }
): DiagramNodeSpec {
  const position = positionOverride
    ? { x: positionOverride.x, y: positionOverride.y }
    : { x: node.position.x, y: node.position.y };

  return {
    id: node.id,
    label: node.label,
    ...(node.sublabel !== undefined ? { sublabel: node.sublabel } : {}),
    category: node.category,
    tracks: [...node.tracks],
    position,
    ...(node.specs !== undefined ? { specs: { ...node.specs } } : {}),
  };
}

function cloneEdge(edge: DiagramEdgeSpec): DiagramEdgeSpec {
  return {
    id: edge.id,
    source: edge.source,
    target: edge.target,
    ...(edge.label !== undefined ? { label: edge.label } : {}),
    ...(edge.protocol !== undefined ? { protocol: edge.protocol } : {}),
    tracks: [...edge.tracks],
    ...(edge.animated !== undefined ? { animated: edge.animated } : {}),
  };
}

export function resolveLessonTopology(
  lesson: InteractiveLesson,
  tier: MaturityTierKey,
  sandbox?: SandboxOverlay | null
): ResolvedTopology {
  const tierSpec = lesson.maturityTiers[tier];
  const hasOverrideNodes = tierSpec.overrideNodes !== undefined;
  const hasOverrideEdges = tierSpec.overrideEdges !== undefined;

  const tierNodes = tierSpec.overrideNodes ?? lesson.baseDiagram.nodes;
  const tierEdges = tierSpec.overrideEdges ?? lesson.baseDiagram.edges;

  const baseNodeMap = new Map<string, DiagramNodeSpec>(
    lesson.baseDiagram.nodes.map((node) => [node.id, node])
  );
  const tierNodeMap = new Map<string, DiagramNodeSpec>(
    tierNodes.map((node) => [node.id, node])
  );

  const addedNodeIds: string[] = [];
  const modifiedNodeIds: string[] = [];
  const removedNodeIds: string[] = [];

  for (const node of tierNodes) {
    const baseNode = baseNodeMap.get(node.id);
    if (!baseNode) {
      addedNodeIds.push(node.id);
    } else if (isNodeModified(baseNode, node)) {
      modifiedNodeIds.push(node.id);
    }
  }

  for (const baseNode of lesson.baseDiagram.nodes) {
    if (!tierNodeMap.has(baseNode.id)) {
      removedNodeIds.push(baseNode.id);
    }
  }

  const hasSandboxChanges = Boolean(
    sandbox &&
      (sandbox.addedNodes.length > 0 ||
        sandbox.addedEdges.length > 0 ||
        sandbox.removedNodeIds.length > 0 ||
        Object.keys(sandbox.movedPositions).length > 0)
  );

  if (!sandbox) {
    return {
      nodes: tierNodes.map((node) => cloneNodeWithPosition(node)),
      edges: tierEdges.map((edge) => cloneEdge(edge)),
      addedNodeIds,
      removedNodeIds,
      modifiedNodeIds,
      isBaseTopology: !hasOverrideNodes && !hasOverrideEdges,
    };
  }

  const sandboxRemovedSet = new Set(sandbox.removedNodeIds);
  const resolvedNodes: DiagramNodeSpec[] = [];
  const resolvedNodeIdSet = new Set<string>();

  for (const node of tierNodes) {
    if (sandboxRemovedSet.has(node.id)) {
      continue;
    }
    const moved = sandbox.movedPositions[node.id];
    resolvedNodes.push(cloneNodeWithPosition(node, moved));
    resolvedNodeIdSet.add(node.id);
  }

  for (const addedNode of sandbox.addedNodes) {
    if (sandboxRemovedSet.has(addedNode.id) || resolvedNodeIdSet.has(addedNode.id)) {
      continue;
    }
    const moved = sandbox.movedPositions[addedNode.id];
    resolvedNodes.push(cloneNodeWithPosition(addedNode, moved));
    resolvedNodeIdSet.add(addedNode.id);
  }

  const resolvedEdges: DiagramEdgeSpec[] = [];
  const resolvedEdgeIdSet = new Set<string>();

  for (const edge of tierEdges) {
    if (
      !resolvedNodeIdSet.has(edge.source) ||
      !resolvedNodeIdSet.has(edge.target)
    ) {
      continue;
    }
    resolvedEdges.push(cloneEdge(edge));
    resolvedEdgeIdSet.add(edge.id);
  }

  for (const addedEdge of sandbox.addedEdges) {
    if (
      resolvedEdgeIdSet.has(addedEdge.id) ||
      !resolvedNodeIdSet.has(addedEdge.source) ||
      !resolvedNodeIdSet.has(addedEdge.target)
    ) {
      continue;
    }
    resolvedEdges.push(cloneEdge(addedEdge));
    resolvedEdgeIdSet.add(addedEdge.id);
  }

  return {
    nodes: resolvedNodes,
    edges: resolvedEdges,
    addedNodeIds,
    removedNodeIds,
    modifiedNodeIds,
    isBaseTopology: !hasOverrideNodes && !hasOverrideEdges && !hasSandboxChanges,
  };
}

export function computeSimulationState(
  lesson: InteractiveLesson,
  stepIndex: number,
  isFailureActive: boolean,
  topologyNodeIds?: Set<string>,
  topologyEdgeIds?: Set<string>
): ComputedSimulationState {
  const steps = lesson.simulation.normalFlow;
  const totalSteps = steps.length;

  const filterNodes = (ids: string[]): string[] =>
    topologyNodeIds ? ids.filter((id) => topologyNodeIds.has(id)) : [...ids];
  const filterEdges = (ids: string[]): string[] =>
    topologyEdgeIds ? ids.filter((id) => topologyEdgeIds.has(id)) : [...ids];

  const brokenNodeIds = isFailureActive
    ? filterNodes(lesson.simulation.failureScenario.brokenNodeIds)
    : [];
  const affectedEdgeIds = isFailureActive
    ? filterEdges(lesson.simulation.failureScenario.affectedEdgeIds)
    : [];

  if (stepIndex < 0 || totalSteps === 0) {
    return {
      currentStepIndex: -1,
      currentStep: null,
      activeNodeIds: [],
      activeEdgeIds: [],
      brokenNodeIds,
      affectedEdgeIds,
      cumulativeLatencyMs: 0,
      totalSteps,
    };
  }

  const clampedIndex = Math.min(Math.floor(stepIndex), totalSteps - 1);
  const currentStep = steps[clampedIndex] ?? null;

  let cumulativeLatencyMs = 0;
  for (let i = 0; i <= clampedIndex; i += 1) {
    const step = steps[i];
    if (step && typeof step.latencyDeltaMs === 'number') {
      cumulativeLatencyMs += step.latencyDeltaMs;
    }
  }

  return {
    currentStepIndex: clampedIndex,
    currentStep,
    activeNodeIds: currentStep ? filterNodes(currentStep.activeNodeIds) : [],
    activeEdgeIds: currentStep ? filterEdges(currentStep.activeEdgeIds) : [],
    brokenNodeIds,
    affectedEdgeIds,
    cumulativeLatencyMs,
    totalSteps,
  };
}

/**
 * Resolves how a lesson's failure scenario plays out specifically on the
 * currently selected Maturity Tier (Bad, Basic, Good, or Optimal), ensuring
 * every single tier has real shaking broken shapes, affected edges, failover
 * highlights (for Optimal), and a clear human-friendly explanation.
 */
export function resolveTierFailure(
  lesson: InteractiveLesson,
  tier: MaturityTierKey,
  topology: ResolvedTopology
): TierFailureAssessment {
  const scenario = lesson.simulation.failureScenario;
  const tierSpec = lesson.maturityTiers[tier];
  const nodes = topology.nodes;
  const edges = topology.edges;

  const nodeIdSet = new Set(nodes.map((n) => n.id));
  const baseNodeById = new Map(
    lesson.baseDiagram.nodes.map((node) => [node.id, node])
  );

  // Categories of nodes that broke in the reference scenario
  const targetCategories = new Set(
    scenario.brokenNodeIds
      .map((id) => baseNodeById.get(id)?.category)
      .filter((c): c is DiagramNodeSpec['category'] => c !== undefined)
  );

  // 1. Direct ID match in current tier's topology
  let brokenNodes = nodes.filter((n) => scenario.brokenNodeIds.includes(n.id));

  // 2. Fallback: match by architectural category (e.g. database -> database)
  if (brokenNodes.length === 0 && targetCategories.size > 0) {
    brokenNodes = nodes.filter((n) => targetCategories.has(n.category));
  }

  // 3. Final fallback: choose primary backend / non-client bottleneck node
  if (brokenNodes.length === 0 && nodes.length > 0) {
    const nonClientNodes = nodes.filter((n) => n.category !== 'client');
    const pool = nonClientNodes.length > 0 ? nonClientNodes : nodes;
    // Pick rightmost / core dependency node
    const sortedByX = [...pool].sort((a, b) => b.position.x - a.position.x);
    const chosen = sortedByX[0];
    if (chosen) {
      brokenNodes = [chosen];
    }
  }

  // Shape the blast radius accurately per maturity tier
  let finalBrokenIds: string[];
  if (tier === 'bad') {
    // In a "Bad" architecture, failure cascades across every backend component
    const nonClientIds = nodes
      .filter((n) => n.category !== 'client')
      .map((n) => n.id);
    finalBrokenIds =
      nonClientIds.length > 0 ? nonClientIds : brokenNodes.map((n) => n.id);
  } else if (tier === 'optimal') {
    // In an "Optimal" architecture, failure is isolated to a single primary node
    // while redundant/backup nodes stay healthy and take over!
    const singleFault = brokenNodes[0];
    finalBrokenIds = singleFault ? [singleFault.id] : [];
  } else if (tier === 'basic') {
    // In a "Basic" architecture, the bottleneck node(s) fail without full failover
    finalBrokenIds = brokenNodes.slice(0, 2).map((n) => n.id);
  } else {
    finalBrokenIds = brokenNodes.map((n) => n.id);
  }

  const brokenSet = new Set(finalBrokenIds);

  // Resolve affected edges in current tier's topology
  const affectedEdgeSet = new Set<string>();
  if (tier === 'bad') {
    // In Bad tier, the entire request pipeline stalls/fails
    for (const edge of edges) {
      affectedEdgeSet.add(edge.id);
    }
  } else {
    for (const edge of edges) {
      if (
        scenario.affectedEdgeIds.includes(edge.id) &&
        nodeIdSet.has(edge.source) &&
        nodeIdSet.has(edge.target)
      ) {
        affectedEdgeSet.add(edge.id);
      } else if (brokenSet.has(edge.source) || brokenSet.has(edge.target)) {
        affectedEdgeSet.add(edge.id);
      }
    }
  }

  // For Optimal (and partially Good), highlight surviving healthy failover components
  let healthyFailoverNodeIds: string[] = [];
  let healthyFailoverEdgeIds: string[] = [];

  if (tier === 'optimal') {
    healthyFailoverNodeIds = nodes
      .filter((n) => !brokenSet.has(n.id))
      .map((n) => n.id);
    healthyFailoverEdgeIds = edges
      .filter((e) => !affectedEdgeSet.has(e.id))
      .map((e) => e.id);
  } else if (tier === 'good') {
    healthyFailoverNodeIds = nodes
      .filter((n) => !brokenSet.has(n.id) && n.category !== 'client')
      .slice(0, 2)
      .map((n) => n.id);
  }

  const primaryCon = tierSpec.cons[0] ?? scenario.cascadingImpact;
  const primaryPro = tierSpec.pros[0] ?? scenario.mitigationHint;

  if (tier === 'bad') {
    return {
      tier,
      severity: 'catastrophic',
      severityLabel: 'Full Outage · No Safety Net',
      headline: `Everything goes down in the "${tierSpec.title}" setup`,
      brokenNodeIds: finalBrokenIds,
      affectedEdgeIds: Array.from(affectedEdgeSet),
      healthyFailoverNodeIds,
      healthyFailoverEdgeIds,
      whatHappens: `When "${scenario.triggerLabel}" hits this naive design, there is no isolation or backup path. Every downstream component stalls and users immediately see errors or endless timeouts.`,
      whyItHappensHere: `${scenario.rootCause} Because this Bad tier suffers from "${primaryCon}", the failure spreads instantly across the whole system.`,
      howToImprove: `Upgrade to Basic or Good to break the single point of failure. Specifically: ${scenario.mitigationHint}`,
    };
  }

  if (tier === 'basic') {
    return {
      tier,
      severity: 'degraded',
      severityLabel: 'Major Degradation · Partial Outage',
      headline: `The "${tierSpec.title}" setup bends—and key paths stall`,
      brokenNodeIds: finalBrokenIds,
      affectedEdgeIds: Array.from(affectedEdgeSet),
      healthyFailoverNodeIds,
      healthyFailoverEdgeIds,
      whatHappens: `Under "${scenario.triggerLabel}", the core dependency fails and requests queue up behind it. Users hit sharp latency spikes and failed requests until manual intervention or restarts clear the bottleneck.`,
      whyItHappensHere: `${scenario.rootCause} This Basic setup still carries a key weakness: ${primaryCon}.`,
      howToImprove: `Moving to the Good production tier isolates this failure: ${scenario.mitigationHint}`,
    };
  }

  if (tier === 'optimal') {
    return {
      tier,
      severity: 'resilient',
      severityLabel: 'Fault Contained · Auto-Failover Active',
      headline: `The "${tierSpec.title}" setup absorbs the hit gracefully`,
      brokenNodeIds: finalBrokenIds,
      affectedEdgeIds: Array.from(affectedEdgeSet),
      healthyFailoverNodeIds,
      healthyFailoverEdgeIds,
      whatHappens: `Even when "${scenario.triggerLabel}" knocks out one component (pulsing red), the rest of the architecture (glowing green) automatically reroutes traffic, sheds load safely, or serves from redundant replicas with near-zero user disruption.`,
      whyItHappensHere: `Key defense active here: ${primaryPro}. ${scenario.mitigationHint}`,
      howToImprove: `This is enterprise-grade resilience—the main trade-off is operational complexity (${tierSpec.metrics.complexity}) and cost (${tierSpec.metrics.infraCost}), so keep chaos drills and automated alerts active.`,
    };
  }

  return {
    tier: 'good',
    severity: 'contained',
    severityLabel: 'Contained Incident · Recoverable',
    headline: `How "${tierSpec.title}" handles this failure`,
    brokenNodeIds: finalBrokenIds,
    affectedEdgeIds: Array.from(affectedEdgeSet),
    healthyFailoverNodeIds,
    healthyFailoverEdgeIds,
    whatHappens: scenario.cascadingImpact,
    whyItHappensHere: scenario.rootCause,
    howToImprove: `${scenario.mitigationHint} Switch to Optimal to see how enterprise redundancy absorbs this automatically.`,
  };
}

/**
 * Computes full tier-aware simulation state (both normal step-by-step packet
 * animation AND failure chaos mode) so switching to Bad, Basic, Good, or
 * Optimal always produces vivid, accurate visual animations on that tier's
 * actual shapes and edges.
 */
export function computeTierSimulationState(
  lesson: InteractiveLesson,
  tier: MaturityTierKey,
  topology: ResolvedTopology,
  stepIndex: number,
  isFailureActive: boolean
): TierSimulationState {
  const steps = lesson.simulation.normalFlow;
  const totalSteps = steps.length;
  const nodeIdSet = new Set(topology.nodes.map((n) => n.id));
  const edgeIdSet = new Set(topology.edges.map((e) => e.id));

  if (isFailureActive) {
    const assessment = resolveTierFailure(lesson, tier, topology);
    return {
      currentStepIndex: stepIndex >= 0 ? Math.min(stepIndex, totalSteps - 1) : -1,
      currentStep:
        stepIndex >= 0 && totalSteps > 0
          ? (steps[Math.min(stepIndex, totalSteps - 1)] ?? null)
          : null,
      activeNodeIds: assessment.healthyFailoverNodeIds,
      activeEdgeIds: assessment.healthyFailoverEdgeIds,
      brokenNodeIds: assessment.brokenNodeIds,
      affectedEdgeIds: assessment.affectedEdgeIds,
      failoverNodeIds: assessment.healthyFailoverNodeIds,
      failoverEdgeIds: assessment.healthyFailoverEdgeIds,
      failureAssessment: assessment,
      cumulativeLatencyMs: 0,
      totalSteps,
    };
  }

  const baseState = computeSimulationState(
    lesson,
    stepIndex,
    false,
    nodeIdSet,
    edgeIdSet
  );

  // If the current step is idle or already matched nodes/edges in this tier, return directly
  if (
    baseState.currentStepIndex < 0 ||
    (baseState.activeNodeIds.length > 0 && baseState.activeEdgeIds.length > 0)
  ) {
    return {
      ...baseState,
      failoverNodeIds: [],
      failoverEdgeIds: [],
      failureAssessment: null,
    };
  }

  // Otherwise (e.g. Bad/Basic/Optimal tier uses different node/edge IDs),
  // map the step cleanly along this tier's real topological flow left-to-right!
  const sortedNodes = [...topology.nodes].sort(
    (a, b) => a.position.x - b.position.x || a.position.y - b.position.y
  );
  const nodeOrderMap = new Map(sortedNodes.map((n, idx) => [n.id, idx]));
  const sortedEdges = [...topology.edges].sort((a, b) => {
    const aRank = nodeOrderMap.get(a.source) ?? 0;
    const bRank = nodeOrderMap.get(b.source) ?? 0;
    return aRank - bRank;
  });

  const progressRatio =
    totalSteps <= 1 ? 0 : baseState.currentStepIndex / (totalSteps - 1);

  const mappedNodeIds = new Set<string>();
  const mappedEdgeIds = new Set<string>();

  if (sortedEdges.length > 0) {
    const edgeIdx = Math.min(
      sortedEdges.length - 1,
      Math.floor(progressRatio * sortedEdges.length)
    );
    const primaryEdge = sortedEdges[edgeIdx];
    if (primaryEdge) {
      mappedEdgeIds.add(primaryEdge.id);
      mappedNodeIds.add(primaryEdge.source);
      mappedNodeIds.add(primaryEdge.target);
    }
  } else if (sortedNodes.length > 0) {
    const nodeIdx = Math.min(
      sortedNodes.length - 1,
      Math.floor(progressRatio * sortedNodes.length)
    );
    const chosenNode = sortedNodes[nodeIdx];
    if (chosenNode) {
      mappedNodeIds.add(chosenNode.id);
    }
  }

  return {
    ...baseState,
    activeNodeIds:
      baseState.activeNodeIds.length > 0
        ? baseState.activeNodeIds
        : Array.from(mappedNodeIds),
    activeEdgeIds:
      baseState.activeEdgeIds.length > 0
        ? baseState.activeEdgeIds
        : Array.from(mappedEdgeIds),
    failoverNodeIds: [],
    failoverEdgeIds: [],
    failureAssessment: null,
  };
}

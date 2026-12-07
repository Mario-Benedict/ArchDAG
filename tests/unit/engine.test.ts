import { beforeEach, describe, expect, it } from 'vitest';
import {
  buildSandboxShareUrl,
  decodeSandboxState,
  encodeSandboxState,
  extractSandboxFromHash,
} from '@/lib/sandboxSerializer';
import {
  computeSimulationState,
  computeTierSimulationState,
  resolveLessonTopology,
  resolveTierFailure,
} from '@/lib/topology';
import { ALL_LESSONS } from '@/data';
import {
  getMergePillars,
  getPillarById,
  getPillarsByTrack,
  getTrackMeta,
  MACRO_EDGES,
  PILLARS,
  TRACK_ORDER,
  TRACKS,
} from '@/lib/tracks';
import { validateCurriculumGraph } from '@/lib/validation';
import { useSystemForgeStore } from '@/store';
import type {
  DiagramEdgeSpec,
  DiagramNodeSpec,
  InteractiveLesson,
  MacroGraphEdge,
  PillarSpec,
  SandboxOverlay,
} from '@/types/curriculum';

function createFixtureLesson(
  overrides: Partial<InteractiveLesson> = {}
): InteractiveLesson {
  const baseNodes: DiagramNodeSpec[] = [
    {
      id: 'client',
      label: 'API Client',
      sublabel: 'HTTPS/2',
      category: 'client',
      tracks: ['swe'],
      position: { x: 40, y: 120 },
      specs: { Protocol: 'HTTPS/2' },
    },
    {
      id: 'gateway',
      label: 'API Gateway',
      sublabel: 'Token Bucket',
      category: 'network',
      tracks: ['swe', 'security'],
      position: { x: 300, y: 120 },
      specs: { SLA: '99.99%', RateLimit: '10k rps' },
    },
    {
      id: 'cache',
      label: 'Redis Cluster',
      sublabel: 'Cache-Aside',
      category: 'cache',
      tracks: ['swe'],
      position: { x: 560, y: 40 },
      specs: { Latency: '<1ms' },
    },
    {
      id: 'db',
      label: 'Primary Postgres',
      sublabel: 'OLTP + WAL',
      category: 'database',
      tracks: ['swe', 'data'],
      position: { x: 560, y: 220 },
      specs: { Engine: 'PostgreSQL 16' },
    },
  ];

  const baseEdges: DiagramEdgeSpec[] = [
    {
      id: 'e-client-gw',
      source: 'client',
      target: 'gateway',
      label: 'GET /orders',
      protocol: 'HTTPS',
      tracks: ['swe'],
      animated: true,
    },
    {
      id: 'e-gw-cache',
      source: 'gateway',
      target: 'cache',
      label: 'Lookup',
      protocol: 'RESP',
      tracks: ['swe'],
    },
    {
      id: 'e-gw-db',
      source: 'gateway',
      target: 'db',
      label: 'Fallback Read',
      protocol: 'SQL',
      tracks: ['swe'],
    },
  ];

  const badNodes: DiagramNodeSpec[] = [
    baseNodes[0]!,
    {
      id: 'db',
      label: 'Unindexed Single DB',
      sublabel: 'Direct Hits',
      category: 'database',
      tracks: ['swe'],
      position: { x: 360, y: 120 },
      specs: { Engine: 'Single Node' },
    },
  ];

  const badEdges: DiagramEdgeSpec[] = [
    {
      id: 'e-client-db-direct',
      source: 'client',
      target: 'db',
      label: 'Direct Query',
      tracks: ['swe'],
    },
  ];

  const basicNodes: DiagramNodeSpec[] = [
    baseNodes[0]!,
    {
      ...baseNodes[1]!,
      sublabel: 'Basic Reverse Proxy',
      specs: { SLA: '99.5%' },
    },
    baseNodes[3]!,
  ];

  const basicEdges: DiagramEdgeSpec[] = [baseEdges[0]!, baseEdges[2]!];

  const optimalNodes: DiagramNodeSpec[] = [
    ...baseNodes,
    {
      id: 'replica',
      label: 'Read Replica Pool',
      sublabel: 'Multi-AZ',
      category: 'database',
      tracks: ['swe', 'cloud'],
      position: { x: 820, y: 220 },
      specs: { Lag: '<50ms' },
    },
  ];

  const optimalEdges: DiagramEdgeSpec[] = [
    ...baseEdges,
    {
      id: 'e-db-replica',
      source: 'db',
      target: 'replica',
      label: 'WAL Stream',
      protocol: 'Async Replication',
      tracks: ['swe', 'cloud'],
    },
  ];

  const baseLesson: InteractiveLesson = {
    id: 'swe-cache-aside-fixture',
    pillarId: 'swe-caching',
    track: 'swe',
    difficulty: 'intermediate',
    order: 1,
    title: 'Cache-Aside & Stampede Control',
    tagline: 'Serving hot reads from Redis with coalesced DB fallback',
    prerequisites: [],
    concept: {
      patternName: 'Cache-Aside with Request Coalescing',
      problemStatement: 'Repeated hot-key reads saturate primary OLTP CPU.',
      howItWorks:
        'Check L2 Redis first; on miss, coalesce concurrent requests before querying Postgres and hydrating Redis with jittered TTL.',
      keyEngineeringRules: [
        'Always apply jittered TTLs to prevent synchronized expiration storms.',
        'Bound fallback DB concurrency via PgBouncer connection pooling.',
      ],
    },
    baseDiagram: {
      nodes: baseNodes,
      edges: baseEdges,
    },
    simulation: {
      normalFlow: [
        {
          stepNumber: 1,
          title: 'Client Request Arrives',
          activeNodeIds: ['client', 'gateway'],
          activeEdgeIds: ['e-client-gw'],
          packetLabel: 'GET /orders/42',
          explanation: 'Client sends request to API Gateway.',
          latencyDeltaMs: 8,
        },
        {
          stepNumber: 2,
          title: 'Redis Cache Lookup Miss',
          activeNodeIds: ['gateway', 'cache'],
          activeEdgeIds: ['e-gw-cache'],
          packetLabel: 'GET order:42 -> nil',
          explanation: 'Gateway checks Redis cluster and observes a cold miss.',
          latencyDeltaMs: 2,
        },
        {
          stepNumber: 3,
          title: 'Primary DB Fallback & Hydrate',
          activeNodeIds: ['gateway', 'db'],
          activeEdgeIds: ['e-gw-db'],
          packetLabel: 'SELECT * FROM orders',
          explanation: 'Single-flight leader queries Postgres and warms cache.',
          latencyDeltaMs: 14,
        },
      ],
      failureScenario: {
        id: 'fail-redis-eviction',
        triggerLabel: 'Simulate Redis Cluster Outage',
        brokenNodeIds: ['cache'],
        affectedEdgeIds: ['e-gw-cache', 'e-gw-db'],
        rootCause: 'Redis shard failover drops hot keyspace.',
        cascadingImpact: '100% cache misses stampede primary Postgres.',
        mitigationHint: 'Add L1 local cache + single-flight request coalescing.',
      },
    },
    maturityTiers: {
      bad: {
        tier: 'bad',
        title: 'Direct Client-to-DB Reads',
        architectureSummary: 'No gateway or cache tier; every read hits Postgres.',
        metrics: {
          latency: 'p99 ~420ms',
          reliability: '98.5%',
          complexity: 'Low',
          infraCost: '$',
        },
        pros: ['Trivial to deploy'],
        cons: ['Zero read scalability', 'DB connection exhaustion'],
        overrideNodes: badNodes,
        overrideEdges: badEdges,
      },
      basic: {
        tier: 'basic',
        title: 'Gateway Without Cache',
        architectureSummary: 'Gateway terminates TLS and forwards to Postgres.',
        metrics: {
          latency: 'p99 ~95ms',
          reliability: '99.5%',
          complexity: 'Low',
          infraCost: '$$',
        },
        pros: ['Centralized auth and rate limiting'],
        cons: ['Hot keys still hammer Postgres'],
        overrideNodes: basicNodes,
        overrideEdges: basicEdges,
      },
      good: {
        tier: 'good',
        title: 'Cache-Aside Redis Cluster',
        architectureSummary: 'Base topology with Redis cache-aside and gateway.',
        metrics: {
          latency: 'p99 ~12ms',
          reliability: '99.95%',
          complexity: 'Medium',
          infraCost: '$$$',
        },
        pros: ['Sub-15ms hot reads', 'Protects OLTP primary'],
        cons: ['Cache invalidation complexity'],
      },
      optimal: {
        tier: 'optimal',
        title: 'Multi-Tier Cache + Multi-AZ Read Replicas',
        architectureSummary:
          'Adds dedicated read replicas for stampede resilience.',
        metrics: {
          latency: 'p99 ~5ms',
          reliability: '99.99%',
          complexity: 'High',
          infraCost: '$$$$',
        },
        pros: ['Survives full cache flush without primary overload'],
        cons: ['Replica lag handling required', 'Higher infra spend'],
        overrideNodes: optimalNodes,
        overrideEdges: optimalEdges,
      },
    },
    whenToUse: [
      {
        scenario: 'Read-heavy catalog or profile APIs with skewed hot keys',
        verdict: 'use',
        reasoning: 'Eliminates redundant OLTP reads and slashes p99 latency.',
      },
      {
        scenario: 'Strictly serializable ledger balances updated every request',
        verdict: 'avoid',
        reasoning: 'Stale cache reads risk double-spend accounting bugs.',
      },
    ],
  };

  return {
    ...baseLesson,
    ...overrides,
  };
}

function resetStoreToDefaults(): void {
  const store = useSystemForgeStore.getState();
  store.goToMacro();
  store.clearTrackFilters();
  store.resetSimulation();
  store.resetProgress();
  store.setSandboxMode(false);
  store.setCommandPaletteOpen(false);
  store.setInspectorOpen(true);
  store.setInspectorTab('brief');
  store.setPlaybackSpeedMs(1600);
  // Clear any lingering sandbox overlays
  for (const lessonId of Object.keys(store.overlaysByLesson)) {
    store.resetLessonSandbox(lessonId);
  }
}

describe('Track Metadata & Macro DAG Architecture', () => {
  it('defines all 6 tracks, 31 track pillars, and 4 merge pillars with valid acyclic macro edges', () => {
    expect(TRACK_ORDER).toEqual([
      'swe',
      'network',
      'cloud',
      'data',
      'security',
      'ai',
    ]);
    expect(getTrackMeta('swe').accentHex).toBe('#3B82F6');
    expect(getTrackMeta('network').accentHex).toBe('#06B6D4');
    expect(getTrackMeta('cloud').accentHex).toBe('#8B5CF6');
    expect(getTrackMeta('data').accentHex).toBe('#F59E0B');
    expect(getTrackMeta('security').accentHex).toBe('#F43F5E');
    expect(getTrackMeta('ai').accentHex).toBe('#10B981');

    const mergePillars = getMergePillars();
    expect(mergePillars.map((p) => p.id)).toEqual([
      'merge-zt-microservices',
      'merge-hybrid-cloud',
      'merge-realtime-rag',
      'merge-ai-copilot',
    ]);
    expect(PILLARS.length).toBe(35);
    expect(PILLARS.length - mergePillars.length).toBe(31);

    expect(getPillarsByTrack('swe').length).toBe(6);
    expect(getPillarsByTrack('network').length).toBe(5);
    expect(getPillarsByTrack('cloud').length).toBe(5);
    expect(getPillarsByTrack('data').length).toBe(5);
    expect(getPillarsByTrack('security').length).toBe(5);
    expect(getPillarsByTrack('ai').length).toBe(5);
    expect(getPillarById('merge-ai-copilot')?.isMergeNode).toBe(true);
    expect(getPillarById('non-existent')).toBeUndefined();

    // Ensure no two macro pillars share overlapping coordinates
    const coordKeys = new Set(
      PILLARS.map((p) => `${p.position.x},${p.position.y}`)
    );
    expect(coordKeys.size).toBe(PILLARS.length);

    // Validate real PILLARS + MACRO_EDGES against a valid fixture lesson
    const result = validateCurriculumGraph(
      [createFixtureLesson()],
      PILLARS,
      MACRO_EDGES
    );
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
    expect(TRACKS.ai.shortName).toBeTruthy();
  });
});

describe('Simulation Engine & Step Progression', () => {
  beforeEach(() => {
    resetStoreToDefaults();
  });

  it('computes idle, stepped, clamped, and cumulative latency states accurately', () => {
    const lesson = createFixtureLesson();

    const idle = computeSimulationState(lesson, -1, false);
    expect(idle.currentStepIndex).toBe(-1);
    expect(idle.currentStep).toBeNull();
    expect(idle.activeNodeIds).toEqual([]);
    expect(idle.activeEdgeIds).toEqual([]);
    expect(idle.cumulativeLatencyMs).toBe(0);
    expect(idle.totalSteps).toBe(3);

    const step0 = computeSimulationState(lesson, 0, false);
    expect(step0.currentStepIndex).toBe(0);
    expect(step0.currentStep?.stepNumber).toBe(1);
    expect(step0.activeNodeIds).toEqual(['client', 'gateway']);
    expect(step0.activeEdgeIds).toEqual(['e-client-gw']);
    expect(step0.cumulativeLatencyMs).toBe(8);

    const step1 = computeSimulationState(lesson, 1, false);
    expect(step1.currentStepIndex).toBe(1);
    expect(step1.cumulativeLatencyMs).toBe(10); // 8 + 2

    const step2 = computeSimulationState(lesson, 2, false);
    expect(step2.currentStepIndex).toBe(2);
    expect(step2.cumulativeLatencyMs).toBe(24); // 8 + 2 + 14

    // Out-of-bounds clamps to final step
    const clamped = computeSimulationState(lesson, 99, false);
    expect(clamped.currentStepIndex).toBe(2);
    expect(clamped.cumulativeLatencyMs).toBe(24);
  });

  it('filters active & broken IDs against resolved topology node/edge sets during tier swaps', () => {
    const lesson = createFixtureLesson();
    const badTopology = resolveLessonTopology(lesson, 'bad');
    const badNodeIds = new Set(badTopology.nodes.map((n) => n.id));
    const badEdgeIds = new Set(badTopology.edges.map((e) => e.id));

    // Step 0 activates client + gateway; bad tier has no gateway or e-client-gw
    const filteredStep = computeSimulationState(
      lesson,
      0,
      true,
      badNodeIds,
      badEdgeIds
    );
    expect(filteredStep.activeNodeIds).toEqual(['client']);
    expect(filteredStep.activeEdgeIds).toEqual([]);
    // Bad tier has no Redis 'cache' node, so brokenNodeIds safely filters to []
    expect(filteredStep.brokenNodeIds).toEqual([]);
    expect(filteredStep.affectedEdgeIds).toEqual([]);
  });

  it('drives stepForward, stepBackward, play/pause, and reset via Zustand simulation slice', () => {
    const store = useSystemForgeStore.getState();
    expect(store.currentStepIndex).toBe(-1);
    expect(store.isPlaying).toBe(false);

    store.stepForward(3);
    expect(useSystemForgeStore.getState().currentStepIndex).toBe(0);

    store.stepForward(3);
    expect(useSystemForgeStore.getState().currentStepIndex).toBe(1);

    store.stepForward(3);
    expect(useSystemForgeStore.getState().currentStepIndex).toBe(2);

    // Stepping past final step clamps & stops playback
    useSystemForgeStore.getState().playSimulation();
    expect(useSystemForgeStore.getState().isPlaying).toBe(true);
    useSystemForgeStore.getState().stepForward(3);
    expect(useSystemForgeStore.getState().currentStepIndex).toBe(2);
    expect(useSystemForgeStore.getState().isPlaying).toBe(false);

    useSystemForgeStore.getState().stepBackward();
    expect(useSystemForgeStore.getState().currentStepIndex).toBe(1);

    useSystemForgeStore.getState().stepBackward();
    useSystemForgeStore.getState().stepBackward();
    useSystemForgeStore.getState().stepBackward();
    expect(useSystemForgeStore.getState().currentStepIndex).toBe(-1);

    useSystemForgeStore.getState().playSimulation();
    expect(useSystemForgeStore.getState().currentStepIndex).toBe(0);
    expect(useSystemForgeStore.getState().isPlaying).toBe(true);

    useSystemForgeStore.getState().resetSimulation();
    expect(useSystemForgeStore.getState().currentStepIndex).toBe(-1);
    expect(useSystemForgeStore.getState().isPlaying).toBe(false);
    expect(useSystemForgeStore.getState().isFailureActive).toBe(false);
  });
});

describe('Failure Cascade State Transitions', () => {
  beforeEach(() => {
    resetStoreToDefaults();
  });

  it('populates broken nodes and affected edges when failure is active and clears cleanly', () => {
    const lesson = createFixtureLesson();

    useSystemForgeStore.getState().playSimulation();
    expect(useSystemForgeStore.getState().isPlaying).toBe(true);

    useSystemForgeStore.getState().triggerFailure();
    const afterTrigger = useSystemForgeStore.getState();
    expect(afterTrigger.isFailureActive).toBe(true);
    expect(afterTrigger.isPlaying).toBe(false);

    const failureComputed = computeSimulationState(
      lesson,
      afterTrigger.currentStepIndex,
      afterTrigger.isFailureActive
    );
    expect(failureComputed.brokenNodeIds).toEqual(['cache']);
    expect(failureComputed.affectedEdgeIds).toEqual(['e-gw-cache', 'e-gw-db']);

    useSystemForgeStore.getState().clearFailure();
    const afterClear = useSystemForgeStore.getState();
    expect(afterClear.isFailureActive).toBe(false);

    const recoveredComputed = computeSimulationState(
      lesson,
      afterClear.currentStepIndex,
      afterClear.isFailureActive
    );
    expect(recoveredComputed.brokenNodeIds).toEqual([]);
    expect(recoveredComputed.affectedEdgeIds).toEqual([]);

    useSystemForgeStore.getState().toggleFailure();
    expect(useSystemForgeStore.getState().isFailureActive).toBe(true);
    useSystemForgeStore.getState().toggleFailure();
    expect(useSystemForgeStore.getState().isFailureActive).toBe(false);
  });
});

describe('Maturity Tier Topology Diffs & Sandbox Overlays', () => {
  beforeEach(() => {
    resetStoreToDefaults();
  });

  it('computes added, removed, and modified node diffs across bad/basic/good/optimal tiers', () => {
    const lesson = createFixtureLesson();

    const goodTopo = resolveLessonTopology(lesson, 'good');
    expect(goodTopo.isBaseTopology).toBe(true);
    expect(goodTopo.addedNodeIds).toEqual([]);
    expect(goodTopo.removedNodeIds).toEqual([]);
    expect(goodTopo.modifiedNodeIds).toEqual([]);
    expect(goodTopo.nodes).toHaveLength(4);

    const badTopo = resolveLessonTopology(lesson, 'bad');
    expect(badTopo.isBaseTopology).toBe(false);
    expect(badTopo.addedNodeIds).toEqual([]);
    expect(badTopo.removedNodeIds).toEqual(['gateway', 'cache']);
    expect(badTopo.modifiedNodeIds).toEqual(['db']);
    expect(badTopo.nodes.map((n) => n.id)).toEqual(['client', 'db']);

    const basicTopo = resolveLessonTopology(lesson, 'basic');
    expect(basicTopo.isBaseTopology).toBe(false);
    expect(basicTopo.removedNodeIds).toEqual(['cache']);
    expect(basicTopo.modifiedNodeIds).toEqual(['gateway']);
    expect(basicTopo.addedNodeIds).toEqual([]);

    const optimalTopo = resolveLessonTopology(lesson, 'optimal');
    expect(optimalTopo.isBaseTopology).toBe(false);
    expect(optimalTopo.addedNodeIds).toEqual(['replica']);
    expect(optimalTopo.removedNodeIds).toEqual([]);
    expect(optimalTopo.modifiedNodeIds).toEqual([]);
    expect(optimalTopo.edges.map((e) => e.id)).toContain('e-db-replica');
  });

  it('applies SandboxOverlay additions, removals, dangling edge cleanup, and moved positions', () => {
    const lesson = createFixtureLesson();
    const overlay: SandboxOverlay = {
      lessonId: lesson.id,
      addedNodes: [
        {
          id: 'waf',
          label: 'Edge WAF',
          sublabel: 'OWASP L7',
          category: 'security',
          tracks: ['security'],
          position: { x: 170, y: 120 },
          specs: { Mode: 'Block' },
        },
      ],
      addedEdges: [
        {
          id: 'e-client-waf',
          source: 'client',
          target: 'waf',
          label: 'Inspect',
          tracks: ['security'],
        },
        {
          id: 'e-waf-removed-cache',
          source: 'waf',
          target: 'cache',
          tracks: ['security'],
        },
      ],
      movedPositions: {
        gateway: { x: 410, y: 260 },
      },
      removedNodeIds: ['cache'],
    };

    const resolved = resolveLessonTopology(lesson, 'good', overlay);
    expect(resolved.isBaseTopology).toBe(false);
    expect(resolved.nodes.map((n) => n.id)).toEqual([
      'client',
      'gateway',
      'db',
      'waf',
    ]);
    expect(resolved.nodes.find((n) => n.id === 'gateway')?.position).toEqual({
      x: 410,
      y: 260,
    });
    // Both base edge e-gw-cache and added edge e-waf-removed-cache must be stripped since 'cache' was removed
    expect(resolved.edges.map((e) => e.id)).toEqual([
      'e-client-gw',
      'e-gw-db',
      'e-client-waf',
    ]);
  });

  it('mutates sandbox overlays cleanly via Zustand sandbox slice actions', () => {
    const lessonId = 'swe-cache-aside-fixture';
    const customNode: DiagramNodeSpec = {
      id: 'sandbox-lb',
      label: 'Custom LB',
      category: 'network',
      tracks: ['network'],
      position: { x: 100, y: 200 },
    };
    const customEdge: DiagramEdgeSpec = {
      id: 'sandbox-edge-1',
      source: 'client',
      target: 'sandbox-lb',
      tracks: ['network'],
    };

    useSystemForgeStore.getState().addSandboxNode(lessonId, customNode);
    useSystemForgeStore.getState().addSandboxEdge(lessonId, customEdge);
    useSystemForgeStore
      .getState()
      .moveSandboxNode(lessonId, 'sandbox-lb', { x: 250, y: 310 });

    const overlay = useSystemForgeStore.getState().overlaysByLesson[lessonId];
    expect(overlay).toBeDefined();
    expect(overlay?.addedNodes[0]?.position).toEqual({ x: 250, y: 310 });
    expect(overlay?.movedPositions['sandbox-lb']).toEqual({ x: 250, y: 310 });
    expect(overlay?.addedEdges).toHaveLength(1);

    // Removing a sandbox-added node drops it & its edges without adding to removedNodeIds
    useSystemForgeStore.getState().removeSandboxNode(lessonId, 'sandbox-lb');
    const afterRemoveAdded =
      useSystemForgeStore.getState().overlaysByLesson[lessonId];
    expect(afterRemoveAdded?.addedNodes).toHaveLength(0);
    expect(afterRemoveAdded?.addedEdges).toHaveLength(0);
    expect(afterRemoveAdded?.removedNodeIds).toEqual([]);

    // Removing a base node records it in removedNodeIds
    useSystemForgeStore.getState().removeSandboxNode(lessonId, 'cache');
    expect(
      useSystemForgeStore.getState().overlaysByLesson[lessonId]?.removedNodeIds
    ).toEqual(['cache']);

    useSystemForgeStore.getState().resetLessonSandbox(lessonId);
    expect(
      useSystemForgeStore.getState().overlaysByLesson[lessonId]
    ).toBeUndefined();
  });
});

describe('lz-string Sandbox URL Serializer', () => {
  it('round-trips SandboxOverlay via encode/decode and share URL hash helpers', () => {
    const overlay: SandboxOverlay = {
      lessonId: 'merge-ai-copilot-lab',
      addedNodes: [
        {
          id: 'custom-guardrail',
          label: 'PII Redaction Proxy',
          sublabel: 'Regex + NER',
          category: 'security',
          tracks: ['security', 'ai'],
          position: { x: 480, y: 320 },
          specs: { Latency: '6ms', Policy: 'Strict' },
        },
      ],
      addedEdges: [
        {
          id: 'e-gw-guardrail',
          source: 'gateway',
          target: 'custom-guardrail',
          label: 'Inspect Prompt',
          protocol: 'gRPC',
          tracks: ['security', 'ai'],
          animated: true,
        },
      ],
      movedPositions: {
        gateway: { x: 220, y: 140 },
        db: { x: 760, y: 420 },
      },
      removedNodeIds: ['legacy-cache'],
    };

    const encoded = encodeSandboxState(overlay);
    expect(encoded.length).toBeGreaterThan(0);

    const decoded = decodeSandboxState(encoded);
    expect(decoded).toEqual(overlay);

    const shareUrl = buildSandboxShareUrl(
      'https://systemforge.dev/lab#old-hash',
      overlay
    );
    expect(shareUrl.startsWith('https://systemforge.dev/lab#sf-sandbox=')).toBe(
      true
    );

    const hashPart = shareUrl.slice(shareUrl.indexOf('#'));
    expect(extractSandboxFromHash(hashPart)).toEqual(overlay);
    expect(extractSandboxFromHash(hashPart.slice(1))).toEqual(overlay);
  });

  it('safely returns null on empty, corrupt, non-JSON, or schema-invalid hashes', () => {
    expect(decodeSandboxState('')).toBeNull();
    expect(decodeSandboxState('   ')).toBeNull();
    expect(decodeSandboxState('%%%not-valid-lz%%%')).toBeNull();
    expect(extractSandboxFromHash('')).toBeNull();
    expect(extractSandboxFromHash('#unrelated=123')).toBeNull();
    expect(extractSandboxFromHash('#sf-sandbox=corrupt!!!')).toBeNull();

    // Valid compressed JSON that fails Zod schema validation
    const invalidPayload = encodeSandboxState({
      lessonId: '',
      addedNodes: [],
      addedEdges: [],
      movedPositions: {},
      removedNodeIds: [],
    });
    expect(decodeSandboxState(invalidPayload)).toBeNull();
  });
});

describe('Zod Curriculum DAG Integrity Validator', () => {
  const fixturePillars: PillarSpec[] = [
    {
      id: 'swe-caching',
      track: 'swe',
      title: 'Caching Patterns',
      subtitle: 'Cache-Aside & Stampede',
      order: 1,
      position: { x: 0, y: 0 },
    },
    {
      id: 'swe-microservices',
      track: 'swe',
      title: 'Microservices',
      subtitle: 'Sagas & Outbox',
      order: 2,
      position: { x: 340, y: 0 },
    },
    {
      id: 'merge-zt-microservices',
      track: 'swe',
      secondaryTracks: ['security'],
      isMergeNode: true,
      title: 'Zero-Trust Microservices',
      subtitle: 'mTLS + ReBAC',
      order: 3,
      position: { x: 680, y: 0 },
    },
  ];

  const fixtureMacroEdges: MacroGraphEdge[] = [
    {
      id: 'me-1',
      source: 'swe-caching',
      target: 'swe-microservices',
      tracks: ['swe'],
    },
    {
      id: 'me-2',
      source: 'swe-microservices',
      target: 'merge-zt-microservices',
      tracks: ['swe', 'security'],
    },
  ];

  it('passes on a valid multi-lesson fixture and reports accurate stats', () => {
    const lesson1 = createFixtureLesson({
      id: 'lesson-1',
      pillarId: 'swe-caching',
      prerequisites: [],
    });
    const lesson2 = createFixtureLesson({
      id: 'lesson-2',
      pillarId: 'swe-microservices',
      prerequisites: ['lesson-1'],
    });
    const mergeLesson = createFixtureLesson({
      id: 'lesson-merge',
      pillarId: 'merge-zt-microservices',
      secondaryTracks: ['security'],
      prerequisites: ['lesson-2'],
    });

    const result = validateCurriculumGraph(
      [lesson1, lesson2, mergeLesson],
      fixturePillars,
      fixtureMacroEdges
    );

    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
    expect(result.stats.totalLessons).toBe(3);
    expect(result.stats.totalPillars).toBe(3);
    expect(result.stats.mergeLessons).toBe(1);
    expect(result.stats.lessonsByTrack.swe).toBe(3);
  });

  it('fails on dangling edge target in baseDiagram and maturity tier overrides', () => {
    const danglingBase = createFixtureLesson({
      id: 'dangling-base',
      baseDiagram: {
        nodes: createFixtureLesson().baseDiagram.nodes,
        edges: [
          ...createFixtureLesson().baseDiagram.edges,
          {
            id: 'e-broken',
            source: 'gateway',
            target: 'ghost-node',
            tracks: ['swe'],
          },
        ],
      },
    });

    const baseRes = validateCurriculumGraph(
      [danglingBase],
      fixturePillars,
      fixtureMacroEdges
    );
    expect(baseRes.valid).toBe(false);
    expect(
      baseRes.errors.some((e) => e.code === 'DANGLING_BASE_EDGE_TARGET')
    ).toBe(true);

    const template = createFixtureLesson({ id: 'dangling-tier' });
    const danglingTier: InteractiveLesson = {
      ...template,
      maturityTiers: {
        ...template.maturityTiers,
        optimal: {
          ...template.maturityTiers.optimal,
          overrideEdges: [
            ...(template.maturityTiers.optimal.overrideEdges ?? []),
            {
              id: 'e-bad-tier-ref',
              source: 'gateway',
              target: 'missing-replica',
              tracks: ['swe'],
            },
          ],
        },
      },
    };

    const tierRes = validateCurriculumGraph(
      [danglingTier],
      fixturePillars,
      fixtureMacroEdges
    );
    expect(tierRes.valid).toBe(false);
    expect(
      tierRes.errors.some((e) => e.code === 'DANGLING_TIER_EDGE_TARGET')
    ).toBe(true);
  });

  it('fails on circular prerequisite chain and reports exact cycle path', () => {
    const l1 = createFixtureLesson({
      id: 'cycle-a',
      prerequisites: ['cycle-c'],
    });
    const l2 = createFixtureLesson({
      id: 'cycle-b',
      prerequisites: ['cycle-a'],
    });
    const l3 = createFixtureLesson({
      id: 'cycle-c',
      prerequisites: ['cycle-b'],
    });

    const result = validateCurriculumGraph(
      [l1, l2, l3],
      fixturePillars,
      fixtureMacroEdges
    );
    expect(result.valid).toBe(false);
    const cycleErr = result.errors.find(
      (e) => e.code === 'CIRCULAR_PREREQUISITE'
    );
    expect(cycleErr).toBeDefined();
    expect(cycleErr?.message).toContain('cycle-a');
    expect(cycleErr?.message).toContain('cycle-b');
    expect(cycleErr?.message).toContain('cycle-c');
  });

  it('fails on circular macro DAG edges', () => {
    const cyclicEdges: MacroGraphEdge[] = [
      ...fixtureMacroEdges,
      {
        id: 'me-cycle-back',
        source: 'merge-zt-microservices',
        target: 'swe-caching',
        tracks: ['swe'],
      },
    ];

    const result = validateCurriculumGraph(
      [createFixtureLesson()],
      fixturePillars,
      cyclicEdges
    );
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.code === 'MACRO_DAG_CYCLE')).toBe(true);
  });

  it('fails on missing maturity tier without throwing', () => {
    const base = createFixtureLesson({ id: 'missing-tier-lesson' });
    const brokenTiers = {
      bad: base.maturityTiers.bad,
      basic: base.maturityTiers.basic,
      good: base.maturityTiers.good,
    } as unknown as InteractiveLesson['maturityTiers'];

    const brokenLesson: InteractiveLesson = {
      ...base,
      maturityTiers: brokenTiers,
    };

    const result = validateCurriculumGraph(
      [brokenLesson],
      fixturePillars,
      fixtureMacroEdges
    );
    expect(result.valid).toBe(false);
    expect(
      result.errors.some((e) => e.code === 'MISSING_MATURITY_TIER')
    ).toBe(true);
  });

  it('fails on invalid simulation step node ref, failure ref, and incomplete whenToUse', () => {
    const base = createFixtureLesson({ id: 'invalid-sim-lesson' });
    const badSimLesson: InteractiveLesson = {
      ...base,
      simulation: {
        normalFlow: [
          {
            stepNumber: 1,
            title: 'Bad Ref Step',
            activeNodeIds: ['nonexistent-node'],
            activeEdgeIds: ['nonexistent-edge'],
            packetLabel: 'ERR',
            explanation: 'References unknown entities.',
          },
        ],
        failureScenario: {
          ...base.simulation.failureScenario,
          brokenNodeIds: ['missing-broken-node'],
        },
      },
      whenToUse: [
        {
          scenario: 'Only use verdict',
          verdict: 'use',
          reasoning: 'Missing avoid verdict.',
        },
      ],
    };

    const result = validateCurriculumGraph(
      [badSimLesson],
      fixturePillars,
      fixtureMacroEdges
    );
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.code === 'INVALID_SIM_NODE_REF')).toBe(
      true
    );
    expect(result.errors.some((e) => e.code === 'INVALID_SIM_EDGE_REF')).toBe(
      true
    );
    expect(
      result.errors.some((e) => e.code === 'INVALID_FAILURE_NODE_REF')
    ).toBe(true);
    expect(result.errors.some((e) => e.code === 'MISSING_AVOID_VERDICT')).toBe(
      true
    );
  });
});

describe('Zustand Graph & Progress Slices Integration', () => {
  beforeEach(() => {
    resetStoreToDefaults();
  });

  it('resets simulation and marks lesson visited when opening a lesson', () => {
    const store = useSystemForgeStore.getState();
    store.setMaturityTier('optimal');
    store.setDomainLens('security');
    store.setInspectorTab('failure');
    store.setInspectorOpen(false);
    store.playSimulation();
    store.triggerFailure();

    useSystemForgeStore
      .getState()
      .openLesson('swe-cache-aside-fixture', 'swe-caching');

    const next = useSystemForgeStore.getState();
    expect(next.zoomLevel).toBe('lesson');
    expect(next.activeLessonId).toBe('swe-cache-aside-fixture');
    expect(next.activePillarId).toBe('swe-caching');
    expect(next.activeMaturityTier).toBe('good');
    expect(next.domainLens).toBe('all');
    expect(next.activeInspectorTab).toBe('brief');
    expect(next.isInspectorOpen).toBe(true);
    expect(next.isPlaying).toBe(false);
    expect(next.currentStepIndex).toBe(-1);
    expect(next.isFailureActive).toBe(false);
    expect(next.visitedLessonIds).toContain('swe-cache-aside-fixture');

    next.toggleLessonComplete('swe-cache-aside-fixture');
    expect(useSystemForgeStore.getState().completedLessonIds).toContain(
      'swe-cache-aside-fixture'
    );
    useSystemForgeStore
      .getState()
      .toggleLessonComplete('swe-cache-aside-fixture');
    expect(useSystemForgeStore.getState().completedLessonIds).not.toContain(
      'swe-cache-aside-fixture'
    );
  });
});

describe('Tier-Aware Failure & Simulation Across All 129 Lessons x 4 Tiers', () => {
  it('triggers valid failures and step animations on Bad, Basic, Good, and Optimal across all 129 real curriculum lessons', () => {
    const tiers = ['bad', 'basic', 'good', 'optimal'] as const;
    expect(ALL_LESSONS.length).toBe(129);

    for (const lesson of ALL_LESSONS) {
      for (const tier of tiers) {
        const topology = resolveLessonTopology(lesson, tier);
        const nodeIds = new Set(topology.nodes.map((n) => n.id));
        const edgeIds = new Set(topology.edges.map((e) => e.id));

        const failure = resolveTierFailure(lesson, tier, topology);
        expect(
          failure.brokenNodeIds.length,
          `${lesson.id} [${tier}] must have >= 1 broken node`,
        ).toBeGreaterThanOrEqual(1);
        for (const nid of failure.brokenNodeIds) {
          expect(nodeIds.has(nid)).toBe(true);
        }
        for (const eid of failure.affectedEdgeIds) {
          expect(edgeIds.has(eid)).toBe(true);
        }
        if (tier === 'bad') {
          expect(failure.severity).toBe('catastrophic');
        } else if (tier === 'optimal') {
          expect(failure.severity).toBe('resilient');
          expect(failure.healthyFailoverNodeIds.length).toBeGreaterThanOrEqual(1);
        }

        const simStep0 = computeTierSimulationState(
          lesson,
          tier,
          topology,
          0,
          false,
        );
        expect(
          simStep0.activeNodeIds.length,
          `${lesson.id} [${tier}] step 0 must illuminate >= 1 active node`,
        ).toBeGreaterThanOrEqual(1);
      }
    }
  });
});

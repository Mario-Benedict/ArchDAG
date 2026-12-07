export type TrackId = 'swe' | 'network' | 'cloud' | 'data' | 'security' | 'ai';
export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced' | 'enterprise';
export type MaturityTierKey = 'bad' | 'basic' | 'good' | 'optimal';

export type NodeCategory =
  | 'client'
  | 'network'
  | 'compute'
  | 'database'
  | 'queue'
  | 'cache'
  | 'security'
  | 'ai'
  | 'observability';

export type ZoomLevel = 'macro' | 'pillar' | 'lesson';
export type WorkspaceView = 'hub' | 'track' | 'merges' | 'graph';
export type DomainLens = 'all' | TrackId;
export type InspectorTab = 'brief' | 'maturity' | 'decisions' | 'failure';

export interface DiagramNodeSpec {
  id: string;
  label: string;
  sublabel?: string;
  category: NodeCategory;
  tracks: TrackId[];
  position: { x: number; y: number };
  specs?: Record<string, string>; // e.g., { Protocol: "gRPC", SLA: "99.99%" }
}

export interface DiagramEdgeSpec {
  id: string;
  source: string;
  target: string;
  label?: string;
  protocol?: string;
  tracks: TrackId[];
  animated?: boolean;
}

export interface SimulationStep {
  stepNumber: number;
  title: string;
  activeNodeIds: string[];
  activeEdgeIds: string[];
  packetLabel: string;
  explanation: string;
  latencyDeltaMs?: number;
}

export interface FailureScenario {
  id: string;
  triggerLabel: string; // e.g., "Simulate Primary DB Outage"
  brokenNodeIds: string[];
  affectedEdgeIds: string[];
  rootCause: string;
  cascadingImpact: string;
  mitigationHint: string;
}

export interface MaturityTierSpec {
  tier: MaturityTierKey;
  title: string;
  architectureSummary: string;
  metrics: {
    latency: string; // e.g., "p99 ~12ms"
    reliability: string; // e.g., "99.99% (Multi-AZ)"
    complexity: 'Low' | 'Medium' | 'High' | 'Very High';
    infraCost: '$' | '$$' | '$$$' | '$$$$';
  };
  pros: string[];
  cons: string[];
  // Topology overrides when switching from baseline diagram
  overrideNodes?: DiagramNodeSpec[];
  overrideEdges?: DiagramEdgeSpec[];
}

export interface UseCaseDecision {
  scenario: string;
  verdict: 'use' | 'avoid';
  reasoning: string;
}

export interface InteractiveLesson {
  id: string;
  pillarId: string;
  track: TrackId;
  secondaryTracks?: TrackId[]; // Populated for Cross-Track Merge Nodes
  difficulty: DifficultyLevel;
  order: number;
  title: string;
  tagline: string;
  prerequisites: string[]; // Lesson IDs
  concept: {
    patternName: string;
    problemStatement: string;
    howItWorks: string;
    keyEngineeringRules: string[];
  };
  baseDiagram: {
    nodes: DiagramNodeSpec[];
    edges: DiagramEdgeSpec[];
  };
  simulation: {
    normalFlow: SimulationStep[];
    failureScenario: FailureScenario;
  };
  maturityTiers: Record<MaturityTierKey, MaturityTierSpec>;
  whenToUse: UseCaseDecision[];
}

export interface TrackMetadata {
  id: TrackId;
  name: string;
  shortName: string;
  description: string;
  accentHex: string;
  bgTintClass: string;
  borderClass: string;
  textClass: string;
  ringClass: string;
}

export interface PillarSpec {
  id: string;
  track: TrackId;
  secondaryTracks?: TrackId[];
  isMergeNode?: boolean;
  title: string;
  subtitle: string;
  order: number;
  position: { x: number; y: number };
}

export interface MacroGraphEdge {
  id: string;
  source: string;
  target: string;
  label?: string;
  tracks: TrackId[];
}

export interface SandboxOverlay {
  lessonId: string;
  addedNodes: DiagramNodeSpec[];
  addedEdges: DiagramEdgeSpec[];
  movedPositions: Record<string, { x: number; y: number }>;
  removedNodeIds: string[];
}

import type {
  MacroGraphEdge,
  PillarSpec,
  TrackId,
  TrackMetadata,
} from '@/types/curriculum';

export const TRACK_ORDER: TrackId[] = [
  'swe',
  'network',
  'cloud',
  'data',
  'security',
  'ai',
];

export const TRACKS: Record<TrackId, TrackMetadata> = {
  swe: {
    id: 'swe',
    name: 'Software Engineering',
    shortName: 'Software Eng',
    description:
      'Backend APIs, storage engine internals, multi-tier caching, microservices, event streaming, and distributed consensus.',
    accentHex: '#3B82F6',
    bgTintClass: 'bg-blue-50',
    borderClass: 'border-blue-200',
    textClass: 'text-blue-700',
    ringClass: 'ring-blue-500/30',
  },
  network: {
    id: 'network',
    name: 'Network Engineering',
    shortName: 'Network Eng',
    description:
      'CIDR addressing, switching, campus redundancy, OSPF and WireGuard tunnels, carrier BGP Anycast, and QUIC transport.',
    accentHex: '#06B6D4',
    bgTintClass: 'bg-cyan-50',
    borderClass: 'border-cyan-200',
    textClass: 'text-cyan-800',
    ringClass: 'ring-cyan-500/30',
  },
  cloud: {
    id: 'cloud',
    name: 'Cloud & SRE',
    shortName: 'Cloud & SRE',
    description:
      'VPC networking, Kubernetes internals, Envoy/eBPF service meshes, chaos resilience, and SLO-driven observability.',
    accentHex: '#8B5CF6',
    bgTintClass: 'bg-violet-50',
    borderClass: 'border-violet-200',
    textClass: 'text-violet-700',
    ringClass: 'ring-violet-500/30',
  },
  data: {
    id: 'data',
    name: 'Data Engineering',
    shortName: 'Data Eng',
    description:
      'Columnar storage, idempotent batch DAGs, Debezium CDC streaming, Apache Iceberg lakehouses, and analytical serving.',
    accentHex: '#F59E0B',
    bgTintClass: 'bg-amber-50',
    borderClass: 'border-amber-200',
    textClass: 'text-amber-800',
    ringClass: 'ring-amber-500/30',
  },
  security: {
    id: 'security',
    name: 'Security Engineering',
    shortName: 'Security Eng',
    description:
      'OAuth 2.1 tokens, Zanzibar ReBAC, SPIFFE zero-trust mTLS, envelope encryption, perimeter WAF, and AI security.',
    accentHex: '#F43F5E',
    bgTintClass: 'bg-rose-50',
    borderClass: 'border-rose-200',
    textClass: 'text-rose-700',
    ringClass: 'ring-rose-500/30',
  },
  ai: {
    id: 'ai',
    name: 'AI & Agentic Engineering',
    shortName: 'AI & Agentic',
    description:
      'LLM inference mechanics, hybrid RAG, agent harnesses, multi-agent state graphs, guardrails, and production EvalOps.',
    accentHex: '#10B981',
    bgTintClass: 'bg-emerald-50',
    borderClass: 'border-emerald-200',
    textClass: 'text-emerald-700',
    ringClass: 'ring-emerald-500/30',
  },
};

const COL_X = {
  c0: 80,
  c1: 420,
  c2: 760,
  c3: 1100,
  c4: 1440,
  c5: 1780,
  merge: 2180,
  capstone: 2600,
} as const;

const ROW_Y = {
  swe: 80,
  network: 300,
  cloud: 520,
  data: 740,
  security: 960,
  ai: 1180,
} as const;

export const PILLARS: PillarSpec[] = [
  // =========================================================================
  // Track 1: Software Engineering (6 pillars)
  // =========================================================================
  {
    id: 'swe-api-comm',
    track: 'swe',
    title: 'API & Communication Paradigms',
    subtitle: 'REST, GraphQL, gRPC, WebSockets, SSE & API Gateways',
    order: 1,
    position: { x: COL_X.c0, y: ROW_Y.swe },
  },
  {
    id: 'swe-db-internals',
    track: 'swe',
    title: 'Database Internals & Scaling',
    subtitle: 'B+ Trees, LSM-Trees, WAL, Pooling, Replicas & Sharding',
    order: 2,
    position: { x: COL_X.c1, y: ROW_Y.swe },
  },
  {
    id: 'swe-caching',
    track: 'swe',
    title: 'Caching & High-Throughput Patterns',
    subtitle: 'Cache-Aside, Write-Through, Stampede Mitigation & Multi-Tier',
    order: 3,
    position: { x: COL_X.c2, y: ROW_Y.swe },
  },
  {
    id: 'swe-microservices',
    track: 'swe',
    title: 'Microservices & Distributed Transactions',
    subtitle: 'Domain Boundaries, Transactional Outbox, Sagas & Locks',
    order: 4,
    position: { x: COL_X.c3, y: ROW_Y.swe },
  },
  {
    id: 'swe-event-streaming',
    track: 'swe',
    title: 'Event-Driven & Streaming Systems',
    subtitle: 'Queues vs. Kafka Logs, Exactly-Once, DLQs & Backpressure',
    order: 5,
    position: { x: COL_X.c4, y: ROW_Y.swe },
  },
  {
    id: 'swe-consensus',
    track: 'swe',
    title: 'Distributed Consensus & High Concurrency',
    subtitle: 'Event Loops, Quorums, Raft Replication & Cell Isolation',
    order: 6,
    position: { x: COL_X.c5, y: ROW_Y.swe },
  },

  // =========================================================================
  // Track 2: Network Engineering (5 pillars)
  // =========================================================================
  {
    id: 'net-addressing',
    track: 'network',
    title: 'Addressing, Subnetting & Switching',
    subtitle: 'CIDR Dual-Stack, L2 MAC/ARP, 802.1Q VLANs & RSTP',
    order: 1,
    position: { x: COL_X.c0, y: ROW_Y.network },
  },
  {
    id: 'net-redundancy',
    track: 'network',
    title: 'Campus & Branch Redundancy',
    subtitle: 'HSRP/VRRP/GLBP, LACP, Spine-Leaf & Multi-ISP Failover',
    order: 2,
    position: { x: COL_X.c1, y: ROW_Y.network },
  },
  {
    id: 'net-routing',
    track: 'network',
    title: 'Dynamic Interior Routing & Tunnels',
    subtitle: 'OSPF Areas/LSAs, IPSec IKEv2, WireGuard Mesh & SD-WAN',
    order: 3,
    position: { x: COL_X.c2, y: ROW_Y.network },
  },
  {
    id: 'net-carrier-edge',
    track: 'network',
    title: 'Carrier-Scale Routing & Edge Delivery',
    subtitle: 'BGP-4 Policy, RPKI, Anycast DNS, CDN POPs & Direct Connect',
    order: 4,
    position: { x: COL_X.c3, y: ROW_Y.network },
  },
  {
    id: 'net-transport',
    track: 'network',
    title: 'Transport Protocol Internals',
    subtitle: 'TCP Handshake, CUBIC vs. BBR, HoL Blocking & QUIC/HTTP3',
    order: 5,
    position: { x: COL_X.c4, y: ROW_Y.network },
  },

  // =========================================================================
  // Track 3: Cloud Engineering & SRE (5 pillars)
  // =========================================================================
  {
    id: 'cloud-primitives',
    track: 'cloud',
    title: 'Cloud Networking & Compute Primitives',
    subtitle: 'Containers, VPC Subnets, Transit Gateway, PrivateLink & IaC',
    order: 1,
    position: { x: COL_X.c0, y: ROW_Y.cloud },
  },
  {
    id: 'cloud-k8s',
    track: 'cloud',
    title: 'Kubernetes & Container Orchestration',
    subtitle: 'Control Plane, etcd, Cilium eBPF CNI, HPA/KEDA & PDBs',
    order: 2,
    position: { x: COL_X.c1, y: ROW_Y.cloud },
  },
  {
    id: 'cloud-mesh',
    track: 'cloud',
    title: 'Service Mesh & Progressive Delivery',
    subtitle: 'Envoy vs. eBPF Mesh, Canary Shifting & Metric-Gated Rollbacks',
    order: 3,
    position: { x: COL_X.c2, y: ROW_Y.cloud },
  },
  {
    id: 'cloud-resilience',
    track: 'cloud',
    title: 'Resilience Engineering & Chaos',
    subtitle: 'Jittered Retries, Circuit Breakers, Bulkheads & Multi-Region',
    order: 4,
    position: { x: COL_X.c3, y: ROW_Y.cloud },
  },
  {
    id: 'cloud-observability',
    track: 'cloud',
    title: 'Observability & Incident Automation',
    subtitle: 'OTel Traces, Tail Sampling, SLO Burn Rates & Dead Man Switches',
    order: 5,
    position: { x: COL_X.c4, y: ROW_Y.cloud },
  },

  // =========================================================================
  // Track 4: Data Engineering (5 pillars)
  // =========================================================================
  {
    id: 'data-storage',
    track: 'data',
    title: 'Storage Engines & Data Modeling',
    subtitle: 'OLTP vs. Parquet/Arrow OLAP, Star Schemas & SCD Type 2',
    order: 1,
    position: { x: COL_X.c0, y: ROW_Y.data },
  },
  {
    id: 'data-batch',
    track: 'data',
    title: 'Batch Orchestration & Pipeline Reliability',
    subtitle: 'ETL vs. ELT, Airflow/Dagster DAGs, Idempotency & Backfills',
    order: 2,
    position: { x: COL_X.c1, y: ROW_Y.data },
  },
  {
    id: 'data-streaming',
    track: 'data',
    title: 'Real-Time Streaming & CDC',
    subtitle: 'Debezium Binlog CDC, Event Time, Watermarks & Stateful Joins',
    order: 3,
    position: { x: COL_X.c2, y: ROW_Y.data },
  },
  {
    id: 'data-lakehouse',
    track: 'data',
    title: 'Modern Data Lakehouses & Governance',
    subtitle: 'Iceberg/Delta ACID, Medallion Layers, Contracts & Lineage',
    order: 4,
    position: { x: COL_X.c3, y: ROW_Y.data },
  },
  {
    id: 'data-serving',
    track: 'data',
    title: 'Analytical Serving & Feature Stores',
    subtitle: 'OLAP Serving Engines, Materialized Views & Real-Time Features',
    order: 5,
    position: { x: COL_X.c4, y: ROW_Y.data },
  },

  // =========================================================================
  // Track 5: Security Engineering (5 pillars)
  // =========================================================================
  {
    id: 'sec-identity',
    track: 'security',
    title: 'Identity, AuthN & Token Architecture',
    subtitle: 'Argon2id, Passkeys, OAuth 2.1 + PKCE, OIDC & JWKS Rotation',
    order: 1,
    position: { x: COL_X.c0, y: ROW_Y.security },
  },
  {
    id: 'sec-authz',
    track: 'security',
    title: 'Authorization Models & Policy Engines',
    subtitle: 'RBAC, ABAC, Zanzibar ReBAC & OPA/Cedar Policy-as-Code',
    order: 2,
    position: { x: COL_X.c1, y: ROW_Y.security },
  },
  {
    id: 'sec-zerotrust',
    track: 'security',
    title: 'Zero-Trust & Workload Identity',
    subtitle: 'ZTA Architecture, SPIFFE/SPIRE mTLS & Micro-Segmentation',
    order: 3,
    position: { x: COL_X.c2, y: ROW_Y.security },
  },
  {
    id: 'sec-crypto',
    track: 'security',
    title: 'Cryptography & Secrets Management',
    subtitle: 'AES-GCM, Envelope Encryption, KMS/HSM & Dynamic Vault Creds',
    order: 4,
    position: { x: COL_X.c3, y: ROW_Y.security },
  },
  {
    id: 'sec-perimeter-ai',
    track: 'security',
    title: 'Perimeter Defense & AI Security',
    subtitle: 'DDoS/WAF, SLSA Supply Chain, Prompt Firewalls & RAG ACLs',
    order: 5,
    position: { x: COL_X.c4, y: ROW_Y.security },
  },

  // =========================================================================
  // Track 6: AI & Agentic Engineering (5 pillars)
  // =========================================================================
  {
    id: 'ai-inference',
    track: 'ai',
    title: 'LLM Foundations & Inference Mechanics',
    subtitle: 'KV-Cache, TTFT vs. TPOT, Structured Outputs & Semantic Cache',
    order: 1,
    position: { x: COL_X.c0, y: ROW_Y.ai },
  },
  {
    id: 'ai-rag',
    track: 'ai',
    title: 'Production RAG & Retrieval Engineering',
    subtitle: 'Hierarchical Chunking, HNSW/IVF-PQ, Hybrid RRF & Reranking',
    order: 2,
    position: { x: COL_X.c1, y: ROW_Y.ai },
  },
  {
    id: 'ai-harness',
    track: 'ai',
    title: 'Agentic Loops & Runtime Harnesses',
    subtitle: 'ReAct/Plan-Execute, Sandboxes, Step Budgets & Checkpointing',
    order: 3,
    position: { x: COL_X.c2, y: ROW_Y.ai },
  },
  {
    id: 'ai-graph-routing',
    track: 'ai',
    title: 'Graph Engineering & Multi-Agent Routing',
    subtitle: 'State Graphs, Supervisor-Worker, Map-Reduce & HITL Gates',
    order: 4,
    position: { x: COL_X.c3, y: ROW_Y.ai },
  },
  {
    id: 'ai-evalops',
    track: 'ai',
    title: 'Memory Systems, Guardrails & EvalOps',
    subtitle: 'Agent Memory, Groundedness Guardrails & Automated Eval Suites',
    order: 5,
    position: { x: COL_X.c4, y: ROW_Y.ai },
  },

  // =========================================================================
  // Cross-Track Merge Nodes (4 convergence intersections)
  // =========================================================================
  {
    id: 'merge-zt-microservices',
    track: 'swe',
    secondaryTracks: ['security'],
    isMergeNode: true,
    title: 'Zero-Trust Microservices Auth',
    subtitle: 'API Gateway JWT Validation, SPIFFE mTLS & Zanzibar ReBAC',
    order: 7,
    position: { x: COL_X.merge, y: 200 },
  },
  {
    id: 'merge-hybrid-cloud',
    track: 'cloud',
    secondaryTracks: ['network', 'security'],
    isMergeNode: true,
    title: 'Enterprise Multi-Region Hybrid Cloud',
    subtitle: 'BGP Anycast, VPC Transit Gateway, WAF/DDoS & mTLS Mesh',
    order: 6,
    position: { x: COL_X.merge, y: 620 },
  },
  {
    id: 'merge-realtime-rag',
    track: 'ai',
    secondaryTracks: ['swe', 'data'],
    isMergeNode: true,
    title: 'Real-Time Event-Driven RAG & Agent Pipeline',
    subtitle: 'Postgres CDC, Kafka, Embedding Stream, Hybrid Vector & Agent',
    order: 6,
    position: { x: COL_X.merge, y: 1040 },
  },
  {
    id: 'merge-ai-copilot',
    track: 'ai',
    secondaryTracks: ['swe', 'network', 'cloud', 'data', 'security'],
    isMergeNode: true,
    title: 'Global Enterprise AI Financial Copilot',
    subtitle: 'All-Track Capstone Lab: Bad → Basic → Good → Optimal Full Stack',
    order: 7,
    position: { x: COL_X.capstone, y: 620 },
  },
];

export const MACRO_EDGES: MacroGraphEdge[] = [
  // Track 1: Software Engineering sequential progression
  {
    id: 'me-swe-1-2',
    source: 'swe-api-comm',
    target: 'swe-db-internals',
    tracks: ['swe'],
  },
  {
    id: 'me-swe-2-3',
    source: 'swe-db-internals',
    target: 'swe-caching',
    tracks: ['swe'],
  },
  {
    id: 'me-swe-3-4',
    source: 'swe-caching',
    target: 'swe-microservices',
    tracks: ['swe'],
  },
  {
    id: 'me-swe-4-5',
    source: 'swe-microservices',
    target: 'swe-event-streaming',
    tracks: ['swe'],
  },
  {
    id: 'me-swe-5-6',
    source: 'swe-event-streaming',
    target: 'swe-consensus',
    tracks: ['swe'],
  },

  // Track 2: Network Engineering sequential progression
  {
    id: 'me-net-1-2',
    source: 'net-addressing',
    target: 'net-redundancy',
    tracks: ['network'],
  },
  {
    id: 'me-net-2-3',
    source: 'net-redundancy',
    target: 'net-routing',
    tracks: ['network'],
  },
  {
    id: 'me-net-3-4',
    source: 'net-routing',
    target: 'net-carrier-edge',
    tracks: ['network'],
  },
  {
    id: 'me-net-4-5',
    source: 'net-carrier-edge',
    target: 'net-transport',
    tracks: ['network'],
  },

  // Track 3: Cloud & SRE sequential progression
  {
    id: 'me-cloud-1-2',
    source: 'cloud-primitives',
    target: 'cloud-k8s',
    tracks: ['cloud'],
  },
  {
    id: 'me-cloud-2-3',
    source: 'cloud-k8s',
    target: 'cloud-mesh',
    tracks: ['cloud'],
  },
  {
    id: 'me-cloud-3-4',
    source: 'cloud-mesh',
    target: 'cloud-resilience',
    tracks: ['cloud'],
  },
  {
    id: 'me-cloud-4-5',
    source: 'cloud-resilience',
    target: 'cloud-observability',
    tracks: ['cloud'],
  },

  // Track 4: Data Engineering sequential progression
  {
    id: 'me-data-1-2',
    source: 'data-storage',
    target: 'data-batch',
    tracks: ['data'],
  },
  {
    id: 'me-data-2-3',
    source: 'data-batch',
    target: 'data-streaming',
    tracks: ['data'],
  },
  {
    id: 'me-data-3-4',
    source: 'data-streaming',
    target: 'data-lakehouse',
    tracks: ['data'],
  },
  {
    id: 'me-data-4-5',
    source: 'data-lakehouse',
    target: 'data-serving',
    tracks: ['data'],
  },

  // Track 5: Security Engineering sequential progression
  {
    id: 'me-sec-1-2',
    source: 'sec-identity',
    target: 'sec-authz',
    tracks: ['security'],
  },
  {
    id: 'me-sec-2-3',
    source: 'sec-authz',
    target: 'sec-zerotrust',
    tracks: ['security'],
  },
  {
    id: 'me-sec-3-4',
    source: 'sec-zerotrust',
    target: 'sec-crypto',
    tracks: ['security'],
  },
  {
    id: 'me-sec-4-5',
    source: 'sec-crypto',
    target: 'sec-perimeter-ai',
    tracks: ['security'],
  },

  // Track 6: AI & Agentic Engineering sequential progression
  {
    id: 'me-ai-1-2',
    source: 'ai-inference',
    target: 'ai-rag',
    tracks: ['ai'],
  },
  {
    id: 'me-ai-2-3',
    source: 'ai-rag',
    target: 'ai-harness',
    tracks: ['ai'],
  },
  {
    id: 'me-ai-3-4',
    source: 'ai-harness',
    target: 'ai-graph-routing',
    tracks: ['ai'],
  },
  {
    id: 'me-ai-4-5',
    source: 'ai-graph-routing',
    target: 'ai-evalops',
    tracks: ['ai'],
  },

  // Convergence -> Merge 1: Zero-Trust Microservices Auth
  {
    id: 'me-merge1-swe-micro',
    source: 'swe-microservices',
    target: 'merge-zt-microservices',
    label: 'Service Mesh',
    tracks: ['swe', 'security'],
  },
  {
    id: 'me-merge1-sec-id',
    source: 'sec-identity',
    target: 'merge-zt-microservices',
    label: 'OIDC / JWT',
    tracks: ['security', 'swe'],
  },
  {
    id: 'me-merge1-sec-authz',
    source: 'sec-authz',
    target: 'merge-zt-microservices',
    label: 'ReBAC',
    tracks: ['security', 'swe'],
  },
  {
    id: 'me-merge1-sec-zt',
    source: 'sec-zerotrust',
    target: 'merge-zt-microservices',
    label: 'SPIFFE mTLS',
    tracks: ['security', 'swe'],
  },

  // Convergence -> Merge 2: Enterprise Multi-Region Hybrid Cloud
  {
    id: 'me-merge2-net-edge',
    source: 'net-carrier-edge',
    target: 'merge-hybrid-cloud',
    label: 'BGP Anycast',
    tracks: ['network', 'cloud'],
  },
  {
    id: 'me-merge2-cloud-prim',
    source: 'cloud-primitives',
    target: 'merge-hybrid-cloud',
    label: 'Transit VPC',
    tracks: ['cloud', 'network'],
  },
  {
    id: 'me-merge2-cloud-mesh',
    source: 'cloud-mesh',
    target: 'merge-hybrid-cloud',
    label: 'Multi-Region Mesh',
    tracks: ['cloud', 'security'],
  },
  {
    id: 'me-merge2-sec-perim',
    source: 'sec-perimeter-ai',
    target: 'merge-hybrid-cloud',
    label: 'WAF / DDoS',
    tracks: ['security', 'cloud'],
  },

  // Convergence -> Merge 3: Real-Time Event-Driven RAG & Agent Pipeline
  {
    id: 'me-merge3-swe-stream',
    source: 'swe-event-streaming',
    target: 'merge-realtime-rag',
    label: 'Kafka Backbone',
    tracks: ['swe', 'ai'],
  },
  {
    id: 'me-merge3-data-cdc',
    source: 'data-streaming',
    target: 'merge-realtime-rag',
    label: 'Debezium CDC',
    tracks: ['data', 'ai'],
  },
  {
    id: 'me-merge3-ai-rag',
    source: 'ai-rag',
    target: 'merge-realtime-rag',
    label: 'Hybrid Vector',
    tracks: ['ai', 'data'],
  },
  {
    id: 'me-merge3-ai-harness',
    source: 'ai-harness',
    target: 'merge-realtime-rag',
    label: 'Agent Harness',
    tracks: ['ai', 'swe'],
  },

  // Convergence -> Merge 4: Global Enterprise AI Financial Copilot (Capstone)
  {
    id: 'me-merge4-zt',
    source: 'merge-zt-microservices',
    target: 'merge-ai-copilot',
    label: 'Zero-Trust Auth',
    tracks: ['swe', 'security', 'ai'],
  },
  {
    id: 'me-merge4-hybrid',
    source: 'merge-hybrid-cloud',
    target: 'merge-ai-copilot',
    label: 'Global Edge Cloud',
    tracks: ['network', 'cloud', 'security', 'ai'],
  },
  {
    id: 'me-merge4-rag',
    source: 'merge-realtime-rag',
    target: 'merge-ai-copilot',
    label: 'Live RAG Stream',
    tracks: ['swe', 'data', 'ai'],
  },
  {
    id: 'me-merge4-obs',
    source: 'cloud-observability',
    target: 'merge-ai-copilot',
    label: 'SLO Telemetry',
    tracks: ['cloud', 'ai'],
  },
  {
    id: 'me-merge4-evalops',
    source: 'ai-evalops',
    target: 'merge-ai-copilot',
    label: 'Guardrails & Evals',
    tracks: ['ai'],
  },
];

const PILLAR_MAP: ReadonlyMap<string, PillarSpec> = new Map(
  PILLARS.map((pillar) => [pillar.id, pillar])
);

export function getTrackMeta(track: TrackId): TrackMetadata {
  return TRACKS[track];
}

export function getPillarById(pillarId: string): PillarSpec | undefined {
  return PILLAR_MAP.get(pillarId);
}

export function getPillarsByTrack(
  track: TrackId,
  includeMerges = false
): PillarSpec[] {
  return PILLARS.filter((pillar) => {
    if (pillar.isMergeNode) {
      if (!includeMerges) {
        return false;
      }
      return (
        pillar.track === track ||
        (pillar.secondaryTracks?.includes(track) ?? false)
      );
    }
    return pillar.track === track;
  }).sort((a, b) => a.order - b.order);
}

export function getMergePillars(): PillarSpec[] {
  return PILLARS.filter((pillar) => pillar.isMergeNode === true);
}

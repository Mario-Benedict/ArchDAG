# ArchDAG Project Context & Engineering Guide

This file is the single source of truth for contributors and coding agents working on **ArchDAG**, an interactive multi-domain system architecture and live simulation platform. It combines the product specification, architecture rules, curriculum map, strict data contract, and Next.js 16 working notes in one place.

## 1. What ArchDAG Is

ArchDAG is a 100% static-first frontend application with a client-side simulation engine (zero backend, zero database, zero hosting cost). It helps computer science students and practicing engineers learn production system design by watching real architectures run, dragging real component shapes around, injecting failures, and comparing how naive designs evolve into resilient enterprise systems.

Instead of a static wiki or a single cluttered graph, ArchDAG models real engineering knowledge as a **Directed Acyclic Graph (DAG)** across **6 Engineering Tracks** that progress from beginner foundations to enterprise scale and converge at **4 Cross-Track Capstone Merge Labs**.

## 2. Product & UX Principles

1. **Bright, Warm Studio Aesthetic:**
   - Warm ivory/cream workspace (`#FAF6F0`), sunlit drafting canvas (`#FBF8F3`) with subtle sand dots, linen navigation panel (`#F5EFE6`), crisp white cards (`#FFFFFF`), warm espresso text (`#1E1915`), and amber accents.
   - Domain color accents:
     - `swe` (Software Engineering): `#3B82F6`
     - `network` (Network Engineering): `#06B6D4`
     - `cloud` (Cloud & SRE): `#8B5CF6`
     - `data` (Data Engineering): `#F59E0B`
     - `security` (Security Engineering): `#F43F5E`
     - `ai` (AI & Agentic Engineering): `#10B981`
2. **Real Architectural Shapes & Direct Manipulation:**
   - Components render with recognizable engineering silhouettes (`data-shape` in `src/components/canvas/SystemNode.tsx`) rather than plain rectangles: 3D cylindrical databases, horizontal message queue pipes, chamfered octagonal cache chips, heraldic security shields, network clouds, beveled AI hexagons, browser client windows, server rack chassis, and live telemetry monitors.
   - Every diagram shape is freely draggable out of the box (with a one-click Reset Layout action), and clicking any shape opens a rich **Component Detail Popup** (`src/components/canvas/NodeDetailPopup.tsx`) displaying its plain-English role, full specs, clickable neighbor links, participating simulation steps, and failure behavior.
3. **Separated, Intuitive Navigation (Never Mixed Into One Wall):**
   - A collapsible **Left Track Panel** (`TrackSidebarPanel.tsx`) lists all 6 tracks individually (with expandable pillars and 1-click lesson links), alongside separate entries for the **Curriculum Hub**, **Full Architecture Map (DAG)**, and **Cross-Track Capstones**.
   - Opening a lesson renders a cleanly separated, scrollable **4-Section Lesson Workspace** (`LessonWorkspace.tsx`):
     - **Section 01: Play & Drag Diagram:** Full-width real-shape diagram, `Bad -> Basic -> Good -> Optimal` tier switcher, Chaos Failure trigger, Edit & Share Sandbox mode, animated step-by-step packet playback, and clickable step cards.
     - **Section 02: Interactive Deep-Dive Walkthrough:** Placed immediately after the continuing simulation steps (`DeepDiveSimulator.tsx`), offering an interactive 4-chapter visual walkthrough (The Real Problem, Animated How It Works beats, Practical Rules checklist, and 4-Tier Failure Comparison) plus a toggle to Read Full Guide.
     - **Section 03: Maturity Comparison (`Bad -> Basic -> Good -> Optimal`):** Live topology swaps on the diagram, 4-metric scoreboard (Speed, Uptime, Effort to Run, Cloud Bill), Pros/Cons, and side-by-side comparison table.
     - **Section 04: Honest Decision Guide:** Concrete `When to Use` vs. `When NOT to Use / Overkill` scenarios.
4. **Tier-Aware Failures & Simulations Across Every Tier:**
   - `resolveTierFailure` and `computeTierSimulationState` in `src/lib/topology.ts` guarantee that triggering a failure or playing step-by-step animations works on **Bad**, **Basic**, **Good**, and **Optimal** across all 129 lessons, including catastrophic cascades on `Bad` and glowing emerald `FAILOVER OK` routes on `Optimal`.
5. **Humanized, Applied Technical Depth:**
   - Assume basic CS literacy (HTTP, SQL, data structures, OS processes) and skip academic fluff. Write like a practical senior engineer walking a teammate through a whiteboard diagram in clear, direct English.

## 3. Tech Stack & Framework Rules

- **Framework:** Next.js 16 (App Router, Turbopack, static prerendered client islands)
- **Language:** TypeScript 5.8+ with `strict: true`, `noUncheckedIndexedAccess: true`, and `exactOptionalPropertyTypes: true`
- **Canvas Engine:** `@xyflow/react` v13 (`@xyflow/react/style.css`). Always use v13 APIs (`NodeChangeset`, `EdgeChangeset`, `changes.applyTo(...)`, `useViewportStore`, `useNodesStore`, `useEdgesStore`, `NodeConnection`). Do not use deprecated v11/v12 `useStore`, `applyNodeChanges`, or `HandleConnection` APIs.
- **State Management:** Zustand v5 split into 4 slices (`graphSlice`, `simulationSlice`, `sandboxSlice`, and `localStorage`-persisted `progressSlice`) under `src/store/`.
- **Styling & Icons:** Tailwind CSS v4 (`@tailwindcss/postcss`), Framer Motion, Lucide React
- **Validation & URL Sharing:** Zod v3 (`src/lib/validation.ts` + `scripts/validate-graph.ts`) and `lz-string` (`src/lib/sandboxSerializer.ts`)
- **Testing:** Vitest (`tests/unit/engine.test.ts`) and Playwright (`tests/e2e/systemforge.spec.ts`)

### Next.js 16 Working Rules

- Next.js 16 includes breaking changes compared to older versions, so APIs, conventions, and configuration options may differ from prior assumptions. Check the installed guides under `node_modules/next/dist/docs/` before introducing new Next.js APIs or config flags, and respect deprecation notices.
- `next.config.ts` sets `experimental.turbopackPluginRuntimeStrategy: 'workerThreads'` so PostCSS and Turbopack builds work reliably inside restricted/sandboxed environments as well as standard local shells.
- If the installed Next.js CLI prints upgrade reminders during `next dev` or `next build` (part of `experimental.agentUpgrade`), follow them unless the user explicitly declines an upgrade.
- Note: running `next dev` may regenerate an `AGENTS.md` file automatically via `node_modules/next/dist/server/lib/generate-agent-files.js`. Keep `CONTEXT.md` as the primary project context document.

## 4. Curriculum Architecture (6 Tracks, 35 Pillars, 129 Lessons)

All curriculum files live under `src/data/tracks/*` and `src/data/merges/*` and are aggregated in `src/data/index.ts`. Macro DAG pillar coordinates and convergence edges live in `src/lib/tracks.ts`.

### Track 1: Software Engineering (`swe`, 6 pillars, 24 lessons)
- `swe-api-comm` (`src/data/tracks/swe/api-communication.ts`): REST idempotency, GraphQL federation & DataLoader, gRPC streaming & WebSockets/SSE, API Gateways & rate limiting.
- `swe-db-internals` (`src/data/tracks/swe/database-internals.ts`): B+ Trees vs. LSM-Trees & WAL, composite/covering indexes, PgBouncer & replica lag, horizontal sharding & NewSQL.
- `swe-caching` (`src/data/tracks/swe/caching-patterns.ts`): Cache-Aside/Write-Through/Write-Behind, invalidation & TTL jitter, Cache Stampede mitigation, L1 + L2 Redis Cluster.
- `swe-microservices` (`src/data/tracks/swe/microservices-tx.ts`): Modular Monolith vs. Microservices, Transactional Outbox & CDC relay, Saga orchestration/choreography, distributed locks & fencing tokens.
- `swe-event-streaming` (`src/data/tracks/swe/event-streaming.ts`): Queues vs. Kafka logs, consumer group rebalancing, at-least-once vs. exactly-once semantics, DLQs & backpressure.
- `swe-consensus` (`src/data/tracks/swe/distributed-consensus.ts`): Event loops vs. threads vs. actors, Quorum math (`R + W > N`), Raft leader election & log replication, Cell-Based Architecture & load shedding.

### Track 2: Network Engineering (`network`, 5 pillars, 20 lessons)
- `net-addressing` (`src/data/tracks/network/addressing-switching.ts`): CIDR & IPv4/IPv6 dual-stack, L2 MAC/ARP & 802.1Q VLANs, STP/RSTP, L3 inter-VLAN routing & ACLs.
- `net-redundancy` (`src/data/tracks/network/campus-redundancy.ts`): HSRP/VRRP/GLBP, LACP/MLAG, Spine-Leaf Clos fabrics, dual-homed multi-ISP failover & IP SLA.
- `net-routing` (`src/data/tracks/network/interior-routing.ts`): Static vs. OSPF areas/LSAs, BFD fast convergence & ECMP, IPSec IKEv2 vs. WireGuard mesh, SD-WAN steering.
- `net-carrier-edge` (`src/data/tracks/network/carrier-edge.ts`): BGP-4 policy attributes, route filtering & RPKI, Anycast DNS & BGP, CDN edge POPs & Direct Connect.
- `net-transport` (`src/data/tracks/network/transport-internals.ts`): TCP 3-way handshake & sliding window, CUBIC vs. Google BBR, HTTP/2 & TCP HoL blocking, QUIC & HTTP/3.

### Track 3: Cloud Engineering & SRE (`cloud`, 5 pillars, 21 lessons)
- `cloud-primitives` (`src/data/tracks/cloud/cloud-primitives.ts`): VMs vs. Linux containers, Enterprise VPC subnets & NAT, Transit Gateways & PrivateLink, immutable infra & Terraform state locking.
- `cloud-k8s` (`src/data/tracks/cloud/kubernetes.ts`): Control plane & etcd internals, CNI eBPF pod networking, Ingress & Gateway API, HPA/VPA/KEDA & PDBs.
- `cloud-mesh` (`src/data/tracks/cloud/service-mesh.ts`): Envoy sidecar vs. sidecarless eBPF mesh, traffic shifting & retry budgets, Blue/Green & Canary rollbacks, Shadow launches.
- `cloud-resilience` (`src/data/tracks/cloud/resilience-chaos.ts`): Timeouts & jittered backoff, Circuit Breakers & Bulkheads, Active-Passive vs. Active-Active multi-region failover, Chaos GameDays.
- `cloud-observability` (`src/data/tracks/cloud/observability.ts`): 5-stage Observability deep dive covering structured logs/Prometheus/OTel, Head vs. Tail sampling & cardinality control, Multi-Window Multi-Burn-Rate SLO alerting, Dead Man's Switch & silent failure detection, and closed-loop auto-remediation guardrails.

### Track 4: Data Engineering (`data`, 5 pillars, 20 lessons)
- `data-storage` (`src/data/tracks/data/storage-modeling.ts`): OLTP row vs. Parquet/Arrow columnar OLAP, Star/Snowflake schemas, SCD Type 2, partitioning & clustering keys.
- `data-batch` (`src/data/tracks/data/batch-orchestration.ts`): ETL vs. ELT, Airflow/Dagster DAG scheduling, idempotent backfilling, Write-Audit-Publish data quality gates.
- `data-streaming` (`src/data/tracks/data/realtime-cdc.ts`): Debezium WAL/Binlog CDC, Event Time vs. Processing Time & watermarks, Tumbling/Sliding/Session windows, RocksDB stateful joins & checkpointing.
- `data-lakehouse` (`src/data/tracks/data/lakehouse-governance.ts`): Iceberg/Delta ACID lakehouses, compaction & time travel, Medallion Bronze/Silver/Gold layers, Data Contracts & Data Mesh.
- `data-serving` (`src/data/tracks/data/query-serving.ts`): Distributed MPP engines (Trino/Presto), real-time OLAP serving (ClickHouse/Pinot), Semantic Metric Layers, Lakehouse FinOps.

### Track 5: Security Engineering (`security`, 5 pillars, 20 lessons)
- `sec-identity` (`src/data/tracks/security/identity-auth.ts`): Argon2id & WebAuthn Passkeys, OAuth 2.1 + PKCE & OIDC, EdDSA/RS256 JWTs & JWKS rotation, secure session cookies vs. XSS/CSRF.
- `sec-authz` (`src/data/tracks/security/authorization.ts`): RBAC, ABAC, Google Zanzibar ReBAC tuples, OPA/Cedar Policy-as-Code.
- `sec-zerotrust` (`src/data/tracks/security/zero-trust.ts`): Zero-Trust Architecture, SPIFFE/SPIRE workload identity, mTLS automated cert rotation, micro-segmentation & egress filtering.
- `sec-crypto` (`src/data/tracks/security/crypto-secrets.ts`): AES-256-GCM vs. ECC/RSA & TLS 1.3, Envelope Encryption & KMS/HSM, Vault dynamic DB credentials, zero-downtime secret rotation.
- `sec-perimeter-ai` (`src/data/tracks/security/perimeter-ai-sec.ts`): L3/L4 DDoS scrubbing vs. L7 WAF, SBOM/SLSA/Cosign supply-chain security, prompt injection firewalls & PII gateways, tool sandboxing & document-level RAG ACLs.

### Track 6: AI & Agentic Engineering (`ai`, 5 pillars, 20 lessons)
- `ai-inference` (`src/data/tracks/ai/llm-inference.ts`): Tokenization & KV-Cache mechanics, TTFT vs. TPOT & continuous batching, JSON Schema constrained decoding, frontier/SLM routing & semantic caching.
- `ai-rag` (`src/data/tracks/ai/production-rag.ts`): Hierarchical & semantic chunking, HNSW vs. IVF-PQ vector indexing, Hybrid Search (Dense + BM25 + RRF), Cross-Encoder reranking & metadata pre-filtering.
- `ai-harness` (`src/data/tracks/ai/agent-harness.ts`): ReAct, Plan-and-Execute & Reflection loops, deterministic state-machine harnesses & tool schemas, sandboxes & step-budget circuit breakers, context compaction & checkpoint resume.
- `ai-graph-routing` (`src/data/tracks/ai/graph-routing.ts`): Cyclic/acyclic state graphs & reducers, semantic intent routers & supervisor-worker trees, map-reduce sub-agents & swarm handoffs, Human-in-the-Loop (HITL) interrupt gates.
- `ai-evalops` (`src/data/tracks/ai/memory-evalops.ts`): Working/episodic/semantic/procedural agent memory, groundedness & PII guardrails, automated eval pipelines & LLM-as-a-Judge trajectory scoring, token FinOps & AI observability.

### Cross-Track Merge Nodes (`src/data/merges/*`, 4 pillars, 4 capstones)
- `merge-1-zt-microservices` (`swe` + `security`): Zero-Trust Microservices Auth
- `merge-2-hybrid-cloud` (`cloud` + `network` + `security`): Enterprise Multi-Region Hybrid Cloud
- `merge-3-realtime-rag` (`ai` + `swe` + `data`): Real-Time Event-Driven RAG & Agent Pipeline
- `merge-4-ai-copilot` (All 6 tracks): Global Enterprise AI Financial Copilot

## 5. Strict TypeScript Data Schema (`src/types/curriculum.ts`)

Every lesson file must conform strictly to `InteractiveLesson` (never assign `undefined` explicitly to optional fields because `exactOptionalPropertyTypes` is enabled):

```typescript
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

export interface DiagramNodeSpec {
  id: string;
  label: string;
  sublabel?: string;
  category: NodeCategory;
  tracks: TrackId[];
  position: { x: number; y: number };
  specs?: Record<string, string>;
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
  triggerLabel: string;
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
    latency: string;
    reliability: string;
    complexity: 'Low' | 'Medium' | 'High' | 'Very High';
    infraCost: '$' | '$$' | '$$$' | '$$$$';
  };
  pros: string[];
  cons: string[];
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
  secondaryTracks?: TrackId[];
  difficulty: DifficultyLevel;
  order: number;
  title: string;
  tagline: string;
  prerequisites: string[];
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
```

## 6. Verification & Zero-Bug Acceptance Checklist

Before finishing any feature or curriculum update, run and pass all five checks:

1. `npm run validate:graph`: Validates every pillar, macro edge, lesson, node, edge, prerequisite DAG (zero cycles), simulation reference, and all 4 maturity tiers via Zod.
2. `npm run typecheck`: Runs `tsc --noEmit` with zero errors.
3. `npm run test`: Runs Vitest unit tests (`tests/unit/engine.test.ts`), covering simulation progression, all 129 x 4 tier failure/simulation combinations, maturity diffs, Zod integrity checks, and `lz-string` URL round-trips.
4. `npm run build`: Runs prebuild validation and builds the static Next.js 16 production bundle with zero warnings.
5. `npm run test:e2e`: Runs Playwright Chromium E2E tests (`tests/e2e/systemforge.spec.ts`) verifying the Hub, Left Track Panel, real shapes, clickable node popups, dragging + Reset Layout, step animations, all-tier chaos failures, Interactive Deep-Dive Walkthrough, Sandbox editing, Macro DAG + Pillar Sub-Tree, Command Palette, and zero console/page errors.

## 7. Adding More Lessons Modularly

To add new lessons to any track:
1. Append new `InteractiveLesson` entries to the target file under `src/data/tracks/<track>/<pillar>.ts` following `src/types/curriculum.ts` (if overriding topology in a maturity tier, provide both `overrideNodes` and `overrideEdges` together so zero edges dangle).
2. Run `npm run validate:graph && npm run typecheck && npm run test`.

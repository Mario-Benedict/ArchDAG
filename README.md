# ArchDAG

ArchDAG is an interactive system architecture studio where you learn how production systems actually work by dragging real component shapes, stepping through live animated packet flows, breaking architectures on purpose, and comparing how designs evolve from fragile prototypes to resilient enterprise systems.

It runs 100% client-side with zero backend and zero database, making it fast, private, and free to host anywhere.

## Why ArchDAG?

Most system design resources are either walls of dry theory or static diagrams where every box looks identical. ArchDAG takes a hands-on approach:

- **Real architectural component shapes:** Databases render as 3D cylinders, message queues as horizontal stream pipes, caches as memory chips, security layers as shields, networks as clouds, AI components as neural hexagons, clients as browser frames, services as server racks, and observability tools as telemetry monitors.
- **Directly draggable diagrams with clickable details:** Rearrange any shape freely on the canvas (and click **Reset Layout** anytime). Click any component shape to open a detail popup with its plain-English role, full configuration specs, clickable neighbor links, active simulation step shortcuts, and failure impact.
- **Step-by-step animated simulations:** Watch requests travel across components hop by hop with live latency readouts, glowing animated packets, and clickable step cards.
- **Chaos testing across every tier (`Bad`, `Basic`, `Good`, `Optimal`):** Click **Trigger Failure** and switch tiers live to watch the exact same outage cause a full red cascade on `Bad`, stall bottlenecks on `Basic`, stay contained on `Good`, and trigger glowing emerald `FAILOVER OK` routes on `Optimal`.
- **Interactive Deep-Dive Walkthrough:** Immediately below the simulation steps, walk through how the pattern works in plain English across 4 bite-sized interactive chapters (the real problem, an animated component walkthrough, clickable rules of thumb, and a 4-tier failure comparison), or switch to **Read Full Guide** to scan everything at once.
- **Focused track navigation:** A collapsible left panel lets you explore each of the 6 tracks individually without mixing everything together, plus dedicated views for the **Curriculum Hub**, **Full Architecture Map (DAG)**, and **Cross-Track Capstones**.
- **Built-in Sandbox & Shareable URLs:** Toggle **Edit & Share** in any lesson to add custom component shapes, wire up new edges, and generate a compressed `lz-string` URL hash to share your architecture edits with teammates without a server.

## Curriculum Coverage

ArchDAG ships with **129 interactive labs** organized into **35 pillars** across **6 engineering tracks** and **4 cross-track capstone merges**:

| Track | Pillars | Labs | Highlights |
| :--- | :---: | :---: | :--- |
| **Software Engineering** | 6 | 24 | REST/GraphQL/gRPC, B+ Trees vs. LSM-Trees, Sharding, Cache Stampede, Transactional Outbox, Sagas, Kafka Logs, Raft Consensus |
| **Network Engineering** | 5 | 20 | CIDR Dual-Stack, VLANs & RSTP, HSRP/VRRP, Spine-Leaf Clos, OSPF & WireGuard, SD-WAN, BGP-4 & RPKI, Anycast, CUBIC vs. BBR, QUIC/HTTP3 |
| **Cloud & SRE** | 5 | 21 | Containers & VPCs, Transit Gateway, Kubernetes & eBPF CNI, Envoy vs. Sidecarless Mesh, Canary/Shadow launches, Circuit Breakers, 5-Stage Observability & SLO Burn Rates |
| **Data Engineering** | 5 | 20 | OLTP vs. Parquet/Arrow OLAP, Star Schemas & SCD2, Idempotent Backfills, Debezium CDC, Event Time & Watermarks, Apache Iceberg Lakehouses, Trino/ClickHouse Serving |
| **Security Engineering** | 5 | 20 | Argon2id & Passkeys, OAuth 2.1 + PKCE, EdDSA JWTs & JWKS, RBAC/ABAC/Zanzibar ReBAC, SPIFFE/SPIRE mTLS, Envelope Encryption & Vault, WAF/SLSA & AI RAG ACLs |
| **AI & Agentic Engineering** | 5 | 20 | KV-Cache & TTFT/TPOT, Constrained Decoding, Hybrid RAG (Vector + BM25 + RRF), Reranking, ReAct/Plan-and-Execute Harnesses, State Graphs, HITL Gates, Guardrails & EvalOps |
| **Cross-Track Capstones** | 4 | 4 | Zero-Trust Microservices Auth, Multi-Region Hybrid Cloud, Real-Time Event-Driven RAG Agent, and the 6-Track Global Enterprise AI Financial Copilot |

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack) + React 19
- **Type Safety:** TypeScript 5.8 (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`)
- **Interactive Diagrams:** `@xyflow/react` v13
- **State & Persistence:** Zustand v5 (split slices + `localStorage` mastery progress)
- **Styling & Icons:** Tailwind CSS v4, Framer Motion, Lucide React
- **Validation & Sharing:** Zod v3 (build-time DAG integrity checker) + `lz-string`
- **Testing:** Vitest (unit & 516-state curriculum tier matrix tests) + Playwright (Chromium E2E)

## Getting Started

Make sure you have Node.js 20+ installed, then run:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

```bash
# Start local development server (Turbopack)
npm run dev

# Validate all 35 pillars, 42 macro edges, and 129 lessons with Zod
npm run validate:graph

# Run strict TypeScript typechecking
npm run typecheck

# Run Vitest unit and curriculum matrix tests
npm run test

# Build the static production bundle (runs validate:graph first)
npm run build

# Run Playwright Chromium end-to-end tests
npm run test:e2e
```

## Project Structure

```text
ArchDAG/
├── scripts/
│   └── validate-graph.ts        # Build-time Zod DAG integrity validator
├── src/
│   ├── app/                     # Next.js App Router layout, page, and warm theme CSS
│   ├── components/
│   │   ├── canvas/              # SystemCanvas, real-shape SystemNode, PacketEdge, NodeDetailPopup
│   │   ├── lesson/              # LessonWorkspace, DeepDiveSimulator, RichText
│   │   ├── ui/                  # TopNavBar, TrackSidebarPanel, Hub, TrackDetailView, CommandPalette, Sandbox
│   │   └── SystemForgeApp.tsx   # Main workspace view switcher & URL hash hydrator
│   ├── data/
│   │   ├── tracks/              # 6 domain tracks (swe, network, cloud, data, security, ai)
│   │   ├── merges/              # 4 cross-track capstone architectures
│   │   └── index.ts             # Aggregated lesson registry & lookup helpers
│   ├── lib/                     # tracks, tier-aware topology/failure engine, Zod validator, lz-string serializer
│   ├── store/                   # Zustand v5 slices (graph, simulation, sandbox, progress)
│   └── types/                   # Strict curriculum and diagram TypeScript types
├── tests/
│   ├── unit/engine.test.ts      # Vitest unit & all-tier failure verification suite
│   └── e2e/systemforge.spec.ts  # Playwright Chromium end-to-end journey test
├── CONTEXT.md                   # Merged engineering spec, data schema, and agent guide
└── README.md
```

## Adding New Lessons

1. Pick the relevant pillar file inside `src/data/tracks/<track>/` (or `src/data/merges/`).
2. Add a new `InteractiveLesson` object matching `src/types/curriculum.ts` (including `baseDiagram`, `simulation`, all 4 `maturityTiers`, and `whenToUse`).
3. Verify graph integrity and types:

```bash
npm run validate:graph
npm run typecheck
npm run test
```

See [CONTEXT.md](./CONTEXT.md) for the complete TypeScript schema and contributor guidelines.

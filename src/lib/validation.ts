import { z } from 'zod';
import type {
  InteractiveLesson,
  MacroGraphEdge,
  MaturityTierKey,
  MaturityTierSpec,
  PillarSpec,
  TrackId,
} from '@/types/curriculum';

export const TrackIdSchema = z.enum([
  'swe',
  'network',
  'cloud',
  'data',
  'security',
  'ai',
]);

export const DifficultyLevelSchema = z.enum([
  'beginner',
  'intermediate',
  'advanced',
  'enterprise',
]);

export const MaturityTierKeySchema = z.enum([
  'bad',
  'basic',
  'good',
  'optimal',
]);

export const NodeCategorySchema = z.enum([
  'client',
  'network',
  'compute',
  'database',
  'queue',
  'cache',
  'security',
  'ai',
  'observability',
]);

export const PositionSchema = z.object({
  x: z.number().finite(),
  y: z.number().finite(),
});

export const DiagramNodeSpecSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  sublabel: z.string().optional(),
  category: NodeCategorySchema,
  tracks: z.array(TrackIdSchema).min(1),
  position: PositionSchema,
  specs: z.record(z.string(), z.string()).optional(),
});

export const DiagramEdgeSpecSchema = z.object({
  id: z.string().min(1),
  source: z.string().min(1),
  target: z.string().min(1),
  label: z.string().optional(),
  protocol: z.string().optional(),
  tracks: z.array(TrackIdSchema).min(1),
  animated: z.boolean().optional(),
});

export const SimulationStepSchema = z.object({
  stepNumber: z.number().int().min(1),
  title: z.string().min(1),
  activeNodeIds: z.array(z.string().min(1)).min(1),
  activeEdgeIds: z.array(z.string().min(1)),
  packetLabel: z.string().min(1),
  explanation: z.string().min(1),
  latencyDeltaMs: z.number().nonnegative().optional(),
});

export const FailureScenarioSchema = z.object({
  id: z.string().min(1),
  triggerLabel: z.string().min(1),
  brokenNodeIds: z.array(z.string().min(1)).min(1),
  affectedEdgeIds: z.array(z.string().min(1)),
  rootCause: z.string().min(1),
  cascadingImpact: z.string().min(1),
  mitigationHint: z.string().min(1),
});

export const MaturityTierSpecSchema = z.object({
  tier: MaturityTierKeySchema,
  title: z.string().min(1),
  architectureSummary: z.string().min(1),
  metrics: z.object({
    latency: z.string().min(1),
    reliability: z.string().min(1),
    complexity: z.enum(['Low', 'Medium', 'High', 'Very High']),
    infraCost: z.enum(['$', '$$', '$$$', '$$$$']),
  }),
  pros: z.array(z.string().min(1)).min(1),
  cons: z.array(z.string().min(1)).min(1),
  overrideNodes: z.array(DiagramNodeSpecSchema).optional(),
  overrideEdges: z.array(DiagramEdgeSpecSchema).optional(),
});

export const UseCaseDecisionSchema = z.object({
  scenario: z.string().min(1),
  verdict: z.enum(['use', 'avoid']),
  reasoning: z.string().min(1),
});

export const InteractiveLessonSchema = z.object({
  id: z.string().min(1),
  pillarId: z.string().min(1),
  track: TrackIdSchema,
  secondaryTracks: z.array(TrackIdSchema).optional(),
  difficulty: DifficultyLevelSchema,
  order: z.number().int().min(1),
  title: z.string().min(1),
  tagline: z.string().min(1),
  prerequisites: z.array(z.string().min(1)),
  concept: z.object({
    patternName: z.string().min(1),
    problemStatement: z.string().min(1),
    howItWorks: z.string().min(1),
    keyEngineeringRules: z.array(z.string().min(1)).min(1),
  }),
  baseDiagram: z.object({
    nodes: z.array(DiagramNodeSpecSchema).min(1),
    edges: z.array(DiagramEdgeSpecSchema),
  }),
  simulation: z.object({
    normalFlow: z.array(SimulationStepSchema).min(1),
    failureScenario: FailureScenarioSchema,
  }),
  maturityTiers: z.object({
    bad: MaturityTierSpecSchema,
    basic: MaturityTierSpecSchema,
    good: MaturityTierSpecSchema,
    optimal: MaturityTierSpecSchema,
  }),
  whenToUse: z.array(UseCaseDecisionSchema).min(2),
});

export const PillarSpecSchema = z.object({
  id: z.string().min(1),
  track: TrackIdSchema,
  secondaryTracks: z.array(TrackIdSchema).optional(),
  isMergeNode: z.boolean().optional(),
  title: z.string().min(1),
  subtitle: z.string().min(1),
  order: z.number().int().min(1),
  position: PositionSchema,
});

export const MacroGraphEdgeSchema = z.object({
  id: z.string().min(1),
  source: z.string().min(1),
  target: z.string().min(1),
  label: z.string().optional(),
  tracks: z.array(TrackIdSchema).min(1),
});

export const SandboxOverlaySchema = z.object({
  lessonId: z.string().min(1),
  addedNodes: z.array(DiagramNodeSpecSchema),
  addedEdges: z.array(DiagramEdgeSpecSchema),
  movedPositions: z.record(z.string(), PositionSchema),
  removedNodeIds: z.array(z.string().min(1)),
});

export interface ValidationIssue {
  severity: 'error' | 'warning';
  scope: 'pillar' | 'macro-edge' | 'lesson' | 'dag';
  entityId: string;
  code: string;
  message: string;
}

export interface ValidationStats {
  totalLessons: number;
  totalPillars: number;
  mergeLessons: number;
  lessonsByTrack: Record<TrackId, number>;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
  stats: ValidationStats;
}

const REQUIRED_MATURITY_TIERS: readonly MaturityTierKey[] = [
  'bad',
  'basic',
  'good',
  'optimal',
];

function detectCycles(adjacency: Map<string, string[]>): string[][] {
  // 0 = unvisited (white), 1 = visiting (gray), 2 = visited (black)
  const color = new Map<string, 0 | 1 | 2>();
  const stack: string[] = [];
  const stackIndex = new Map<string, number>();
  const seenSignatures = new Set<string>();
  const cycles: string[][] = [];

  for (const node of adjacency.keys()) {
    color.set(node, 0);
  }

  const dfs = (node: string): void => {
    color.set(node, 1);
    stackIndex.set(node, stack.length);
    stack.push(node);

    const neighbors = adjacency.get(node) ?? [];
    for (const neighbor of neighbors) {
      if (!adjacency.has(neighbor)) {
        continue;
      }
      const neighborColor = color.get(neighbor) ?? 0;
      if (neighborColor === 0) {
        dfs(neighbor);
      } else if (neighborColor === 1) {
        const startIdx = stackIndex.get(neighbor);
        if (startIdx !== undefined) {
          const cycleNodes = [...stack.slice(startIdx), neighbor];
          // Canonicalize cycle rotation so duplicate reports of the same cycle collapse
          const core = cycleNodes.slice(0, -1);
          const minNode = [...core].sort()[0];
          const minIdx = minNode !== undefined ? core.indexOf(minNode) : 0;
          const rotated =
            minIdx >= 0
              ? [...core.slice(minIdx), ...core.slice(0, minIdx)]
              : core;
          const signature = rotated.join('->');
          if (!seenSignatures.has(signature)) {
            seenSignatures.add(signature);
            cycles.push(cycleNodes);
          }
        }
      }
    }

    stack.pop();
    stackIndex.delete(node);
    color.set(node, 2);
  };

  for (const node of adjacency.keys()) {
    if ((color.get(node) ?? 0) === 0) {
      dfs(node);
    }
  }

  return cycles;
}

export function validateCurriculumGraph(
  lessons: InteractiveLesson[],
  pillars: PillarSpec[],
  macroEdges: MacroGraphEdge[]
): ValidationResult {
  const errors: ValidationIssue[] = [];
  const warnings: ValidationIssue[] = [];

  const lessonsByTrack: Record<TrackId, number> = {
    swe: 0,
    network: 0,
    cloud: 0,
    data: 0,
    security: 0,
    ai: 0,
  };

  // 1. Validate Pillars
  const pillarIds = new Set<string>();
  const mergePillarIds = new Set<string>();
  const macroAdjacency = new Map<string, string[]>();

  for (const pillar of pillars) {
    const parsed = PillarSpecSchema.safeParse(pillar);
    const entityId = pillar?.id || '<unknown-pillar>';
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        errors.push({
          severity: 'error',
          scope: 'pillar',
          entityId,
          code: 'PILLAR_SCHEMA_INVALID',
          message: `${issue.path.join('.') || 'root'}: ${issue.message}`,
        });
      }
    }

    if (pillar.id) {
      if (pillarIds.has(pillar.id)) {
        errors.push({
          severity: 'error',
          scope: 'pillar',
          entityId: pillar.id,
          code: 'DUPLICATE_PILLAR_ID',
          message: `Duplicate pillar ID "${pillar.id}".`,
        });
      } else {
        pillarIds.add(pillar.id);
        macroAdjacency.set(pillar.id, []);
        if (pillar.isMergeNode) {
          mergePillarIds.add(pillar.id);
        }
      }
    }
  }

  // 2. Validate Macro DAG Edges
  const macroEdgeIds = new Set<string>();

  for (const edge of macroEdges) {
    const parsed = MacroGraphEdgeSchema.safeParse(edge);
    const entityId = edge?.id || '<unknown-macro-edge>';
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        errors.push({
          severity: 'error',
          scope: 'macro-edge',
          entityId,
          code: 'MACRO_EDGE_SCHEMA_INVALID',
          message: `${issue.path.join('.') || 'root'}: ${issue.message}`,
        });
      }
    }

    if (edge.id) {
      if (macroEdgeIds.has(edge.id)) {
        errors.push({
          severity: 'error',
          scope: 'macro-edge',
          entityId: edge.id,
          code: 'DUPLICATE_MACRO_EDGE_ID',
          message: `Duplicate macro edge ID "${edge.id}".`,
        });
      } else {
        macroEdgeIds.add(edge.id);
      }
    }

    if (!pillarIds.has(edge.source)) {
      errors.push({
        severity: 'error',
        scope: 'macro-edge',
        entityId,
        code: 'DANGLING_MACRO_EDGE_SOURCE',
        message: `Macro edge "${entityId}" references unknown source pillar "${edge.source}".`,
      });
    }

    if (!pillarIds.has(edge.target)) {
      errors.push({
        severity: 'error',
        scope: 'macro-edge',
        entityId,
        code: 'DANGLING_MACRO_EDGE_TARGET',
        message: `Macro edge "${entityId}" references unknown target pillar "${edge.target}".`,
      });
    }

    if (edge.source && edge.source === edge.target) {
      errors.push({
        severity: 'error',
        scope: 'macro-edge',
        entityId,
        code: 'MACRO_EDGE_SELF_LOOP',
        message: `Macro edge "${entityId}" forms a self-loop on pillar "${edge.source}".`,
      });
    }

    if (pillarIds.has(edge.source) && pillarIds.has(edge.target)) {
      const outgoing = macroAdjacency.get(edge.source);
      if (outgoing) {
        outgoing.push(edge.target);
      }
    }
  }

  for (const cycle of detectCycles(macroAdjacency)) {
    errors.push({
      severity: 'error',
      scope: 'dag',
      entityId: cycle[0] ?? 'macro-dag',
      code: 'MACRO_DAG_CYCLE',
      message: `Circular macro DAG cycle detected: ${cycle.join(' -> ')}`,
    });
  }

  // 3. Validate Lessons
  const lessonIds = new Set<string>();
  const lessonsPerPillar = new Map<string, number>();
  let mergeLessons = 0;

  for (const lesson of lessons) {
    const entityId = lesson?.id || '<unknown-lesson>';
    const parsed = InteractiveLessonSchema.safeParse(lesson);
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        errors.push({
          severity: 'error',
          scope: 'lesson',
          entityId,
          code: 'LESSON_SCHEMA_INVALID',
          message: `${issue.path.join('.') || 'root'}: ${issue.message}`,
        });
      }
    }

    if (lesson.id) {
      if (lessonIds.has(lesson.id)) {
        errors.push({
          severity: 'error',
          scope: 'lesson',
          entityId: lesson.id,
          code: 'DUPLICATE_LESSON_ID',
          message: `Duplicate lesson ID "${lesson.id}".`,
        });
      } else {
        lessonIds.add(lesson.id);
      }
    }

    if (!pillarIds.has(lesson.pillarId)) {
      errors.push({
        severity: 'error',
        scope: 'lesson',
        entityId,
        code: 'UNKNOWN_PILLAR_ID',
        message: `Lesson "${entityId}" references unknown pillarId "${lesson.pillarId}".`,
      });
    } else {
      lessonsPerPillar.set(
        lesson.pillarId,
        (lessonsPerPillar.get(lesson.pillarId) ?? 0) + 1
      );
    }

    if (Object.prototype.hasOwnProperty.call(lessonsByTrack, lesson.track)) {
      lessonsByTrack[lesson.track] += 1;
    }

    if (
      mergePillarIds.has(lesson.pillarId) ||
      (Array.isArray(lesson.secondaryTracks) && lesson.secondaryTracks.length > 0)
    ) {
      mergeLessons += 1;
    }

    // 3a. Base diagram node & edge integrity
    const baseNodes = Array.isArray(lesson.baseDiagram?.nodes)
      ? lesson.baseDiagram.nodes
      : [];
    const baseEdges = Array.isArray(lesson.baseDiagram?.edges)
      ? lesson.baseDiagram.edges
      : [];

    const baseNodeIds = new Set<string>();
    for (const node of baseNodes) {
      if (baseNodeIds.has(node.id)) {
        errors.push({
          severity: 'error',
          scope: 'lesson',
          entityId,
          code: 'DUPLICATE_NODE_ID',
          message: `Duplicate baseDiagram node ID "${node.id}" in lesson "${entityId}".`,
        });
      } else {
        baseNodeIds.add(node.id);
      }
    }

    const baseEdgeIds = new Set<string>();
    for (const edge of baseEdges) {
      if (baseEdgeIds.has(edge.id)) {
        errors.push({
          severity: 'error',
          scope: 'lesson',
          entityId,
          code: 'DUPLICATE_EDGE_ID',
          message: `Duplicate baseDiagram edge ID "${edge.id}" in lesson "${entityId}".`,
        });
      } else {
        baseEdgeIds.add(edge.id);
      }

      if (!baseNodeIds.has(edge.source)) {
        errors.push({
          severity: 'error',
          scope: 'lesson',
          entityId,
          code: 'DANGLING_BASE_EDGE_SOURCE',
          message: `Base edge "${edge.id}" references missing source node "${edge.source}".`,
        });
      }
      if (!baseNodeIds.has(edge.target)) {
        errors.push({
          severity: 'error',
          scope: 'lesson',
          entityId,
          code: 'DANGLING_BASE_EDGE_TARGET',
          message: `Base edge "${edge.id}" references missing target node "${edge.target}".`,
        });
      }
    }

    // 3b. Maturity tiers completeness & resolved topology edge integrity
    const tiersRecord = lesson.maturityTiers as
      | Partial<Record<MaturityTierKey, MaturityTierSpec>>
      | undefined;

    for (const tierKey of REQUIRED_MATURITY_TIERS) {
      const tierSpec = tiersRecord?.[tierKey];
      if (!tierSpec) {
        errors.push({
          severity: 'error',
          scope: 'lesson',
          entityId,
          code: 'MISSING_MATURITY_TIER',
          message: `Lesson "${entityId}" is missing required maturity tier "${tierKey}".`,
        });
        continue;
      }

      if (tierSpec.tier !== tierKey) {
        errors.push({
          severity: 'error',
          scope: 'lesson',
          entityId,
          code: 'MISMATCHED_MATURITY_TIER_KEY',
          message: `Maturity tier "${tierKey}" has mismatched tier field "${tierSpec.tier}".`,
        });
      }

      let resolvedNodeIds = baseNodeIds;
      if (tierSpec.overrideNodes !== undefined) {
        resolvedNodeIds = new Set<string>();
        for (const node of tierSpec.overrideNodes) {
          if (resolvedNodeIds.has(node.id)) {
            errors.push({
              severity: 'error',
              scope: 'lesson',
              entityId,
              code: 'DUPLICATE_OVERRIDE_NODE_ID',
              message: `Duplicate overrideNodes ID "${node.id}" in tier "${tierKey}".`,
            });
          } else {
            resolvedNodeIds.add(node.id);
          }
        }
      }

      const resolvedEdges = tierSpec.overrideEdges ?? baseEdges;
      if (tierSpec.overrideEdges !== undefined) {
        const overrideEdgeIds = new Set<string>();
        for (const edge of tierSpec.overrideEdges) {
          if (overrideEdgeIds.has(edge.id)) {
            errors.push({
              severity: 'error',
              scope: 'lesson',
              entityId,
              code: 'DUPLICATE_OVERRIDE_EDGE_ID',
              message: `Duplicate overrideEdges ID "${edge.id}" in tier "${tierKey}".`,
            });
          } else {
            overrideEdgeIds.add(edge.id);
          }
        }
      }

      for (const edge of resolvedEdges) {
        if (!resolvedNodeIds.has(edge.source)) {
          errors.push({
            severity: 'error',
            scope: 'lesson',
            entityId,
            code: 'DANGLING_TIER_EDGE_SOURCE',
            message: `Tier "${tierKey}" edge "${edge.id}" references missing source node "${edge.source}".`,
          });
        }
        if (!resolvedNodeIds.has(edge.target)) {
          errors.push({
            severity: 'error',
            scope: 'lesson',
            entityId,
            code: 'DANGLING_TIER_EDGE_TARGET',
            message: `Tier "${tierKey}" edge "${edge.id}" references missing target node "${edge.target}".`,
          });
        }
      }
    }

    // 3c. Simulation normalFlow validation
    const normalFlow = Array.isArray(lesson.simulation?.normalFlow)
      ? lesson.simulation.normalFlow
      : [];

    for (let i = 0; i < normalFlow.length; i += 1) {
      const step = normalFlow[i];
      if (!step) {
        continue;
      }
      const expectedStepNumber = i + 1;
      if (step.stepNumber !== expectedStepNumber) {
        errors.push({
          severity: 'error',
          scope: 'lesson',
          entityId,
          code: 'NON_SEQUENTIAL_SIM_STEP',
          message: `Simulation step at index ${i} has stepNumber ${step.stepNumber}, expected ${expectedStepNumber}.`,
        });
      }

      if (step.activeNodeIds.length === 0) {
        errors.push({
          severity: 'error',
          scope: 'lesson',
          entityId,
          code: 'EMPTY_SIM_ACTIVE_NODES',
          message: `Simulation step ${step.stepNumber} must reference at least one active node.`,
        });
      }

      for (const nodeId of step.activeNodeIds) {
        if (!baseNodeIds.has(nodeId)) {
          errors.push({
            severity: 'error',
            scope: 'lesson',
            entityId,
            code: 'INVALID_SIM_NODE_REF',
            message: `Simulation step ${step.stepNumber} references unknown baseDiagram node "${nodeId}".`,
          });
        }
      }

      for (const edgeId of step.activeEdgeIds) {
        if (!baseEdgeIds.has(edgeId)) {
          errors.push({
            severity: 'error',
            scope: 'lesson',
            entityId,
            code: 'INVALID_SIM_EDGE_REF',
            message: `Simulation step ${step.stepNumber} references unknown baseDiagram edge "${edgeId}".`,
          });
        }
      }
    }

    // 3d. Simulation failureScenario validation
    const failure = lesson.simulation?.failureScenario;
    if (failure) {
      if (failure.brokenNodeIds.length === 0) {
        errors.push({
          severity: 'error',
          scope: 'lesson',
          entityId,
          code: 'EMPTY_FAILURE_BROKEN_NODES',
          message: `Failure scenario "${failure.id}" must reference at least one broken node.`,
        });
      }

      for (const nodeId of failure.brokenNodeIds) {
        if (!baseNodeIds.has(nodeId)) {
          errors.push({
            severity: 'error',
            scope: 'lesson',
            entityId,
            code: 'INVALID_FAILURE_NODE_REF',
            message: `Failure scenario "${failure.id}" references unknown baseDiagram node "${nodeId}".`,
          });
        }
      }

      for (const edgeId of failure.affectedEdgeIds) {
        if (!baseEdgeIds.has(edgeId)) {
          errors.push({
            severity: 'error',
            scope: 'lesson',
            entityId,
            code: 'INVALID_FAILURE_EDGE_REF',
            message: `Failure scenario "${failure.id}" references unknown baseDiagram edge "${edgeId}".`,
          });
        }
      }
    }

    // 3e. Decision matrix must include at least one 'use' and one 'avoid'
    const decisions = Array.isArray(lesson.whenToUse) ? lesson.whenToUse : [];
    const hasUse = decisions.some((decision) => decision.verdict === 'use');
    const hasAvoid = decisions.some((decision) => decision.verdict === 'avoid');
    if (!hasUse) {
      errors.push({
        severity: 'error',
        scope: 'lesson',
        entityId,
        code: 'MISSING_USE_VERDICT',
        message: `Lesson "${entityId}" whenToUse must include at least one "use" verdict.`,
      });
    }
    if (!hasAvoid) {
      errors.push({
        severity: 'error',
        scope: 'lesson',
        entityId,
        code: 'MISSING_AVOID_VERDICT',
        message: `Lesson "${entityId}" whenToUse must include at least one "avoid" verdict.`,
      });
    }
  }

  // 4. Lesson prerequisite references & circular prerequisite detection
  const prereqAdjacency = new Map<string, string[]>();
  for (const id of lessonIds) {
    prereqAdjacency.set(id, []);
  }

  for (const lesson of lessons) {
    const entityId = lesson?.id || '<unknown-lesson>';
    const prereqs = Array.isArray(lesson.prerequisites)
      ? lesson.prerequisites
      : [];

    for (const prereqId of prereqs) {
      if (prereqId === lesson.id) {
        errors.push({
          severity: 'error',
          scope: 'dag',
          entityId,
          code: 'SELF_PREREQUISITE',
          message: `Lesson "${entityId}" lists itself as a prerequisite.`,
        });
        continue;
      }

      if (!lessonIds.has(prereqId)) {
        errors.push({
          severity: 'error',
          scope: 'lesson',
          entityId,
          code: 'UNKNOWN_PREREQUISITE_ID',
          message: `Lesson "${entityId}" references unknown prerequisite lesson "${prereqId}".`,
        });
        continue;
      }

      const outgoing = prereqAdjacency.get(lesson.id);
      if (outgoing) {
        outgoing.push(prereqId);
      }
    }
  }

  for (const cycle of detectCycles(prereqAdjacency)) {
    errors.push({
      severity: 'error',
      scope: 'dag',
      entityId: cycle[0] ?? 'lesson-dag',
      code: 'CIRCULAR_PREREQUISITE',
      message: `Circular prerequisite chain detected: ${cycle.join(' -> ')}`,
    });
  }

  // 5. Non-fatal warnings for pillars with no lessons yet
  for (const pillar of pillars) {
    if (pillar.id && (lessonsPerPillar.get(pillar.id) ?? 0) === 0) {
      warnings.push({
        severity: 'warning',
        scope: 'pillar',
        entityId: pillar.id,
        code: 'EMPTY_PILLAR',
        message: `Pillar "${pillar.id}" currently has 0 lessons assigned.`,
      });
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    stats: {
      totalLessons: lessons.length,
      totalPillars: pillars.length,
      mergeLessons,
      lessonsByTrack,
    },
  };
}

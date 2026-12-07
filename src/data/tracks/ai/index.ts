import type { InteractiveLesson } from '@/types/curriculum';
import { AI_INFERENCE_LESSONS } from './llm-inference';
import { AI_RAG_LESSONS } from './production-rag';
import { AI_HARNESS_LESSONS } from './agent-harness';
import { AI_GRAPH_ROUTING_LESSONS } from './graph-routing';
import { AI_EVALOPS_LESSONS } from './memory-evalops';

export const AI_LESSONS: InteractiveLesson[] = [
  ...AI_INFERENCE_LESSONS,
  ...AI_RAG_LESSONS,
  ...AI_HARNESS_LESSONS,
  ...AI_GRAPH_ROUTING_LESSONS,
  ...AI_EVALOPS_LESSONS,
];

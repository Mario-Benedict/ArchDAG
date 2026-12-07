import type { InteractiveLesson } from '@/types/curriculum';
import { MERGE_ZT_MICROSERVICES_LESSON } from './zero-trust-microservices';
import { MERGE_HYBRID_CLOUD_LESSON } from './hybrid-cloud-edge';
import { MERGE_REALTIME_RAG_LESSON } from './realtime-rag-agent';
import { MERGE_AI_COPILOT_LESSON } from './enterprise-ai-copilot';

export const MERGE_LESSONS: InteractiveLesson[] = [
  MERGE_ZT_MICROSERVICES_LESSON,
  MERGE_HYBRID_CLOUD_LESSON,
  MERGE_REALTIME_RAG_LESSON,
  MERGE_AI_COPILOT_LESSON,
];

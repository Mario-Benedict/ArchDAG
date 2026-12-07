import type { InteractiveLesson } from '@/types/curriculum';
import { DATA_STORAGE_LESSONS } from './storage-modeling';
import { DATA_BATCH_LESSONS } from './batch-orchestration';
import { DATA_STREAMING_LESSONS } from './realtime-cdc';
import { DATA_LAKEHOUSE_LESSONS } from './lakehouse-governance';
import { DATA_SERVING_LESSONS } from './query-serving';

export const DATA_LESSONS: InteractiveLesson[] = [
  ...DATA_STORAGE_LESSONS,
  ...DATA_BATCH_LESSONS,
  ...DATA_STREAMING_LESSONS,
  ...DATA_LAKEHOUSE_LESSONS,
  ...DATA_SERVING_LESSONS,
];

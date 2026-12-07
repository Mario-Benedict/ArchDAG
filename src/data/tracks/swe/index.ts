import type { InteractiveLesson } from '@/types/curriculum';
import { API_COMMUNICATION_LESSONS } from './api-communication';
import { DATABASE_INTERNALS_LESSONS } from './database-internals';
import { CACHING_PATTERNS_LESSONS } from './caching-patterns';
import { MICROSERVICES_TX_LESSONS } from './microservices-tx';
import { EVENT_STREAMING_LESSONS } from './event-streaming';
import { DISTRIBUTED_CONSENSUS_LESSONS } from './distributed-consensus';

export const SWE_LESSONS: InteractiveLesson[] = [
  ...API_COMMUNICATION_LESSONS,
  ...DATABASE_INTERNALS_LESSONS,
  ...CACHING_PATTERNS_LESSONS,
  ...MICROSERVICES_TX_LESSONS,
  ...EVENT_STREAMING_LESSONS,
  ...DISTRIBUTED_CONSENSUS_LESSONS,
];

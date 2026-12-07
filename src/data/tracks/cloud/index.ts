import type { InteractiveLesson } from '@/types/curriculum';
import { CLOUD_PRIMITIVES_LESSONS } from './cloud-primitives';
import { KUBERNETES_LESSONS } from './kubernetes';
import { SERVICE_MESH_LESSONS } from './service-mesh';
import { RESILIENCE_CHAOS_LESSONS } from './resilience-chaos';
import { OBSERVABILITY_LESSONS } from './observability';

export const CLOUD_LESSONS: InteractiveLesson[] = [
  ...CLOUD_PRIMITIVES_LESSONS,
  ...KUBERNETES_LESSONS,
  ...SERVICE_MESH_LESSONS,
  ...RESILIENCE_CHAOS_LESSONS,
  ...OBSERVABILITY_LESSONS,
];

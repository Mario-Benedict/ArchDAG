import type { InteractiveLesson, TrackId } from '@/types/curriculum';
import { SWE_LESSONS } from './tracks/swe';
import { NETWORK_LESSONS } from './tracks/network';
import { CLOUD_LESSONS } from './tracks/cloud';
import { DATA_LESSONS } from './tracks/data';
import { SECURITY_LESSONS } from './tracks/security';
import { AI_LESSONS } from './tracks/ai';
import { MERGE_LESSONS } from './merges';

export {
  SWE_LESSONS,
  NETWORK_LESSONS,
  CLOUD_LESSONS,
  DATA_LESSONS,
  SECURITY_LESSONS,
  AI_LESSONS,
  MERGE_LESSONS,
};

export const ALL_LESSONS: InteractiveLesson[] = [
  ...SWE_LESSONS,
  ...NETWORK_LESSONS,
  ...CLOUD_LESSONS,
  ...DATA_LESSONS,
  ...SECURITY_LESSONS,
  ...AI_LESSONS,
  ...MERGE_LESSONS,
];

export const LESSONS_BY_ID: Record<string, InteractiveLesson> = Object.fromEntries(
  ALL_LESSONS.map((lesson) => [lesson.id, lesson])
);

const byPillar: Record<string, InteractiveLesson[]> = {};
const byTrack: Record<TrackId, InteractiveLesson[]> = {
  swe: [],
  network: [],
  cloud: [],
  data: [],
  security: [],
  ai: [],
};

for (const lesson of ALL_LESSONS) {
  const pillarBucket = byPillar[lesson.pillarId];
  if (pillarBucket) {
    pillarBucket.push(lesson);
  } else {
    byPillar[lesson.pillarId] = [lesson];
  }

  byTrack[lesson.track].push(lesson);
}

for (const bucket of Object.values(byPillar)) {
  bucket.sort((a, b) => a.order - b.order);
}

export const LESSONS_BY_PILLAR: Record<string, InteractiveLesson[]> = byPillar;
export const LESSONS_BY_TRACK: Record<TrackId, InteractiveLesson[]> = byTrack;

export function getLessonById(id: string): InteractiveLesson | undefined {
  return LESSONS_BY_ID[id];
}

export function getLessonsByPillar(pillarId: string): InteractiveLesson[] {
  return LESSONS_BY_PILLAR[pillarId] ?? [];
}

export function getLessonsByTrack(track: TrackId): InteractiveLesson[] {
  return LESSONS_BY_TRACK[track];
}

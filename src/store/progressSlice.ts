import type { ProgressSlice, SystemForgeSliceCreator } from '@/store/types';

export const createProgressSlice: SystemForgeSliceCreator<ProgressSlice> = (
  set
) => ({
  completedLessonIds: [],
  visitedLessonIds: [],

  toggleLessonComplete: (lessonId: string) =>
    set((state) => {
      const isCompleted = state.completedLessonIds.includes(lessonId);
      if (isCompleted) {
        return {
          completedLessonIds: state.completedLessonIds.filter(
            (id) => id !== lessonId
          ),
        };
      }
      const visitedLessonIds = state.visitedLessonIds.includes(lessonId)
        ? state.visitedLessonIds
        : [...state.visitedLessonIds, lessonId];
      return {
        completedLessonIds: [...state.completedLessonIds, lessonId],
        visitedLessonIds,
      };
    }),

  markLessonComplete: (lessonId: string) =>
    set((state) => {
      const completedLessonIds = state.completedLessonIds.includes(lessonId)
        ? state.completedLessonIds
        : [...state.completedLessonIds, lessonId];
      const visitedLessonIds = state.visitedLessonIds.includes(lessonId)
        ? state.visitedLessonIds
        : [...state.visitedLessonIds, lessonId];
      return {
        completedLessonIds,
        visitedLessonIds,
      };
    }),

  markLessonVisited: (lessonId: string) =>
    set((state) => {
      if (state.visitedLessonIds.includes(lessonId)) {
        return state;
      }
      return {
        visitedLessonIds: [...state.visitedLessonIds, lessonId],
      };
    }),

  resetProgress: () =>
    set({
      completedLessonIds: [],
      visitedLessonIds: [],
    }),
});

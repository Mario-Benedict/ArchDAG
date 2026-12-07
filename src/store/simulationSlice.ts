import type { SimulationSlice, SystemForgeSliceCreator } from '@/store/types';

const MIN_PLAYBACK_MS = 200;
const MAX_PLAYBACK_MS = 10000;

export const createSimulationSlice: SystemForgeSliceCreator<SimulationSlice> = (
  set
) => ({
  isPlaying: false,
  currentStepIndex: -1,
  isFailureActive: false,
  playbackSpeedMs: 1600,

  playSimulation: () =>
    set((state) => ({
      isPlaying: true,
      isFailureActive: false,
      currentStepIndex: state.currentStepIndex < 0 ? 0 : state.currentStepIndex,
    })),

  pauseSimulation: () =>
    set({
      isPlaying: false,
    }),

  togglePlaySimulation: () =>
    set((state) => {
      if (state.isPlaying) {
        return { isPlaying: false };
      }
      return {
        isPlaying: true,
        isFailureActive: false,
        currentStepIndex:
          state.currentStepIndex < 0 ? 0 : state.currentStepIndex,
      };
    }),

  stepForward: (totalSteps: number) =>
    set((state) => {
      if (totalSteps <= 0) {
        return {
          isPlaying: false,
          currentStepIndex: -1,
        };
      }

      const maxIndex = totalSteps - 1;
      if (state.currentStepIndex >= maxIndex) {
        return {
          isPlaying: false,
          currentStepIndex: maxIndex,
        };
      }

      return {
        currentStepIndex: state.currentStepIndex + 1,
      };
    }),

  stepBackward: () =>
    set((state) => ({
      isPlaying: false,
      currentStepIndex: Math.max(-1, state.currentStepIndex - 1),
    })),

  goToStep: (index: number) =>
    set({
      isPlaying: false,
      currentStepIndex: Math.max(-1, Math.floor(index)),
    }),

  resetSimulation: () =>
    set({
      isPlaying: false,
      currentStepIndex: -1,
      isFailureActive: false,
    }),

  triggerFailure: () =>
    set({
      isFailureActive: true,
      isPlaying: false,
    }),

  clearFailure: () =>
    set({
      isFailureActive: false,
    }),

  toggleFailure: () =>
    set((state) => {
      if (state.isFailureActive) {
        return { isFailureActive: false };
      }
      return {
        isFailureActive: true,
        isPlaying: false,
      };
    }),

  setPlaybackSpeedMs: (ms: number) =>
    set({
      playbackSpeedMs: Math.max(
        MIN_PLAYBACK_MS,
        Math.min(MAX_PLAYBACK_MS, Math.round(ms))
      ),
    }),
});

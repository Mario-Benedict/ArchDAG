import { create } from 'zustand';
import {
  createJSONStorage,
  persist,
  type StateStorage,
} from 'zustand/middleware';
import { createGraphSlice } from '@/store/graphSlice';
import { createProgressSlice } from '@/store/progressSlice';
import { createSandboxSlice } from '@/store/sandboxSlice';
import { createSimulationSlice } from '@/store/simulationSlice';
import type { SystemForgeStore } from '@/store/types';

const noopStorage: StateStorage = {
  getItem: () => null,
  setItem: () => undefined,
  removeItem: () => undefined,
};

function getSafeStorage(): StateStorage {
  if (typeof window === 'undefined') {
    return noopStorage;
  }
  try {
    const storage = window.localStorage;
    const probeKey = '__systemforge_storage_probe__';
    storage.setItem(probeKey, '1');
    storage.removeItem(probeKey);
    return storage;
  } catch {
    return noopStorage;
  }
}

export const useSystemForgeStore = create<SystemForgeStore>()(
  persist(
    (...a) => ({
      ...createGraphSlice(...a),
      ...createSimulationSlice(...a),
      ...createSandboxSlice(...a),
      ...createProgressSlice(...a),
    }),
    {
      name: 'systemforge-progress-v1',
      storage: createJSONStorage(() => getSafeStorage()),
      partialize: (state) => ({
        completedLessonIds: state.completedLessonIds,
        visitedLessonIds: state.visitedLessonIds,
      }),
    }
  )
);

export type {
  GraphSlice,
  ProgressSlice,
  SandboxSlice,
  SimulationSlice,
  SystemForgeStore,
} from '@/store/types';

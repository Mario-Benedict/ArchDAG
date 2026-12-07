import type {
  DiagramEdgeSpec,
  DiagramNodeSpec,
  SandboxOverlay,
} from '@/types/curriculum';
import type { SandboxSlice, SystemForgeSliceCreator } from '@/store/types';

function createEmptyOverlay(lessonId: string): SandboxOverlay {
  return {
    lessonId,
    addedNodes: [],
    addedEdges: [],
    movedPositions: {},
    removedNodeIds: [],
  };
}

function getOrCreateOverlay(
  overlays: Record<string, SandboxOverlay>,
  lessonId: string
): SandboxOverlay {
  return overlays[lessonId] ?? createEmptyOverlay(lessonId);
}

export const createSandboxSlice: SystemForgeSliceCreator<SandboxSlice> = (
  set
) => ({
  isSandboxMode: false,
  overlaysByLesson: {},

  setSandboxMode: (enabled: boolean) =>
    set({
      isSandboxMode: enabled,
    }),

  toggleSandboxMode: () =>
    set((state) => ({
      isSandboxMode: !state.isSandboxMode,
    })),

  addSandboxNode: (lessonId: string, node: DiagramNodeSpec) =>
    set((state) => {
      const current = getOrCreateOverlay(state.overlaysByLesson, lessonId);
      const filteredNodes = current.addedNodes.filter(
        (existing) => existing.id !== node.id
      );
      const removedNodeIds = current.removedNodeIds.filter(
        (removedId) => removedId !== node.id
      );

      const nextOverlay: SandboxOverlay = {
        ...current,
        addedNodes: [...filteredNodes, node],
        removedNodeIds,
      };

      return {
        overlaysByLesson: {
          ...state.overlaysByLesson,
          [lessonId]: nextOverlay,
        },
      };
    }),

  addSandboxEdge: (lessonId: string, edge: DiagramEdgeSpec) =>
    set((state) => {
      const current = getOrCreateOverlay(state.overlaysByLesson, lessonId);
      const filteredEdges = current.addedEdges.filter(
        (existing) => existing.id !== edge.id
      );

      const nextOverlay: SandboxOverlay = {
        ...current,
        addedEdges: [...filteredEdges, edge],
      };

      return {
        overlaysByLesson: {
          ...state.overlaysByLesson,
          [lessonId]: nextOverlay,
        },
      };
    }),

  moveSandboxNode: (
    lessonId: string,
    nodeId: string,
    position: { x: number; y: number }
  ) =>
    set((state) => {
      const current = getOrCreateOverlay(state.overlaysByLesson, lessonId);
      const nextPos = { x: position.x, y: position.y };

      const addedNodes = current.addedNodes.map((node) =>
        node.id === nodeId ? { ...node, position: nextPos } : node
      );

      const nextOverlay: SandboxOverlay = {
        ...current,
        addedNodes,
        movedPositions: {
          ...current.movedPositions,
          [nodeId]: nextPos,
        },
      };

      return {
        overlaysByLesson: {
          ...state.overlaysByLesson,
          [lessonId]: nextOverlay,
        },
      };
    }),

  removeSandboxNode: (lessonId: string, nodeId: string) =>
    set((state) => {
      const current = getOrCreateOverlay(state.overlaysByLesson, lessonId);
      const wasAddedNode = current.addedNodes.some(
        (node) => node.id === nodeId
      );

      const addedNodes = current.addedNodes.filter(
        (node) => node.id !== nodeId
      );
      const addedEdges = current.addedEdges.filter(
        (edge) => edge.source !== nodeId && edge.target !== nodeId
      );

      const movedPositions: Record<string, { x: number; y: number }> = {};
      for (const [id, pos] of Object.entries(current.movedPositions)) {
        if (id !== nodeId) {
          movedPositions[id] = pos;
        }
      }

      const removedNodeIds =
        wasAddedNode || current.removedNodeIds.includes(nodeId)
          ? current.removedNodeIds
          : [...current.removedNodeIds, nodeId];

      const nextOverlay: SandboxOverlay = {
        ...current,
        addedNodes,
        addedEdges,
        movedPositions,
        removedNodeIds,
      };

      return {
        overlaysByLesson: {
          ...state.overlaysByLesson,
          [lessonId]: nextOverlay,
        },
      };
    }),

  importSandboxOverlay: (overlay: SandboxOverlay) =>
    set((state) => ({
      isSandboxMode: true,
      overlaysByLesson: {
        ...state.overlaysByLesson,
        [overlay.lessonId]: {
          lessonId: overlay.lessonId,
          addedNodes: [...overlay.addedNodes],
          addedEdges: [...overlay.addedEdges],
          movedPositions: { ...overlay.movedPositions },
          removedNodeIds: [...overlay.removedNodeIds],
        },
      },
    })),

  resetLessonSandbox: (lessonId: string) =>
    set((state) => {
      if (!Object.prototype.hasOwnProperty.call(state.overlaysByLesson, lessonId)) {
        return state;
      }
      const nextOverlays: Record<string, SandboxOverlay> = {};
      for (const [id, overlay] of Object.entries(state.overlaysByLesson)) {
        if (id !== lessonId) {
          nextOverlays[id] = overlay;
        }
      }
      return {
        overlaysByLesson: nextOverlays,
      };
    }),
});

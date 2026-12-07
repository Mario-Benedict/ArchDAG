import type { StateCreator } from 'zustand';
import type {
  DiagramEdgeSpec,
  DiagramNodeSpec,
  DomainLens,
  InspectorTab,
  MaturityTierKey,
  SandboxOverlay,
  TrackId,
  WorkspaceView,
  ZoomLevel,
} from '@/types/curriculum';

export interface GraphSlice {
  activeView: WorkspaceView;
  activeTrackId: TrackId | null;
  isSidebarOpen: boolean;
  zoomLevel: ZoomLevel;
  selectedTrackFilters: TrackId[];
  showMergesOnly: boolean;
  activePillarId: string | null;
  activeLessonId: string | null;
  activeMaturityTier: MaturityTierKey;
  domainLens: DomainLens;
  isCommandPaletteOpen: boolean;
  isInspectorOpen: boolean;
  activeInspectorTab: InspectorTab;

  goToHub: () => void;
  openTrack: (trackId: TrackId) => void;
  openMerges: () => void;
  goToMacro: () => void;
  openPillar: (pillarId: string) => void;
  openLesson: (lessonId: string, pillarId?: string) => void;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  toggleTrackFilter: (track: TrackId) => void;
  clearTrackFilters: () => void;
  setShowMergesOnly: (value: boolean) => void;
  setMaturityTier: (tier: MaturityTierKey) => void;
  setDomainLens: (lens: DomainLens) => void;
  setCommandPaletteOpen: (open: boolean) => void;
  toggleInspector: () => void;
  setInspectorOpen: (open: boolean) => void;
  setInspectorTab: (tab: InspectorTab) => void;
}

export interface SimulationSlice {
  isPlaying: boolean;
  currentStepIndex: number;
  isFailureActive: boolean;
  playbackSpeedMs: number;

  playSimulation: () => void;
  pauseSimulation: () => void;
  togglePlaySimulation: () => void;
  stepForward: (totalSteps: number) => void;
  stepBackward: () => void;
  goToStep: (index: number) => void;
  resetSimulation: () => void;
  triggerFailure: () => void;
  clearFailure: () => void;
  toggleFailure: () => void;
  setPlaybackSpeedMs: (ms: number) => void;
}

export interface SandboxSlice {
  isSandboxMode: boolean;
  overlaysByLesson: Record<string, SandboxOverlay>;

  setSandboxMode: (enabled: boolean) => void;
  toggleSandboxMode: () => void;
  addSandboxNode: (lessonId: string, node: DiagramNodeSpec) => void;
  addSandboxEdge: (lessonId: string, edge: DiagramEdgeSpec) => void;
  moveSandboxNode: (
    lessonId: string,
    nodeId: string,
    position: { x: number; y: number }
  ) => void;
  removeSandboxNode: (lessonId: string, nodeId: string) => void;
  importSandboxOverlay: (overlay: SandboxOverlay) => void;
  resetLessonSandbox: (lessonId: string) => void;
}

export interface ProgressSlice {
  completedLessonIds: string[];
  visitedLessonIds: string[];

  toggleLessonComplete: (lessonId: string) => void;
  markLessonComplete: (lessonId: string) => void;
  markLessonVisited: (lessonId: string) => void;
  resetProgress: () => void;
}

export type SystemForgeStore = GraphSlice &
  SimulationSlice &
  SandboxSlice &
  ProgressSlice;

export type SystemForgeSliceCreator<TSlice> = StateCreator<
  SystemForgeStore,
  [['zustand/persist', unknown]],
  [],
  TSlice
>;

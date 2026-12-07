import type {
  DomainLens,
  InspectorTab,
  MaturityTierKey,
  TrackId,
} from '@/types/curriculum';
import type { GraphSlice, SystemForgeSliceCreator } from '@/store/types';

export const createGraphSlice: SystemForgeSliceCreator<GraphSlice> = (set) => ({
  activeView: 'hub',
  activeTrackId: null,
  isSidebarOpen: true,
  zoomLevel: 'macro',
  selectedTrackFilters: [],
  showMergesOnly: false,
  activePillarId: null,
  activeLessonId: null,
  activeMaturityTier: 'good',
  domainLens: 'all',
  isCommandPaletteOpen: false,
  isInspectorOpen: true,
  activeInspectorTab: 'brief',

  goToHub: () =>
    set({
      activeView: 'hub',
      activeTrackId: null,
      zoomLevel: 'macro',
      activePillarId: null,
      activeLessonId: null,
      isPlaying: false,
      currentStepIndex: -1,
      isFailureActive: false,
      isSandboxMode: false,
    }),

  openTrack: (trackId: TrackId) =>
    set({
      activeView: 'track',
      activeTrackId: trackId,
      zoomLevel: 'macro',
      activePillarId: null,
      activeLessonId: null,
      isPlaying: false,
      currentStepIndex: -1,
      isFailureActive: false,
      isSandboxMode: false,
    }),

  openMerges: () =>
    set({
      activeView: 'merges',
      activeTrackId: null,
      zoomLevel: 'macro',
      activePillarId: null,
      activeLessonId: null,
      isPlaying: false,
      currentStepIndex: -1,
      isFailureActive: false,
      isSandboxMode: false,
    }),

  goToMacro: () =>
    set({
      activeView: 'graph',
      activeTrackId: null,
      zoomLevel: 'macro',
      activePillarId: null,
      activeLessonId: null,
      isPlaying: false,
      currentStepIndex: -1,
      isFailureActive: false,
      isSandboxMode: false,
    }),

  openPillar: (pillarId: string) =>
    set({
      activeView: 'graph',
      zoomLevel: 'pillar',
      activePillarId: pillarId,
      activeLessonId: null,
      isPlaying: false,
      currentStepIndex: -1,
      isFailureActive: false,
      isSandboxMode: false,
    }),

  openLesson: (lessonId: string, pillarId?: string) =>
    set((state) => {
      const visitedLessonIds = state.visitedLessonIds.includes(lessonId)
        ? state.visitedLessonIds
        : [...state.visitedLessonIds, lessonId];

      return {
        zoomLevel: 'lesson',
        activeLessonId: lessonId,
        activePillarId:
          pillarId !== undefined ? pillarId : state.activePillarId,
        activeMaturityTier: 'good',
        domainLens: 'all',
        activeInspectorTab: 'brief',
        isInspectorOpen: true,
        isCommandPaletteOpen: false,
        isPlaying: false,
        currentStepIndex: -1,
        isFailureActive: false,
        isSandboxMode: false,
        visitedLessonIds,
      };
    }),

  toggleSidebar: () =>
    set((state) => ({
      isSidebarOpen: !state.isSidebarOpen,
    })),

  setSidebarOpen: (open: boolean) =>
    set({
      isSidebarOpen: open,
    }),

  toggleTrackFilter: (track: TrackId) =>
    set((state) => {
      const exists = state.selectedTrackFilters.includes(track);
      return {
        selectedTrackFilters: exists
          ? state.selectedTrackFilters.filter((item) => item !== track)
          : [...state.selectedTrackFilters, track],
      };
    }),

  clearTrackFilters: () =>
    set({
      selectedTrackFilters: [],
      showMergesOnly: false,
    }),

  setShowMergesOnly: (value: boolean) =>
    set({
      showMergesOnly: value,
    }),

  setMaturityTier: (tier: MaturityTierKey) =>
    set({
      activeMaturityTier: tier,
    }),

  setDomainLens: (lens: DomainLens) =>
    set({
      domainLens: lens,
    }),

  setCommandPaletteOpen: (open: boolean) =>
    set({
      isCommandPaletteOpen: open,
    }),

  toggleInspector: () =>
    set((state) => ({
      isInspectorOpen: !state.isInspectorOpen,
    })),

  setInspectorOpen: (open: boolean) =>
    set({
      isInspectorOpen: open,
    }),

  setInspectorTab: (tab: InspectorTab) =>
    set({
      activeInspectorTab: tab,
      isInspectorOpen: true,
    }),
});

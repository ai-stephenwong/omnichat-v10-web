import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface UiState {
  sidebarCollapsed: boolean;
  sidebarMobileOpen: boolean;
  theme: 'light'; // Dark mode deferred — only light for v1.0
  mediaViewMode: 'grid' | 'list';

  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setSidebarMobileOpen: (open: boolean) => void;
  setMediaViewMode: (mode: 'grid' | 'list') => void;
}

export const useUiStore = create<UiState>()(
  persist(
    (set, get) => ({
      sidebarCollapsed: false,
      sidebarMobileOpen: false,
      theme: 'light' as const,
      mediaViewMode: 'grid' as const,

      toggleSidebar: () =>
        set({ sidebarCollapsed: !get().sidebarCollapsed }),

      setSidebarCollapsed: (sidebarCollapsed) =>
        set({ sidebarCollapsed }),

      setSidebarMobileOpen: (sidebarMobileOpen) =>
        set({ sidebarMobileOpen }),

      setMediaViewMode: (mediaViewMode) =>
        set({ mediaViewMode }),
    }),
    {
      name: 'omnichat-cms-ui',
      partialize: (state) => ({
        sidebarCollapsed: state.sidebarCollapsed,
        mediaViewMode: state.mediaViewMode,
      }),
    },
  ),
);

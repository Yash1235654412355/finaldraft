import { create } from 'zustand';

const storedTheme = (localStorage.getItem('skillfolio-theme') as 'light' | 'dark' | 'system' | null) || 'system';

export type ThemeMode = 'light' | 'dark' | 'system';

interface UiState {
  theme: ThemeMode;
  sidebarOpen: boolean;
  searchOpen: boolean;
  setTheme: (theme: ThemeMode) => void;
  toggleSidebar: () => void;
  setSidebarOpen: (value: boolean) => void;
  setSearchOpen: (value: boolean) => void;
}

export const useUiStore = create<UiState>((set) => ({
  theme: storedTheme,
  sidebarOpen: false,
  searchOpen: false,
  setTheme: (theme) => {
    localStorage.setItem('skillfolio-theme', theme);
    set({ theme });
  },
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setSidebarOpen: (value) => set({ sidebarOpen: value }),
  setSearchOpen: (value) => set({ searchOpen: value })
}));

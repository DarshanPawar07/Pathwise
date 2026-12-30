import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface DarkModeStore {
  isDark: boolean;
  toggle: () => void;
  setDark: (value: boolean) => void;
}

function applyClass(isDark: boolean) {
  if (isDark) {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
}

const getSystemPreference = () =>
  window.matchMedia('(prefers-color-scheme: dark)').matches;

export const useDarkMode = create<DarkModeStore>()(
  persist(
    (set, get) => ({
      isDark: getSystemPreference(),
      toggle: () => {
        const next = !get().isDark;
        applyClass(next);
        set({ isDark: next });
      },
      setDark: (value: boolean) => {
        applyClass(value);
        set({ isDark: value });
      },
    }),
    {
      name: 'skillabus-dark-mode',
      onRehydrateStorage: () => (state) => {
        if (state) applyClass(state.isDark);
      },
    }
  )
);

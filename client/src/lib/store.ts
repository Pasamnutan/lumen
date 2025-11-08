import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { User } from "@shared/schema";

interface AppState {
  user: User | null;
  setUser: (user: User | null) => void;
  updateUserSettings: (settings: Partial<User>) => void;
  demoMode: boolean;
  setDemoMode: (enabled: boolean) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      user: null,
      setUser: (user) => set({ user }),
      updateUserSettings: (settings) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...settings } : null,
        })),
      demoMode: false,
      setDemoMode: (enabled) => set({ demoMode: enabled }),
    }),
    {
      name: "lumen-earth-storage",
      partialize: (state) => ({
        demoMode: state.demoMode,
      }),
    }
  )
);

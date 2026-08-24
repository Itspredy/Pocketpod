import { create } from "zustand";

import { uuid } from "@/lib/id";

export type Toast = { id: string; message: string };

type UiState = {
  toasts: Toast[];
  showToast: (message: string) => void;
  dismissToast: (id: string) => void;
};

export const useUiStore = create<UiState>()((set) => ({
  toasts: [],

  showToast: (message) => {
    const toast = { id: uuid(), message };
    set((s) => ({ toasts: [...s.toasts, toast] }));
    setTimeout(() => {
      set((s) => ({ toasts: s.toasts.filter((t) => t.id !== toast.id) }));
    }, 2600);
  },

  dismissToast: (id) =>
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

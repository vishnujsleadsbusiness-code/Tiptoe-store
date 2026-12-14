"use client";

import { create } from "zustand";

export type ToastTone = "success" | "error" | "info";

export interface Toast {
  id: number;
  title: string;
  description?: string;
  tone: ToastTone;
  action?: { label: string; href: string };
}

interface ToastState {
  toasts: Toast[];
  push: (t: Omit<Toast, "id">) => void;
  dismiss: (id: number) => void;
}

let nextId = 1;

export const useToastStore = create<ToastState>((set, get) => ({
  toasts: [],
  push: (t) => {
    const id = nextId++;
    set({ toasts: [...get().toasts.slice(-3), { ...t, id }] });
    setTimeout(() => get().dismiss(id), 3800);
  },
  dismiss: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),
}));

type Extra = Partial<Pick<Toast, "description" | "action">>;

export const toast = {
  success: (title: string, extra?: Extra) => useToastStore.getState().push({ title, tone: "success", ...extra }),
  error: (title: string, extra?: Extra) => useToastStore.getState().push({ title, tone: "error", ...extra }),
  info: (title: string, extra?: Extra) => useToastStore.getState().push({ title, tone: "info", ...extra }),
};

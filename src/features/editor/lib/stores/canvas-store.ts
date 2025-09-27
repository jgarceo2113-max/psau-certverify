"use client";

import { create } from "zustand";
import type { CanvasState } from "../types";

export const useCanvasStore = create<CanvasState>((set, get) => ({
  canvas: null,
  artboard: null,
  objects: null,
  artboardPreview: null,
  saveStatus: "unsaved",

  setCanvas: (canvas) => set({ canvas }),
  setArtboard: (artboard) => set({ artboard }),
  setObjects: (objects) => set({ objects }),
  setArtboardPreview: (artboardPreview) => set({ artboardPreview }),
  setSaveStatus: (saveStatus) => set({ saveStatus }),
}));

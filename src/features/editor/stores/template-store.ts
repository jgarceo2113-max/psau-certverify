// 'use client'

// import { create } from 'zustand';
// import { TemplateState } from '../types/misc';

// export const useTemplateStore = create<TemplateState>((set) => ({
//   name: '',
//   size: { w: 0, h: 0, label: '' },
//   meta: {},
//   id: null,

//   setName: (name) => set({ name }),
//   setSize: (w, h, label) => set({ size: { w, h, label } }),
//   setMeta: (meta) => set({ meta }),
//   setId: (id) => set({ id }),
// }));

"use client";

import { create } from "zustand";
import type { TemplateState } from "../types/canvas";

export const useTemplateStore = create<TemplateState>((set) => ({
  name: "Test Template Store",
  size: { w: 1056, h: 816, label: "Letter (Short Bond)" },
  meta: { isPortrait: false, searchTags: ["apple", "iphone", "mac", "ipod"] },
  id: null,
  // name: null,
  // size: null,
  // meta: {},
  // id: null,
  jsonId: null,

  setName: (name) => set({ name }),
  setSize: (w, h, label) => set({ size: { w, h, label } }),
  setMeta: (meta) => set({ meta }),
  setId: (id) => set({ id }),
  setJsonId: (jsonId) => set({ jsonId }),
}));

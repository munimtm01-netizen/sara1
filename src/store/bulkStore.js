import { create } from 'zustand'

export const useBulkStore = create((set) => ({
  selectedTemplate: null,
  setSelectedTemplate: (t) => set({ selectedTemplate: t }),

  images: [],
  setImages: (imgs) => set({ images: imgs }),
  addImages: (newImgs) => set((s) => ({ images: [...s.images, ...newImgs] })),
  removeImage: (idx) => set((s) => ({ images: s.images.filter((_, i) => i !== idx) })),
  reorderImages: (from, to) => set((s) => {
    const arr = [...s.images]
    const [item] = arr.splice(from, 1)
    arr.splice(to, 0, item)
    return { images: arr }
  }),

  headlines: '',
  setHeadlines: (h) => set({ headlines: h }),

  outputFolder: '',
  setOutputFolder: (f) => set({ outputFolder: f }),

  startNum: 1,
  setStartNum: (n) => set({ startNum: n }),

  padding: 3,
  setPadding: (p) => set({ padding: p }),

  namingPattern: '{num}_{imagename}',
  setNamingPattern: (p) => set({ namingPattern: p }),

  isRunning: false,
  setIsRunning: (v) => set({ isRunning: v }),

  progress: { current: 0, total: 0 },
  setProgress: (p) => set({ progress: p }),

  logs: [],
  addLog: (entry) => set((s) => ({ logs: [...s.logs, entry] })),
  clearLogs: () => set({ logs: [] }),

  outputFiles: [],
  setOutputFiles: (f) => set({ outputFiles: f }),
  addOutputFile: (f) => set((s) => ({ outputFiles: [...s.outputFiles, f] })),
}))

import { create } from 'zustand'

export const CANVAS_PRESETS = {
  'Instagram Portrait': { width: 1080, height: 1350 },
  'Instagram Post': { width: 1080, height: 1080 },
  'YouTube Thumbnail': { width: 1280, height: 720 },
  'Facebook Post': { width: 1200, height: 630 },
  'Twitter/X': { width: 1600, height: 900 },
}

export const useEditorStore = create((set, get) => ({
  fabricCanvas: null,
  setFabricCanvas: (canvas) => set({ fabricCanvas: canvas }),

  canvasSize: { width: 1080, height: 1350 },
  setCanvasSize: (size) => set({ canvasSize: size }),

  selectedObject: null,
  setSelectedObject: (obj) => set({ selectedObject: obj }),

  layers: [],
  setLayers: (layers) => set({ layers }),

  history: [],
  historyIndex: -1,
  pushHistory: (json) => set((s) => {
    const trimmed = s.history.slice(0, s.historyIndex + 1)
    const newHistory = [...trimmed, json].slice(-50)
    return { history: newHistory, historyIndex: newHistory.length - 1 }
  }),
  undo: () => {
    const { fabricCanvas, history, historyIndex } = get()
    if (!fabricCanvas || historyIndex <= 0) return
    const newIdx = historyIndex - 1
    set({ historyIndex: newIdx })
    fabricCanvas.loadFromJSON(history[newIdx], () => fabricCanvas.renderAll())
  },
  redo: () => {
    const { fabricCanvas, history, historyIndex } = get()
    if (!fabricCanvas || historyIndex >= history.length - 1) return
    const newIdx = historyIndex + 1
    set({ historyIndex: newIdx })
    fabricCanvas.loadFromJSON(history[newIdx], () => fabricCanvas.renderAll())
  },

  zoom: 1,
  setZoom: (zoom) => set({ zoom: Math.max(0.1, Math.min(zoom, 4)) }),

  contextMenu: null,
  setContextMenu: (menu) => set({ contextMenu: menu }),
}))

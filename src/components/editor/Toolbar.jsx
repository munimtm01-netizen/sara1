import React, { useRef } from 'react'
import * as fabric from 'fabric'
import { useEditorStore, CANVAS_PRESETS } from '../../store/editorStore'
import {
  addTextToCanvas, addRectToCanvas, addEllipseToCanvas,
  addTriangleToCanvas, addLineToCanvas, addImageToCanvas,
} from '../../utils/fabricHelpers'
import Button from '../shared/Button'

const isElectron = typeof window !== 'undefined' && !!window.electronAPI

export default function Toolbar({ onSaveTemplate, onLoadTemplate, onExportPng }) {
  const { fabricCanvas, canvasSize, setCanvasSize, undo, redo } = useEditorStore()
  const fileInputRef = useRef(null)
  const logoInputRef = useRef(null)
  const bgInputRef = useRef(null)

  const handleAddImage = async (e) => {
    const file = e.target.files?.[0]
    if (!file || !fabricCanvas) return
    const url = URL.createObjectURL(file)
    await addImageToCanvas(fabricCanvas, url)
    e.target.value = ''
  }

  const handleAddLogo = async (e) => {
    const file = e.target.files?.[0]
    if (!file || !fabricCanvas) return
    const url = URL.createObjectURL(file)
    const img = await addImageToCanvas(fabricCanvas, url)
    const r = Math.min(img.width, img.height) / 2
    img.set({ clipPath: new fabric.Circle({ radius: r, originX: 'center', originY: 'center' }) })
    fabricCanvas.renderAll()
    e.target.value = ''
  }

  const handleBgImage = async (e) => {
    const file = e.target.files?.[0]
    if (!file || !fabricCanvas) return
    const url = URL.createObjectURL(file)
    await addImageToCanvas(fabricCanvas, url, {
      left: 0,
      top: 0,
      scaleX: fabricCanvas.width / 1,
      scaleY: fabricCanvas.height / 1,
      selectable: true,
    })
    e.target.value = ''
  }

  const handleSizeChange = (e) => {
    const preset = CANVAS_PRESETS[e.target.value]
    if (preset) setCanvasSize(preset)
  }

  return (
    <div className="flex items-center gap-2 px-3 py-2 bg-surface border-b border-border flex-wrap">
      {/* Canvas size selector */}
      <select
        className="bg-bg border border-border rounded-lg px-2 py-1.5 text-xs text-text cursor-pointer"
        onChange={handleSizeChange}
        defaultValue="Instagram Portrait"
      >
        {Object.keys(CANVAS_PRESETS).map((name) => (
          <option key={name} value={name}>{name} ({CANVAS_PRESETS[name].width}×{CANVAS_PRESETS[name].height})</option>
        ))}
      </select>

      <div className="w-px h-5 bg-border" />

      {/* Undo / Redo */}
      <Button variant="ghost" onClick={undo} title="Undo (Ctrl+Z)">↩ Undo</Button>
      <Button variant="ghost" onClick={redo} title="Redo (Ctrl+Y)">↪ Redo</Button>

      <div className="w-px h-5 bg-border" />

      {/* Add elements */}
      <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleAddImage} />
      <Button variant="ghost" onClick={() => fileInputRef.current?.click()} title="Add Image">📷 Image</Button>

      <Button variant="ghost" onClick={() => fabricCanvas && addTextToCanvas(fabricCanvas)} title="Add Text">T Text</Button>
      <Button variant="ghost" onClick={() => fabricCanvas && addRectToCanvas(fabricCanvas)} title="Rectangle">▭ Rect</Button>
      <Button variant="ghost" onClick={() => fabricCanvas && addEllipseToCanvas(fabricCanvas)} title="Ellipse">○ Ellipse</Button>
      <Button variant="ghost" onClick={() => fabricCanvas && addTriangleToCanvas(fabricCanvas)} title="Triangle">🔷 Triangle</Button>
      <Button variant="ghost" onClick={() => fabricCanvas && addLineToCanvas(fabricCanvas)} title="Line">➖ Line</Button>

      <input ref={logoInputRef} type="file" accept="image/*" className="hidden" onChange={handleAddLogo} />
      <Button variant="ghost" onClick={() => logoInputRef.current?.click()} title="Add Logo (clipped to circle)">🖼 Logo</Button>

      <div className="w-px h-5 bg-border" />

      {/* Background color */}
      <label className="flex items-center gap-1.5 text-xs text-text-muted cursor-pointer">
        <span>BG</span>
        <input
          type="color"
          defaultValue="#ffffff"
          className="w-6 h-6 rounded cursor-pointer border border-border bg-transparent"
          onChange={(e) => {
            if (fabricCanvas) {
              fabricCanvas.setBackgroundColor(e.target.value, () => fabricCanvas.renderAll())
            }
          }}
        />
      </label>

      <input ref={bgInputRef} type="file" accept="image/*" className="hidden" onChange={handleBgImage} />
      <Button variant="ghost" onClick={() => bgInputRef.current?.click()}>🌄 BG Image</Button>

      <div className="flex-1" />

      {/* Template actions */}
      <Button variant="ghost" onClick={onLoadTemplate}>📂 Load Template</Button>
      <Button variant="secondary" onClick={onSaveTemplate}>💾 Save Template</Button>
      <Button variant="primary" onClick={onExportPng}>⬇ Export PNG</Button>
    </div>
  )
}

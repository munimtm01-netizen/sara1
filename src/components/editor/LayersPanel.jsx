import React from 'react'
import { useEditorStore } from '../../store/editorStore'
import { syncLayers } from '../../utils/fabricHelpers'

const TYPE_ICONS = {
  textbox: 'T',
  'i-text': 'T',
  text: 'T',
  image: '🖼',
  rect: '▭',
  ellipse: '○',
  triangle: '△',
  line: '—',
}

const ROLE_COLORS = {
  background: 'text-blue-400',
  headline: 'text-yellow-400',
}

export default function LayersPanel() {
  const { layers, fabricCanvas, setSelectedObject, setLayers } = useEditorStore()

  const selectLayer = (obj) => {
    if (!fabricCanvas) return
    fabricCanvas.setActiveObject(obj)
    fabricCanvas.renderAll()
    setSelectedObject(obj)
  }

  const toggleVisible = (e, obj) => {
    e.stopPropagation()
    obj.set('visible', !obj.visible)
    fabricCanvas?.renderAll()
    syncLayers(fabricCanvas, setLayers)
  }

  const toggleLock = (e, obj) => {
    e.stopPropagation()
    const locked = obj.lockMovementX && obj.lockMovementY
    obj.set({
      lockMovementX: !locked,
      lockMovementY: !locked,
      lockRotation: !locked,
      lockScalingX: !locked,
      lockScalingY: !locked,
    })
    syncLayers(fabricCanvas, setLayers)
  }

  const deleteLayer = (e, obj) => {
    e.stopPropagation()
    fabricCanvas?.remove(obj)
    fabricCanvas?.renderAll()
    syncLayers(fabricCanvas, setLayers)
  }

  const bringForward = (e, obj) => {
    e.stopPropagation()
    fabricCanvas?.bringForward(obj)
    fabricCanvas?.renderAll()
    syncLayers(fabricCanvas, setLayers)
  }

  const sendBackward = (e, obj) => {
    e.stopPropagation()
    fabricCanvas?.sendBackwards(obj)
    fabricCanvas?.renderAll()
    syncLayers(fabricCanvas, setLayers)
  }

  return (
    <div className="w-48 bg-surface border-r border-border flex flex-col shrink-0 overflow-hidden">
      <div className="px-3 py-2 text-xs font-semibold text-text-muted uppercase tracking-wider border-b border-border">
        Layers
      </div>
      <div className="flex-1 overflow-y-auto">
        {layers.length === 0 && (
          <div className="px-3 py-4 text-xs text-text-muted text-center">No objects yet</div>
        )}
        {layers.map((layer, i) => {
          const isSelected = fabricCanvas?.getActiveObject() === layer.object
          const locked = layer.object.lockMovementX && layer.object.lockMovementY
          return (
            <div
              key={layer.id}
              onClick={() => selectLayer(layer.object)}
              className={`group flex items-center gap-1 px-2 py-1.5 cursor-pointer border-b border-border/50 transition-panel
                ${isSelected ? 'bg-accent/20 border-l-2 border-l-accent' : 'hover:bg-border/50'}`}
            >
              {/* Type icon */}
              <span className="text-xs w-4 text-center shrink-0 text-text-muted">
                {TYPE_ICONS[layer.type] || '?'}
              </span>

              {/* Label */}
              <span className={`flex-1 text-xs truncate ${ROLE_COLORS[layer.role] || 'text-text'}`}>
                {layer.label}
                {layer.role && <span className="ml-1 opacity-60">({layer.role})</span>}
              </span>

              {/* Controls */}
              <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-panel">
                <button
                  onClick={(e) => bringForward(e, layer.object)}
                  className="p-0.5 text-text-muted hover:text-text text-xs"
                  title="Bring Forward"
                >↑</button>
                <button
                  onClick={(e) => sendBackward(e, layer.object)}
                  className="p-0.5 text-text-muted hover:text-text text-xs"
                  title="Send Backward"
                >↓</button>
                <button
                  onClick={(e) => toggleVisible(e, layer.object)}
                  className="p-0.5 text-text-muted hover:text-text text-xs"
                  title={layer.visible === false ? 'Show' : 'Hide'}
                >{layer.visible === false ? '🙈' : '👁'}</button>
                <button
                  onClick={(e) => toggleLock(e, layer.object)}
                  className="p-0.5 text-text-muted hover:text-text text-xs"
                  title={locked ? 'Unlock' : 'Lock'}
                >{locked ? '🔒' : '🔓'}</button>
                <button
                  onClick={(e) => deleteLayer(e, layer.object)}
                  className="p-0.5 text-danger hover:text-red-400 text-xs"
                  title="Delete"
                >✕</button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

import React, { useEffect, useRef } from 'react'
import { useEditorStore } from '../../store/editorStore'
import { setObjectRole } from '../../utils/fabricHelpers'
import { syncLayers } from '../../utils/fabricHelpers'

export default function ContextMenu() {
  const { contextMenu, setContextMenu, fabricCanvas, setLayers } = useEditorStore()
  const ref = useRef(null)

  useEffect(() => {
    if (!contextMenu) return
    const close = () => setContextMenu(null)
    window.addEventListener('click', close)
    window.addEventListener('keydown', (e) => { if (e.key === 'Escape') close() })
    return () => window.removeEventListener('click', close)
  }, [contextMenu, setContextMenu])

  if (!contextMenu) return null

  const { x, y, object } = contextMenu

  const doRole = (role) => {
    setObjectRole(object, role)
    syncLayers(fabricCanvas, setLayers)
    setContextMenu(null)
  }

  const doDelete = () => {
    fabricCanvas?.remove(object)
    fabricCanvas?.renderAll()
    syncLayers(fabricCanvas, setLayers)
    setContextMenu(null)
  }

  const menuItems = [
    { label: '🖼 Mark as Background Image', action: () => doRole('background') },
    { label: '📰 Mark as Headline Text', action: () => doRole('headline') },
    { label: '✖ Remove Role', action: () => doRole(null) },
    null,
    { label: '↑ Bring Forward', action: () => { fabricCanvas?.bringForward(object); fabricCanvas?.renderAll(); setContextMenu(null) } },
    { label: '↓ Send Backward', action: () => { fabricCanvas?.sendBackwards(object); fabricCanvas?.renderAll(); setContextMenu(null) } },
    null,
    { label: '🗑 Delete', action: doDelete, danger: true },
  ]

  // Adjust position to stay in viewport
  const left = Math.min(x, window.innerWidth - 200)
  const top = Math.min(y, window.innerHeight - 300)

  return (
    <div
      ref={ref}
      className="fixed z-50 bg-surface border border-border rounded-lg shadow-2xl py-1 w-48"
      style={{ left, top }}
      onClick={(e) => e.stopPropagation()}
    >
      {menuItems.map((item, i) =>
        item === null ? (
          <div key={i} className="my-1 border-t border-border" />
        ) : (
          <button
            key={i}
            onClick={item.action}
            className={`w-full text-left px-3 py-2 text-xs transition-panel
              ${item.danger ? 'text-danger hover:bg-red-900/20' : 'text-text hover:bg-border'}`}
          >
            {item.label}
          </button>
        )
      )}
    </div>
  )
}

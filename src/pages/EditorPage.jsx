import React, { useRef, useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import Canvas from '../components/editor/Canvas'
import Toolbar from '../components/editor/Toolbar'
import LayersPanel from '../components/editor/LayersPanel'
import PropertiesPanel from '../components/editor/PropertiesPanel'
import ContextMenu from '../components/editor/ContextMenu'
import Modal from '../components/shared/Modal'
import Button from '../components/shared/Button'
import { useEditorStore } from '../store/editorStore'
import { serializeTemplate, deserializeTemplate } from '../utils/templateSerializer'
import { v4 as uuidv4 } from 'uuid'

const isElectron = typeof window !== 'undefined' && !!window.electronAPI

export default function EditorPage() {
  const containerRef = useRef(null)
  const navigate = useNavigate()
  const { fabricCanvas, undo, redo } = useEditorStore()

  const [saveModalOpen, setSaveModalOpen] = useState(false)
  const [loadModalOpen, setLoadModalOpen] = useState(false)
  const [templateName, setTemplateName] = useState('')
  const [templates, setTemplates] = useState([])
  const [saving, setSaving] = useState(false)

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e) => {
      if (e.ctrlKey || e.metaKey) {
        if (e.key === 'z') { e.preventDefault(); undo() }
        if (e.key === 'y') { e.preventDefault(); redo() }
        if (e.key === 's') { e.preventDefault(); setSaveModalOpen(true) }
      }
      if (e.key === 'Delete' || e.key === 'Backspace') {
        const active = fabricCanvas?.getActiveObject()
        if (active && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
          fabricCanvas.remove(active)
          fabricCanvas.renderAll()
        }
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [fabricCanvas, undo, redo])

  const handleSaveTemplate = async () => {
    if (!fabricCanvas || !templateName.trim()) return
    setSaving(true)
    try {
      const { fabricJson, thumbnail, canvasWidth, canvasHeight } = serializeTemplate(fabricCanvas, templateName)
      const template = {
        id: uuidv4(),
        name: templateName.trim(),
        canvas_width: canvasWidth,
        canvas_height: canvasHeight,
        thumbnail,
        fabric_json: fabricJson,
      }
      if (isElectron) {
        await window.electronAPI.saveTemplate(template)
      } else {
        const saved = JSON.parse(localStorage.getItem('templates') || '[]')
        saved.push(template)
        localStorage.setItem('templates', JSON.stringify(saved))
      }
      setSaveModalOpen(false)
      setTemplateName('')
    } finally {
      setSaving(false)
    }
  }

  const loadTemplateList = async () => {
    if (isElectron) {
      const res = await window.electronAPI.getTemplates()
      setTemplates(res.templates || [])
    } else {
      setTemplates(JSON.parse(localStorage.getItem('templates') || '[]'))
    }
  }

  const handleLoadTemplate = async (template) => {
    if (!fabricCanvas) return
    await deserializeTemplate(fabricCanvas, template.fabric_json)
    setLoadModalOpen(false)
  }

  const handleExportPng = async () => {
    if (!fabricCanvas) return
    const dataUrl = fabricCanvas.toDataURL({ format: 'png', multiplier: 1 })
    if (isElectron) {
      const result = await window.electronAPI.openDialog({
        title: 'Save PNG',
        defaultPath: 'design.png',
        filters: [{ name: 'PNG Image', extensions: ['png'] }],
        properties: ['openFile'],
      })
    } else {
      const a = document.createElement('a')
      a.href = dataUrl
      a.download = 'design.png'
      a.click()
    }
  }

  return (
    <div className="flex flex-col h-full bg-bg">
      {/* Toolbar */}
      <Toolbar
        onSaveTemplate={() => setSaveModalOpen(true)}
        onLoadTemplate={() => { loadTemplateList(); setLoadModalOpen(true) }}
        onExportPng={handleExportPng}
      />

      {/* Main area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Layers panel */}
        <LayersPanel />

        {/* Canvas area */}
        <div ref={containerRef} className="flex-1 bg-[#141420] overflow-hidden relative">
          <Canvas containerRef={containerRef} />
          <ContextMenu />
        </div>

        {/* Properties panel */}
        <PropertiesPanel />
      </div>

      {/* Save Template Modal */}
      <Modal open={saveModalOpen} onClose={() => setSaveModalOpen(false)} title="Save as Template">
        <div className="flex flex-col gap-4">
          <div>
            <label className="block text-xs text-text-muted mb-1">Template Name</label>
            <input
              type="text"
              value={templateName}
              onChange={(e) => setTemplateName(e.target.value)}
              placeholder="e.g. Science World Default"
              className="w-full bg-bg border border-border rounded-lg px-3 py-2 text-sm text-text"
              onKeyDown={(e) => { if (e.key === 'Enter') handleSaveTemplate() }}
              autoFocus
            />
          </div>
          <div className="flex gap-2 justify-end">
            <Button variant="ghost" onClick={() => setSaveModalOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleSaveTemplate} disabled={!templateName.trim() || saving}>
              {saving ? 'Saving...' : 'Save Template'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Load Template Modal */}
      <Modal open={loadModalOpen} onClose={() => setLoadModalOpen(false)} title="Load Template" width={600}>
        <div className="flex flex-col gap-3">
          {templates.length === 0 ? (
            <div className="text-center py-8 text-text-muted text-sm">No templates saved yet. Create a design and save it as a template.</div>
          ) : (
            <div className="grid grid-cols-3 gap-3 max-h-80 overflow-y-auto">
              {templates.map((t) => (
                <button
                  key={t.id}
                  onClick={() => handleLoadTemplate(t)}
                  className="bg-bg border border-border rounded-lg p-2 text-left hover:border-accent transition-panel group"
                >
                  {t.thumbnail && (
                    <img
                      src={t.thumbnail}
                      alt={t.name}
                      className="w-full aspect-video object-contain rounded mb-2 bg-[#222]"
                    />
                  )}
                  <div className="text-xs font-medium text-text truncate">{t.name}</div>
                  <div className="text-xs text-text-muted">{t.canvas_width}×{t.canvas_height}</div>
                </button>
              ))}
            </div>
          )}
          <div className="flex justify-end">
            <Button variant="ghost" onClick={() => setLoadModalOpen(false)}>Close</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Button from '../components/shared/Button'
import Modal from '../components/shared/Modal'
import { v4 as uuidv4 } from 'uuid'

const isElectron = typeof window !== 'undefined' && !!window.electronAPI

export default function TemplatesPage() {
  const navigate = useNavigate()
  const [templates, setTemplates] = useState([])
  const [search, setSearch] = useState('')
  const [filterSize, setFilterSize] = useState('')
  const [deleteId, setDeleteId] = useState(null)

  useEffect(() => {
    loadTemplates()
  }, [])

  const loadTemplates = async () => {
    if (isElectron) {
      const res = await window.electronAPI.getTemplates()
      setTemplates(res.templates || [])
    } else {
      setTemplates(JSON.parse(localStorage.getItem('templates') || '[]'))
    }
  }

  const handleDelete = async (id) => {
    if (isElectron) {
      await window.electronAPI.deleteTemplate(id)
    } else {
      const saved = JSON.parse(localStorage.getItem('templates') || '[]')
      localStorage.setItem('templates', JSON.stringify(saved.filter((t) => t.id !== id)))
    }
    setDeleteId(null)
    loadTemplates()
  }

  const handleExport = (template) => {
    const data = JSON.stringify(template, null, 2)
    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${template.name.replace(/\s+/g, '_')}.swt`
    a.click()
  }

  const handleImport = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.swt,.json'
    input.onchange = async (e) => {
      const file = e.target.files[0]
      if (!file) return
      const text = await file.text()
      const data = JSON.parse(text)
      const template = { ...data, id: uuidv4(), created_at: new Date().toISOString(), updated_at: new Date().toISOString() }
      if (isElectron) {
        await window.electronAPI.saveTemplate(template)
      } else {
        const saved = JSON.parse(localStorage.getItem('templates') || '[]')
        saved.push(template)
        localStorage.setItem('templates', JSON.stringify(saved))
      }
      loadTemplates()
    }
    input.click()
  }

  const sizes = [...new Set(templates.map((t) => `${t.canvas_width}×${t.canvas_height}`))]

  const filtered = templates.filter((t) => {
    const matchSearch = !search || t.name.toLowerCase().includes(search.toLowerCase())
    const matchSize = !filterSize || `${t.canvas_width}×${t.canvas_height}` === filterSize
    return matchSearch && matchSize
  })

  return (
    <div className="h-full flex flex-col bg-bg">
      {/* Header */}
      <div className="flex items-center gap-3 px-5 py-3 bg-surface border-b border-border">
        <h1 className="text-base font-semibold text-text">Templates</h1>
        <div className="flex-1" />
        <Button variant="ghost" onClick={handleImport}>⬆ Import .swt</Button>
        <Button variant="primary" onClick={() => navigate('/editor')}>+ New Template</Button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 px-5 py-3 border-b border-border">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search templates..."
          className="bg-surface border border-border rounded-lg px-3 py-1.5 text-sm text-text w-60"
        />
        <select
          value={filterSize}
          onChange={(e) => setFilterSize(e.target.value)}
          className="bg-surface border border-border rounded-lg px-2 py-1.5 text-sm text-text"
        >
          <option value="">All sizes</option>
          {sizes.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <span className="text-xs text-text-muted">{filtered.length} template{filtered.length !== 1 ? 's' : ''}</span>
      </div>

      {/* Grid */}
      <div className="flex-1 overflow-y-auto p-5">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-text-muted gap-3">
            <div className="text-4xl">📋</div>
            <div className="text-sm">No templates yet. Create a design in the Editor and save it as a template.</div>
            <Button variant="primary" onClick={() => navigate('/editor')}>Open Editor</Button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filtered.map((t) => (
              <div
                key={t.id}
                className="bg-surface border border-border rounded-xl overflow-hidden hover:border-accent transition-panel group"
              >
                {/* Thumbnail */}
                <div className="bg-[#111] aspect-video flex items-center justify-center">
                  {t.thumbnail ? (
                    <img src={t.thumbnail} alt={t.name} className="max-w-full max-h-full object-contain" />
                  ) : (
                    <span className="text-text-muted text-2xl">🖼</span>
                  )}
                </div>

                {/* Info */}
                <div className="p-3">
                  <div className="text-sm font-medium text-text truncate">{t.name}</div>
                  <div className="text-xs text-text-muted mt-0.5">
                    {t.canvas_width}×{t.canvas_height}
                    <span className="mx-1">·</span>
                    {new Date(t.created_at || t.updated_at).toLocaleDateString()}
                  </div>
                </div>

                {/* Actions */}
                <div className="px-3 pb-3 flex gap-1.5">
                  <Button
                    variant="primary"
                    className="flex-1 text-xs"
                    onClick={() => {
                      // Load into editor
                      sessionStorage.setItem('loadTemplateId', t.id)
                      navigate('/editor')
                    }}
                  >✏ Edit</Button>
                  <Button
                    variant="secondary"
                    className="text-xs"
                    onClick={() => {
                      sessionStorage.setItem('bulkTemplateId', t.id)
                      navigate('/bulk')
                    }}
                  >⚡</Button>
                  <Button
                    variant="ghost"
                    className="text-xs"
                    onClick={() => handleExport(t)}
                  >⬇</Button>
                  <Button
                    variant="danger"
                    className="text-xs"
                    onClick={() => setDeleteId(t.id)}
                  >🗑</Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Delete confirmation modal */}
      <Modal open={!!deleteId} onClose={() => setDeleteId(null)} title="Delete Template" width={380}>
        <div className="flex flex-col gap-4">
          <p className="text-sm text-text-muted">Are you sure you want to delete this template? This cannot be undone.</p>
          <div className="flex gap-2 justify-end">
            <Button variant="ghost" onClick={() => setDeleteId(null)}>Cancel</Button>
            <Button variant="danger" onClick={() => handleDelete(deleteId)}>Delete</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

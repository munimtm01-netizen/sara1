import React, { useEffect, useState, useCallback } from 'react'
import ImageDropZone from '../components/bulk/ImageDropZone'
import HeadlinesBox from '../components/bulk/HeadlinesBox'
import ProgressPanel from '../components/bulk/ProgressPanel'
import Button from '../components/shared/Button'
import { useBulkStore } from '../store/bulkStore'
import { renderPost } from '../utils/imageProcessor'
import Papa from 'papaparse'

const isElectron = typeof window !== 'undefined' && !!window.electronAPI

export default function BulkPage() {
  const {
    selectedTemplate, setSelectedTemplate,
    images, headlines,
    outputFolder, setOutputFolder,
    startNum, setStartNum,
    padding, setPadding,
    namingPattern, setNamingPattern,
    isRunning, setIsRunning,
    progress, setProgress,
    addLog, clearLogs,
    setOutputFiles, addOutputFile,
  } = useBulkStore()

  const [templates, setTemplates] = useState([])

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

  const handleFolderPick = async () => {
    if (isElectron) {
      const res = await window.electronAPI.folderDialog()
      if (!res.canceled && res.filePaths[0]) setOutputFolder(res.filePaths[0])
    } else {
      setOutputFolder('/tmp/output')
    }
  }

  const handleCsvImport = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.csv'
    input.onchange = (e) => {
      const file = e.target.files[0]
      if (!file) return
      Papa.parse(file, {
        header: true,
        complete: (result) => {
          const headlineLines = result.data.map((r) => r.headline || r.Headline || '').filter(Boolean)
          useBulkStore.setState({ headlines: headlineLines.join('\n') })
        },
      })
    }
    input.click()
  }

  const headlineLines = headlines.split('\n').filter((l) => l.trim() !== '')
  const canGenerate = selectedTemplate && images.length > 0 && headlineLines.length > 0 && outputFolder && !isRunning

  const handleGenerate = useCallback(async () => {
    if (!canGenerate) return
    setIsRunning(true)
    clearLogs()
    setOutputFiles([])
    setProgress({ current: 0, total: images.length })

    const pairs = images.slice(0, Math.min(images.length, headlineLines.length)).map((img, i) => ({
      imagePath: img.path || img.file?.path || img.name,
      imageFile: img.file || null,
      headline: headlineLines[i],
    }))

    // Renderer-side generation using Fabric.js
    for (let i = 0; i < pairs.length; i++) {
      const pair = pairs[i]
      const num = String(startNum + i).padStart(padding, '0')
      const baseName = pair.imagePath.split(/[\\/]/).pop().replace(/\.[^.]+$/, '')
      const fileName = namingPattern
        .replace('{num}', num)
        .replace('{imagename}', baseName) + '.png'

      addLog({ type: 'processing', message: `Processing ${fileName}...` })
      setProgress({ current: i + 1, total: pairs.length })

      try {
        // Read image as data URL if we have a File object
        let imageDataUrl = null
        if (pair.imageFile) {
          imageDataUrl = await new Promise((resolve) => {
            const reader = new FileReader()
            reader.onload = (e) => resolve(e.target.result)
            reader.readAsDataURL(pair.imageFile)
          })
        } else if (pair.imagePath && isElectron) {
          const res = await window.electronAPI.readFile(pair.imagePath)
          if (res.success) imageDataUrl = res.dataUrl
        }

        const dataUrl = await renderPost(selectedTemplate.fabric_json, pair.imagePath, pair.headline, imageDataUrl)

        if (isElectron && outputFolder) {
          const outPath = outputFolder + '/' + fileName
          await window.electronAPI.saveBulkFile({ dataUrl, filePath: outPath })
          addLog({ type: 'saved', message: `✓ Saved ${fileName}` })
          addOutputFile({ fileName, outPath, preview: dataUrl })
        } else {
          addLog({ type: 'saved', message: `✓ Generated ${fileName}` })
          addOutputFile({ fileName, preview: dataUrl })
        }
      } catch (err) {
        addLog({ type: 'error', message: `✕ ${fileName}: ${err.message}` })
      }

      // Yield to UI
      await new Promise((r) => setTimeout(r, 10))
    }

    addLog({ type: 'saved', message: `✅ Done! ${pairs.length} posts generated.` })
    setIsRunning(false)
  }, [canGenerate, images, headlineLines, selectedTemplate, outputFolder, startNum, padding, namingPattern])

  return (
    <div className="h-full flex overflow-hidden">
      {/* Left: Template + Settings */}
      <div className="w-64 bg-surface border-r border-border flex flex-col overflow-y-auto shrink-0">
        <div className="px-4 py-3 border-b border-border">
          <h2 className="text-sm font-semibold text-text">Template & Settings</h2>
        </div>

        <div className="p-4 flex flex-col gap-4">
          {/* Template picker */}
          <div>
            <label className="block text-xs text-text-muted mb-1.5 uppercase tracking-wider">Template</label>
            <select
              value={selectedTemplate?.id || ''}
              onChange={(e) => setSelectedTemplate(templates.find((t) => t.id === e.target.value) || null)}
              className="w-full bg-bg border border-border rounded-lg px-2 py-2 text-sm text-text"
            >
              <option value="">— Select a template —</option>
              {templates.map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
            <Button variant="ghost" className="mt-2 w-full text-xs" onClick={loadTemplates}>↺ Refresh</Button>
          </div>

          {/* Template preview */}
          {selectedTemplate?.thumbnail && (
            <img
              src={selectedTemplate.thumbnail}
              alt={selectedTemplate.name}
              className="w-full rounded-lg border border-border bg-[#222]"
            />
          )}

          {/* Output settings */}
          <div className="flex flex-col gap-3">
            <label className="text-xs text-text-muted uppercase tracking-wider">Output Settings</label>

            <div>
              <label className="block text-xs text-text-muted mb-1">Output Folder</label>
              <div className="flex gap-1">
                <input
                  type="text"
                  value={outputFolder}
                  readOnly
                  placeholder="Choose folder..."
                  className="flex-1 bg-bg border border-border rounded px-2 py-1 text-xs text-text min-w-0"
                />
                <Button variant="secondary" onClick={handleFolderPick} className="shrink-0 text-xs px-2">📁</Button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs text-text-muted mb-1">Start #</label>
                <input
                  type="number"
                  value={startNum}
                  min={1}
                  onChange={(e) => setStartNum(Number(e.target.value))}
                  className="w-full bg-bg border border-border rounded px-2 py-1 text-xs text-text"
                />
              </div>
              <div>
                <label className="block text-xs text-text-muted mb-1">Padding</label>
                <select
                  value={padding}
                  onChange={(e) => setPadding(Number(e.target.value))}
                  className="w-full bg-bg border border-border rounded px-2 py-1 text-xs text-text"
                >
                  {[1, 2, 3, 4, 5].map((p) => (
                    <option key={p} value={p}>{String(1).padStart(p, '0')} ({p}d)</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs text-text-muted mb-1">Naming Pattern</label>
              <input
                type="text"
                value={namingPattern}
                onChange={(e) => setNamingPattern(e.target.value)}
                className="w-full bg-bg border border-border rounded px-2 py-1 text-xs text-text font-mono"
              />
              <div className="text-xs text-text-muted mt-0.5">
                {'{num}'} = number, {'{imagename}'} = filename
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Middle: Images + Headlines */}
      <div className="flex-1 flex flex-col overflow-y-auto border-r border-border">
        <div className="px-4 py-3 border-b border-border flex items-center justify-between">
          <h2 className="text-sm font-semibold text-text">Images & Headlines</h2>
          <Button variant="ghost" className="text-xs" onClick={handleCsvImport}>📄 Import CSV</Button>
        </div>
        <div className="p-4 flex flex-col gap-5">
          <ImageDropZone />
          <HeadlinesBox />
        </div>
      </div>

      {/* Right: Progress + Preview */}
      <div className="w-80 bg-surface flex flex-col overflow-y-auto shrink-0">
        <div className="px-4 py-3 border-b border-border">
          <h2 className="text-sm font-semibold text-text">Generate & Export</h2>
        </div>
        <div className="p-4">
          <ProgressPanel onGenerate={handleGenerate} />
        </div>
      </div>
    </div>
  )
}

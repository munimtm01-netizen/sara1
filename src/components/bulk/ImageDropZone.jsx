import React, { useRef, useState, useCallback } from 'react'
import { useBulkStore } from '../../store/bulkStore'

export default function ImageDropZone() {
  const { images, addImages, removeImage } = useBulkStore()
  const inputRef = useRef(null)
  const [dragging, setDragging] = useState(false)

  const processFiles = useCallback((files) => {
    const imgFiles = Array.from(files).filter((f) => f.type.startsWith('image/'))
    const entries = imgFiles.map((f) => ({
      file: f,
      name: f.name,
      path: f.path || f.name,
      preview: URL.createObjectURL(f),
    }))
    addImages(entries)
  }, [addImages])

  const onDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    processFiles(e.dataTransfer.files)
  }

  return (
    <div className="flex flex-col gap-3">
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-panel
          ${dragging ? 'border-accent bg-accent/10' : 'border-border hover:border-accent/50 hover:bg-border/20'}`}
      >
        <div className="text-2xl mb-2">📁</div>
        <div className="text-sm text-text-muted">
          {images.length > 0
            ? `${images.length} image${images.length !== 1 ? 's' : ''} loaded — drop more or click to add`
            : 'Drop images here or click to browse'}
        </div>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/*"
          className="hidden"
          onChange={(e) => { processFiles(e.target.files); e.target.value = '' }}
        />
      </div>

      {images.length > 0 && (
        <div className="grid grid-cols-3 gap-2 max-h-60 overflow-y-auto">
          {images.map((img, i) => (
            <div key={i} className="relative group rounded-lg overflow-hidden border border-border bg-bg">
              <img src={img.preview} alt={img.name} className="w-full aspect-square object-cover" />
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-panel flex items-center justify-center gap-1">
                <span className="bg-accent text-white text-xs px-1.5 py-0.5 rounded font-mono">#{i + 1}</span>
                <button
                  onClick={(e) => { e.stopPropagation(); removeImage(i) }}
                  className="bg-danger text-white text-xs px-1.5 py-0.5 rounded"
                >✕</button>
              </div>
              <div className="absolute bottom-0 left-0 right-0 bg-black/70 px-1 py-0.5 text-xs text-text truncate">
                {img.name}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

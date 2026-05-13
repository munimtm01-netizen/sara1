import React, { useRef, useEffect } from 'react'
import { useBulkStore } from '../../store/bulkStore'
import Button from '../shared/Button'

const isElectron = typeof window !== 'undefined' && !!window.electronAPI

export default function ProgressPanel({ onGenerate }) {
  const { isRunning, progress, logs, outputFiles, outputFolder } = useBulkStore()
  const logRef = useRef(null)

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight
    }
  }, [logs])

  const pct = progress.total > 0 ? (progress.current / progress.total) * 100 : 0
  const done = !isRunning && progress.total > 0 && progress.current >= progress.total

  const openFolder = () => {
    if (isElectron && outputFolder) {
      window.electronAPI.openFolder(outputFolder)
    }
  }

  const downloadZip = async () => {
    if (isElectron && outputFolder) {
      await window.electronAPI.exportZip(outputFolder)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Generate button */}
      <Button
        variant="primary"
        className="w-full py-3 text-base"
        disabled={isRunning}
        onClick={onGenerate}
      >
        {isRunning ? `⏳ Generating... (${progress.current}/${progress.total})` : '▶ Generate All'}
      </Button>

      {/* Progress bar */}
      {(isRunning || done) && (
        <div>
          <div className="flex justify-between text-xs text-text-muted mb-1">
            <span>{done ? '✅ Complete!' : 'Processing...'}</span>
            <span>{Math.round(pct)}%</span>
          </div>
          <div className="h-2 bg-border rounded-full overflow-hidden">
            <div
              className="h-full bg-accent rounded-full transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      )}

      {/* Log */}
      {logs.length > 0 && (
        <div
          ref={logRef}
          className="bg-bg border border-border rounded-lg p-3 h-40 overflow-y-auto font-mono text-xs text-text-muted"
        >
          {logs.map((log, i) => (
            <div
              key={i}
              className={
                log.type === 'saved' ? 'text-success' :
                log.type === 'error' ? 'text-danger' :
                log.type === 'cancelled' ? 'text-yellow-400' :
                'text-text-muted'
              }
            >
              {log.message}
            </div>
          ))}
        </div>
      )}

      {/* Post-generation actions */}
      {done && outputFiles.length > 0 && (
        <>
          <div className="flex gap-2">
            {isElectron && (
              <>
                <Button variant="secondary" className="flex-1" onClick={openFolder}>📂 Open Folder</Button>
                <Button variant="secondary" className="flex-1" onClick={downloadZip}>📦 Export ZIP</Button>
              </>
            )}
          </div>
          {/* Preview grid */}
          <div className="grid grid-cols-3 gap-2 max-h-60 overflow-y-auto">
            {outputFiles.map((f, i) => (
              <div key={i} className="rounded-lg overflow-hidden border border-border bg-bg">
                {f.preview ? (
                  <img src={f.preview} alt={f.fileName} className="w-full aspect-square object-cover" />
                ) : (
                  <div className="aspect-square flex items-center justify-center text-xs text-text-muted bg-bg">
                    {f.fileName}
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

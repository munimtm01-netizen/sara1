import React, { useState, useEffect } from 'react'
import Button from '../components/shared/Button'

const isElectron = typeof window !== 'undefined' && !!window.electronAPI

export default function SettingsPage() {
  const [defaultFolder, setDefaultFolder] = useState('')
  const [theme, setTheme] = useState('dark')

  useEffect(() => {
    const load = async () => {
      if (isElectron) {
        const r = await window.electronAPI.getSetting('defaultOutputFolder')
        if (r.value) setDefaultFolder(r.value)
        const t = await window.electronAPI.getSetting('theme')
        if (t.value) setTheme(t.value)
      } else {
        setDefaultFolder(localStorage.getItem('defaultOutputFolder') || '')
        setTheme(localStorage.getItem('theme') || 'dark')
      }
    }
    load()
  }, [])

  const saveSetting = async (key, value) => {
    if (isElectron) {
      await window.electronAPI.setSetting(key, value)
    } else {
      localStorage.setItem(key, value)
    }
  }

  const pickFolder = async () => {
    if (isElectron) {
      const res = await window.electronAPI.folderDialog()
      if (!res.canceled && res.filePaths[0]) {
        setDefaultFolder(res.filePaths[0])
        saveSetting('defaultOutputFolder', res.filePaths[0])
      }
    }
  }

  return (
    <div className="h-full bg-bg overflow-y-auto">
      <div className="max-w-xl mx-auto px-6 py-8">
        <h1 className="text-xl font-bold text-text mb-6">Settings</h1>

        <div className="flex flex-col gap-6">
          {/* Default output folder */}
          <div className="bg-surface border border-border rounded-xl p-5">
            <h2 className="text-sm font-semibold text-text mb-1">Default Output Folder</h2>
            <p className="text-xs text-text-muted mb-3">Where bulk exports are saved by default.</p>
            <div className="flex gap-2">
              <input
                type="text"
                value={defaultFolder}
                readOnly
                placeholder="Not set"
                className="flex-1 bg-bg border border-border rounded px-3 py-1.5 text-sm text-text"
              />
              <Button variant="secondary" onClick={pickFolder}>📁 Browse</Button>
            </div>
          </div>

          {/* App info */}
          <div className="bg-surface border border-border rounded-xl p-5">
            <h2 className="text-sm font-semibold text-text mb-1">About</h2>
            <div className="text-xs text-text-muted space-y-1">
              <div>Science World Post Generator v1.0.0</div>
              <div>Built with Electron + React + Fabric.js</div>
              {isElectron && <div>Platform: {window.electronAPI.platform}</div>}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

import React, { useState } from 'react'
import { NavLink } from 'react-router-dom'

const ITEMS = [
  { to: '/editor', icon: '🎨', label: 'Editor' },
  { to: '/bulk', icon: '⚡', label: 'Bulk Generate' },
  { to: '/templates', icon: '📋', label: 'Templates' },
  { to: '/settings', icon: '⚙️', label: 'Settings' },
]

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <aside
      className="flex flex-col bg-surface border-r border-border transition-panel shrink-0"
      style={{ width: collapsed ? 56 : 200 }}
    >
      {/* Logo */}
      <div className="flex items-center gap-2 px-3 py-4 border-b border-border">
        <div className="w-7 h-7 rounded-lg bg-accent flex items-center justify-center text-white text-xs font-bold shrink-0">
          SW
        </div>
        {!collapsed && (
          <span className="text-sm font-semibold text-text truncate">SW Generator</span>
        )}
      </div>

      {/* Nav Items */}
      <nav className="flex-1 py-2">
        {ITEMS.map(({ to, icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 mx-1 my-0.5 rounded-lg text-sm transition-panel cursor-pointer
               ${isActive
                 ? 'bg-accent text-white font-medium'
                 : 'text-text-muted hover:bg-border hover:text-text'}`
            }
          >
            <span className="text-base shrink-0">{icon}</span>
            {!collapsed && <span className="truncate">{label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="m-2 p-2 rounded-lg text-text-muted hover:bg-border hover:text-text transition-panel text-xs"
        title={collapsed ? 'Expand' : 'Collapse'}
      >
        {collapsed ? '→' : '←'}
      </button>
    </aside>
  )
}

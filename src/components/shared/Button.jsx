import React from 'react'

const VARIANTS = {
  primary: 'bg-accent hover:bg-accent-hover text-white',
  secondary: 'bg-border hover:bg-[#2a2a45] text-text',
  danger: 'bg-danger hover:bg-red-700 text-white',
  ghost: 'bg-transparent hover:bg-border text-text-muted hover:text-text',
}

export default function Button({ variant = 'secondary', className = '', children, disabled, ...props }) {
  return (
    <button
      disabled={disabled}
      className={`
        inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium
        transition-panel btn-scale select-none
        ${VARIANTS[variant] || VARIANTS.secondary}
        ${disabled ? 'opacity-40 cursor-not-allowed pointer-events-none' : 'cursor-pointer'}
        ${className}
      `}
      {...props}
    >
      {children}
    </button>
  )
}

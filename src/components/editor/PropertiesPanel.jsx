import React from 'react'
import * as fabric from 'fabric'
import { useEditorStore } from '../../store/editorStore'

const FONTS = [
  'Inter', 'Montserrat', 'Oswald', 'Playfair Display', 'Bebas Neue',
  'Roboto', 'Open Sans', 'Raleway', 'Lato', 'Poppins',
]

function Label({ children }) {
  return <span className="text-xs text-text-muted">{children}</span>
}

function Row({ label, children }) {
  return (
    <div className="flex flex-col gap-1">
      <Label>{label}</Label>
      {children}
    </div>
  )
}

function ColorInput({ value, onChange }) {
  return (
    <input
      type="color"
      value={value || '#000000'}
      onChange={(e) => onChange(e.target.value)}
      className="w-full h-8 rounded cursor-pointer border border-border bg-transparent"
    />
  )
}

function NumberInput({ value, onChange, min, max, step = 1 }) {
  return (
    <input
      type="number"
      value={Math.round(value) || 0}
      min={min}
      max={max}
      step={step}
      onChange={(e) => onChange(Number(e.target.value))}
      className="w-full bg-bg border border-border rounded px-2 py-1 text-xs text-text"
    />
  )
}

function SliderInput({ value, onChange, min = 0, max = 100, step = 1 }) {
  return (
    <input
      type="range"
      value={value || 0}
      min={min}
      max={max}
      step={step}
      onChange={(e) => onChange(Number(e.target.value))}
      className="w-full accent-accent"
    />
  )
}

export default function PropertiesPanel() {
  const { selectedObject, fabricCanvas } = useEditorStore()

  if (!selectedObject) {
    return (
      <div className="w-56 bg-surface border-l border-border flex flex-col shrink-0 overflow-hidden">
        <div className="px-3 py-2 text-xs font-semibold text-text-muted uppercase tracking-wider border-b border-border">
          Properties
        </div>
        <div className="p-4 text-xs text-text-muted text-center">Select an object to edit properties</div>
      </div>
    )
  }

  const obj = selectedObject
  const type = obj.type

  const set = (props) => {
    obj.set(props)
    fabricCanvas?.renderAll()
    fabricCanvas?.fire('object:modified')
  }

  const isText = ['textbox', 'i-text', 'text'].includes(type)
  const isImage = type === 'image'
  const isShape = ['rect', 'ellipse', 'triangle'].includes(type)

  return (
    <div className="w-56 bg-surface border-l border-border flex flex-col shrink-0 overflow-y-auto">
      <div className="px-3 py-2 text-xs font-semibold text-text-muted uppercase tracking-wider border-b border-border">
        Properties — {type}
      </div>

      <div className="p-3 flex flex-col gap-3">
        {/* Common: Position + Size */}
        <div className="grid grid-cols-2 gap-2">
          <Row label="X">
            <NumberInput value={obj.left} onChange={(v) => set({ left: v })} />
          </Row>
          <Row label="Y">
            <NumberInput value={obj.top} onChange={(v) => set({ top: v })} />
          </Row>
          <Row label="W">
            <NumberInput value={obj.width * (obj.scaleX || 1)} onChange={(v) => set({ scaleX: v / obj.width })} />
          </Row>
          <Row label="H">
            <NumberInput value={obj.height * (obj.scaleY || 1)} onChange={(v) => set({ scaleY: v / obj.height })} />
          </Row>
        </div>

        {/* Rotation */}
        <Row label={`Rotation: ${Math.round(obj.angle || 0)}°`}>
          <SliderInput value={obj.angle || 0} min={-180} max={180} onChange={(v) => set({ angle: v })} />
        </Row>

        {/* Opacity */}
        <Row label={`Opacity: ${Math.round((obj.opacity || 1) * 100)}%`}>
          <SliderInput value={(obj.opacity || 1) * 100} min={0} max={100} onChange={(v) => set({ opacity: v / 100 })} />
        </Row>

        {/* Text-specific */}
        {isText && (
          <>
            <Row label="Font Family">
              <select
                value={obj.fontFamily || 'Inter'}
                onChange={(e) => set({ fontFamily: e.target.value })}
                className="w-full bg-bg border border-border rounded px-2 py-1 text-xs text-text"
              >
                {FONTS.map((f) => <option key={f} value={f}>{f}</option>)}
              </select>
            </Row>
            <Row label={`Font Size: ${obj.fontSize || 24}px`}>
              <SliderInput value={obj.fontSize || 24} min={8} max={200} onChange={(v) => set({ fontSize: v })} />
            </Row>
            <Row label="Text Color">
              <ColorInput value={obj.fill} onChange={(v) => set({ fill: v })} />
            </Row>
            <Row label="Background Color">
              <ColorInput value={obj.backgroundColor || '#00000000'} onChange={(v) => set({ backgroundColor: v })} />
            </Row>
            <Row label="Align">
              <div className="flex gap-1">
                {['left', 'center', 'right'].map((a) => (
                  <button
                    key={a}
                    onClick={() => set({ textAlign: a })}
                    className={`flex-1 py-1 rounded text-xs transition-panel ${obj.textAlign === a ? 'bg-accent text-white' : 'bg-bg text-text-muted hover:bg-border'}`}
                  >
                    {a === 'left' ? '⬅' : a === 'center' ? '⬛' : '➡'}
                  </button>
                ))}
              </div>
            </Row>
            <div className="flex gap-2">
              {[
                { key: 'fontWeight', val: 'bold', label: 'B' },
                { key: 'fontStyle', val: 'italic', label: 'I' },
                { key: 'underline', val: true, label: 'U' },
              ].map(({ key, val, label }) => (
                <button
                  key={key}
                  onClick={() => {
                    if (key === 'underline') {
                      set({ underline: !obj.underline })
                    } else {
                      set({ [key]: obj[key] === val ? 'normal' : val })
                    }
                  }}
                  className={`flex-1 py-1.5 rounded text-sm font-bold transition-panel
                    ${(key === 'underline' ? obj.underline : obj[key] === val) ? 'bg-accent text-white' : 'bg-bg text-text-muted hover:bg-border'}`}
                >
                  {label}
                </button>
              ))}
            </div>
            <Row label={`Letter Spacing: ${obj.charSpacing || 0}`}>
              <SliderInput value={obj.charSpacing || 0} min={-100} max={500} onChange={(v) => set({ charSpacing: v })} />
            </Row>
            <Row label={`Line Height: ${obj.lineHeight || 1.16}`}>
              <SliderInput value={(obj.lineHeight || 1.16) * 100} min={50} max={300} step={1} onChange={(v) => set({ lineHeight: v / 100 })} />
            </Row>
          </>
        )}

        {/* Image-specific */}
        {isImage && (
          <>
            <Row label="Clip to Circle">
              <button
                onClick={() => {
                  if (obj.clipPath) {
                    obj.set({ clipPath: null })
                  } else {
                    const r = Math.min(obj.width, obj.height) / 2
                    obj.set({ clipPath: new fabric.Circle({ radius: r, originX: 'center', originY: 'center' }) })
                  }
                  fabricCanvas?.renderAll()
                }}
                className={`w-full py-1.5 rounded text-xs transition-panel ${obj.clipPath ? 'bg-accent text-white' : 'bg-bg text-text-muted hover:bg-border'}`}
              >
                {obj.clipPath ? '⭕ Clipped' : '⬜ Clip to Circle'}
              </button>
            </Row>
          </>
        )}

        {/* Shape-specific */}
        {isShape && (
          <>
            <Row label="Fill Color">
              <ColorInput value={obj.fill} onChange={(v) => set({ fill: v })} />
            </Row>
            <Row label="Stroke Color">
              <ColorInput value={obj.stroke || '#000000'} onChange={(v) => set({ stroke: v })} />
            </Row>
            <Row label={`Stroke Width: ${obj.strokeWidth || 0}`}>
              <SliderInput value={obj.strokeWidth || 0} min={0} max={20} onChange={(v) => set({ strokeWidth: v })} />
            </Row>
            {type === 'rect' && (
              <Row label={`Corner Radius: ${obj.rx || 0}`}>
                <SliderInput value={obj.rx || 0} min={0} max={100} onChange={(v) => set({ rx: v, ry: v })} />
              </Row>
            )}
          </>
        )}

        {/* Z-order */}
        <div className="flex gap-2">
          <button
            onClick={() => { fabricCanvas?.bringForward(obj); fabricCanvas?.renderAll() }}
            className="flex-1 py-1.5 bg-bg rounded text-xs text-text-muted hover:bg-border hover:text-text transition-panel"
          >↑ Forward</button>
          <button
            onClick={() => { fabricCanvas?.sendBackwards(obj); fabricCanvas?.renderAll() }}
            className="flex-1 py-1.5 bg-bg rounded text-xs text-text-muted hover:bg-border hover:text-text transition-panel"
          >↓ Backward</button>
        </div>
      </div>
    </div>
  )
}

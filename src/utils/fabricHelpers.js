import * as fabric from 'fabric'

export function syncLayers(canvas, setLayers) {
  if (!canvas) return
  const objs = canvas.getObjects()
  setLayers([...objs].reverse().map((obj, i) => ({
    id: obj.__uid || (obj.__uid = Math.random().toString(36).slice(2)),
    type: obj.type,
    label: getObjectLabel(obj),
    visible: obj.visible !== false,
    locked: obj.lockMovementX && obj.lockMovementY,
    role: obj.data && obj.data.role,
    object: obj,
  })))
}

export function getObjectLabel(obj) {
  if (obj.type === 'textbox' || obj.type === 'i-text' || obj.type === 'text') {
    return (obj.text || 'Text').slice(0, 20)
  }
  if (obj.type === 'image') return 'Image'
  if (obj.type === 'rect') return 'Rectangle'
  if (obj.type === 'ellipse') return 'Ellipse'
  if (obj.type === 'triangle') return 'Triangle'
  if (obj.type === 'line') return 'Line'
  return obj.type || 'Object'
}

export function addTextToCanvas(canvas) {
  const text = new fabric.Textbox('Double click to edit', {
    left: 100,
    top: 100,
    width: 400,
    fontSize: 48,
    fontFamily: 'Inter',
    fill: '#ffffff',
    fontWeight: 'bold',
    textAlign: 'center',
    editable: true,
  })
  canvas.add(text)
  canvas.setActiveObject(text)
  canvas.renderAll()
  return text
}

export function addRectToCanvas(canvas) {
  const rect = new fabric.Rect({
    left: 100,
    top: 100,
    width: 200,
    height: 120,
    fill: '#7c3aed',
    rx: 8,
    ry: 8,
  })
  canvas.add(rect)
  canvas.setActiveObject(rect)
  canvas.renderAll()
  return rect
}

export function addEllipseToCanvas(canvas) {
  const ellipse = new fabric.Ellipse({
    left: 100,
    top: 100,
    rx: 100,
    ry: 80,
    fill: '#7c3aed',
  })
  canvas.add(ellipse)
  canvas.setActiveObject(ellipse)
  canvas.renderAll()
  return ellipse
}

export function addTriangleToCanvas(canvas) {
  const tri = new fabric.Triangle({
    left: 100,
    top: 100,
    width: 150,
    height: 130,
    fill: '#7c3aed',
  })
  canvas.add(tri)
  canvas.setActiveObject(tri)
  canvas.renderAll()
  return tri
}

export function addLineToCanvas(canvas) {
  const line = new fabric.Line([50, 50, 300, 50], {
    stroke: '#7c3aed',
    strokeWidth: 3,
  })
  canvas.add(line)
  canvas.setActiveObject(line)
  canvas.renderAll()
  return line
}

export async function addImageToCanvas(canvas, src, options = {}) {
  return new Promise((resolve) => {
    fabric.Image.fromURL(src, (img) => {
      const maxW = canvas.width * 0.8
      const maxH = canvas.height * 0.8
      if (img.width > maxW || img.height > maxH) {
        const scale = Math.min(maxW / img.width, maxH / img.height)
        img.scale(scale)
      }
      img.set({ left: 40, top: 40, ...options })
      canvas.add(img)
      canvas.setActiveObject(img)
      canvas.renderAll()
      resolve(img)
    }, { crossOrigin: 'anonymous' })
  })
}

export function clipToCircle(img) {
  if (!img) return
  const r = Math.min(img.width, img.height) / 2
  img.set({
    clipPath: new fabric.Circle({ radius: r, originX: 'center', originY: 'center' }),
  })
  img.canvas && img.canvas.renderAll()
}

export function setObjectRole(obj, role) {
  const current = obj.data || {}
  if (role) {
    obj.set('data', { ...current, role })
  } else {
    const { role: _, ...rest } = current
    obj.set('data', rest)
  }
  obj.canvas && obj.canvas.renderAll()
}

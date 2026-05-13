export function serializeTemplate(canvas, name) {
  if (!canvas) return null
  const json = canvas.toJSON(['data', 'selectable', 'evented'])
  const thumbnail = canvas.toDataURL({ format: 'png', multiplier: 0.2 })
  return {
    fabricJson: JSON.stringify(json),
    thumbnail,
    canvasWidth: canvas.width,
    canvasHeight: canvas.height,
    name,
  }
}

export function deserializeTemplate(fabricCanvas, fabricJson) {
  return new Promise((resolve) => {
    const parsed = typeof fabricJson === 'string' ? JSON.parse(fabricJson) : fabricJson
    fabricCanvas.loadFromJSON(parsed, () => {
      fabricCanvas.renderAll()
      resolve()
    })
  })
}

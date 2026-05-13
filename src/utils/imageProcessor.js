import * as fabric from 'fabric'

export async function renderPost(fabricJsonStr, imagePath, headline, imageDataUrl) {
  const json = typeof fabricJsonStr === 'string' ? JSON.parse(fabricJsonStr) : fabricJsonStr

  const canvasEl = document.createElement('canvas')
  canvasEl.width = json.width || 1080
  canvasEl.height = json.height || 1350

  const fc = new fabric.StaticCanvas(canvasEl, {
    width: json.width || 1080,
    height: json.height || 1350,
    enableRetinaScaling: false,
  })

  await new Promise((resolve) => {
    fc.loadFromJSON(json, resolve)
  })

  // Swap background image and headline text
  const objects = fc.getObjects()
  for (const obj of objects) {
    const role = obj.data && obj.data.role
    if (role === 'background' && imageDataUrl) {
      await new Promise((resolve) => {
        fabric.Image.fromURL(imageDataUrl, (img) => {
          const scaleX = (obj.width * (obj.scaleX || 1)) / img.width
          const scaleY = (obj.height * (obj.scaleY || 1)) / img.height
          obj.setElement(img.getElement())
          obj.set({ scaleX, scaleY })
          fc.renderAll()
          resolve()
        }, { crossOrigin: 'anonymous' })
      })
    } else if (role === 'headline' && headline != null) {
      obj.set({ text: headline })
    }
  }

  fc.renderAll()
  const dataUrl = fc.toDataURL({ format: 'png', multiplier: 1 })
  fc.dispose()
  return dataUrl
}

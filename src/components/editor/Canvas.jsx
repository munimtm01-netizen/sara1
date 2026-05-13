import React, { useEffect, useRef, useCallback } from 'react'
import * as fabric from 'fabric'
import { useEditorStore } from '../../store/editorStore'
import { syncLayers } from '../../utils/fabricHelpers'

export default function Canvas({ containerRef }) {
  const canvasElRef = useRef(null)
  const { canvasSize, setFabricCanvas, setSelectedObject, setLayers, pushHistory, setContextMenu, fabricCanvas } = useEditorStore()

  const syncLayersCb = useCallback((canvas) => {
    syncLayers(canvas, setLayers)
  }, [setLayers])

  useEffect(() => {
    if (!canvasElRef.current) return

    const canvas = new fabric.Canvas(canvasElRef.current, {
      width: canvasSize.width,
      height: canvasSize.height,
      backgroundColor: '#ffffff',
      preserveObjectStacking: true,
      selection: true,
    })

    // Scale to fit container
    const scaleCanvas = () => {
      if (!containerRef.current) return
      const container = containerRef.current
      const padding = 80
      const availW = container.clientWidth - padding
      const availH = container.clientHeight - padding
      const scaleX = availW / canvasSize.width
      const scaleY = availH / canvasSize.height
      const scale = Math.min(scaleX, scaleY, 1)
      const zoom = scale
      canvas.setZoom(zoom)
      canvas.setWidth(canvasSize.width * zoom)
      canvas.setHeight(canvasSize.height * zoom)
      canvas.calcOffset()
    }

    scaleCanvas()
    const resizeObs = new ResizeObserver(scaleCanvas)
    if (containerRef.current) resizeObs.observe(containerRef.current)

    canvas.on('selection:created', (e) => setSelectedObject(e.selected?.[0] || null))
    canvas.on('selection:updated', (e) => setSelectedObject(e.selected?.[0] || null))
    canvas.on('selection:cleared', () => setSelectedObject(null))

    canvas.on('object:added', () => syncLayersCb(canvas))
    canvas.on('object:removed', () => syncLayersCb(canvas))
    canvas.on('object:modified', () => {
      syncLayersCb(canvas)
      pushHistory(JSON.stringify(canvas.toJSON(['data'])))
    })

    canvas.on('mouse:up', (opt) => {
      if (opt.e.button === 2) {
        const obj = canvas.findTarget(opt.e)
        if (obj) {
          canvas.setActiveObject(obj)
          canvas.renderAll()
          setContextMenu({
            x: opt.e.clientX,
            y: opt.e.clientY,
            object: obj,
          })
        }
        opt.e.preventDefault()
      } else {
        setContextMenu(null)
      }
    })

    // Ctrl+wheel zoom
    canvas.on('mouse:wheel', (opt) => {
      if (opt.e.ctrlKey) {
        const delta = opt.e.deltaY
        let zoom = canvas.getZoom()
        zoom *= 0.999 ** delta
        zoom = Math.min(Math.max(zoom, 0.05), 4)
        canvas.zoomToPoint({ x: opt.e.offsetX, y: opt.e.offsetY }, zoom)
        opt.e.preventDefault()
        opt.e.stopPropagation()
      }
    })

    pushHistory(JSON.stringify(canvas.toJSON(['data'])))
    setFabricCanvas(canvas)

    return () => {
      resizeObs.disconnect()
      canvas.dispose()
      setFabricCanvas(null)
    }
  }, [canvasSize.width, canvasSize.height])

  return (
    <div
      className="flex items-center justify-center w-full h-full"
      onContextMenu={(e) => e.preventDefault()}
    >
      <div className="shadow-2xl border border-border rounded">
        <canvas ref={canvasElRef} />
      </div>
    </div>
  )
}

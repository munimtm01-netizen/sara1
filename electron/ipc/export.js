const fs = require('fs')
const path = require('path')

module.exports = function registerExportIPC(ipcMain, dialog, shell) {
  ipcMain.handle('file:save-png', async (_, { dataUrl, filePath }) => {
    try {
      const base64 = dataUrl.replace(/^data:image\/png;base64,/, '')
      const buf = Buffer.from(base64, 'base64')
      fs.writeFileSync(filePath, buf)
      return { success: true }
    } catch (err) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('bulk:save-file', async (_, { dataUrl, outPath }) => {
    try {
      const base64 = dataUrl.replace(/^data:image\/png;base64,/, '')
      const buf = Buffer.from(base64, 'base64')
      fs.writeFileSync(outPath, buf)
      return { success: true }
    } catch (err) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('export:zip', async (_, folderPath) => {
    try {
      const JSZip = require('jszip')
      const zip = new JSZip()
      const files = fs.readdirSync(folderPath).filter(f => f.endsWith('.png'))
      for (const file of files) {
        const buf = fs.readFileSync(path.join(folderPath, file))
        zip.file(file, buf)
      }
      const zipBuf = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' })
      const savePath = path.join(folderPath, 'posts_export.zip')
      fs.writeFileSync(savePath, zipBuf)
      return { success: true, zipPath: savePath }
    } catch (err) {
      return { success: false, error: err.message }
    }
  })
}

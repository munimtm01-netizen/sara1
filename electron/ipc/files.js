const fs = require('fs')
const path = require('path')

module.exports = function registerFileIPC(ipcMain, dialog, shell) {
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

  ipcMain.handle('file:open-dialog', async (_, options) => {
    const result = await dialog.showOpenDialog(options || {})
    return result
  })

  ipcMain.handle('file:folder-dialog', async () => {
    const result = await dialog.showOpenDialog({
      properties: ['openDirectory', 'createDirectory'],
    })
    return result
  })

  ipcMain.handle('file:open-folder', async (_, folderPath) => {
    shell.openPath(folderPath)
    return { success: true }
  })

  ipcMain.handle('file:read', async (_, filePath) => {
    try {
      const ext = path.extname(filePath).toLowerCase()
      const imgExts = ['.png', '.jpg', '.jpeg', '.gif', '.webp', '.bmp']
      if (imgExts.includes(ext)) {
        const buf = fs.readFileSync(filePath)
        const mime = ext === '.png' ? 'image/png'
          : ext === '.gif' ? 'image/gif'
          : ext === '.webp' ? 'image/webp'
          : 'image/jpeg'
        return { success: true, dataUrl: `data:${mime};base64,${buf.toString('base64')}` }
      }
      const content = fs.readFileSync(filePath, 'utf8')
      return { success: true, content }
    } catch (err) {
      return { success: false, error: err.message }
    }
  })
}

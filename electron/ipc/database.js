const path = require('path')
const { app } = require('electron')
const fs = require('fs')

let db

function getDb() {
  if (db) return db
  const Database = require('better-sqlite3')
  const dbPath = path.join(app.getPath('userData'), 'scienceworld.db')
  db = new Database(dbPath)
  db.pragma('journal_mode = WAL')

  db.exec(`
    CREATE TABLE IF NOT EXISTS templates (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      canvas_width INTEGER,
      canvas_height INTEGER,
      thumbnail BLOB,
      fabric_json TEXT,
      created_at TEXT,
      updated_at TEXT
    );
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT
    );
  `)
  return db
}

module.exports = function registerDatabaseIPC(ipcMain) {
  ipcMain.handle('db:save-template', async (_, template) => {
    try {
      const db = getDb()
      const existing = db.prepare('SELECT id FROM templates WHERE id = ?').get(template.id)
      if (existing) {
        db.prepare(`
          UPDATE templates SET name=?, canvas_width=?, canvas_height=?, thumbnail=?, fabric_json=?, updated_at=?
          WHERE id=?
        `).run(
          template.name, template.canvas_width, template.canvas_height,
          template.thumbnail, template.fabric_json, new Date().toISOString(), template.id
        )
      } else {
        db.prepare(`
          INSERT INTO templates (id, name, canvas_width, canvas_height, thumbnail, fabric_json, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          template.id, template.name, template.canvas_width, template.canvas_height,
          template.thumbnail, template.fabric_json,
          new Date().toISOString(), new Date().toISOString()
        )
      }
      return { success: true }
    } catch (err) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('db:get-templates', async () => {
    try {
      const db = getDb()
      const templates = db.prepare('SELECT * FROM templates ORDER BY updated_at DESC').all()
      return { success: true, templates }
    } catch (err) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('db:delete-template', async (_, id) => {
    try {
      const db = getDb()
      db.prepare('DELETE FROM templates WHERE id = ?').run(id)
      return { success: true }
    } catch (err) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('db:get-setting', async (_, key) => {
    try {
      const db = getDb()
      const row = db.prepare('SELECT value FROM settings WHERE key = ?').get(key)
      return { success: true, value: row ? row.value : null }
    } catch (err) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('db:set-setting', async (_, key, value) => {
    try {
      const db = getDb()
      db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)').run(key, value)
      return { success: true }
    } catch (err) {
      return { success: false, error: err.message }
    }
  })
}

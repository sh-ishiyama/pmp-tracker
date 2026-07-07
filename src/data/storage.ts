import { createDefaultAppData, SCHEMA_VERSION } from './defaultPlan'
import type { AppData } from './types'

const STORAGE_KEY = 'pmp-tracker:data'

export function loadAppData(): AppData {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) {
    const initial = createDefaultAppData()
    saveAppData(initial)
    return initial
  }
  try {
    const parsed = JSON.parse(raw) as AppData
    if (parsed.schemaVersion !== SCHEMA_VERSION) {
      // 将来のスキーマ変更時にここでマイグレーションを行う。現状はそのまま返す。
      return parsed
    }
    return parsed
  } catch {
    const fallback = createDefaultAppData()
    saveAppData(fallback)
    return fallback
  }
}

export function saveAppData(data: AppData): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

export function exportAppDataAsJson(data: AppData): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  const today = new Date().toISOString().slice(0, 10)
  a.href = url
  a.download = `pmp-tracker-backup-${today}.json`
  a.click()
  URL.revokeObjectURL(url)
}

export function parseImportedJson(text: string): AppData {
  const parsed = JSON.parse(text) as AppData
  if (!parsed || !Array.isArray(parsed.phases) || !Array.isArray(parsed.logs)) {
    throw new Error('不正なバックアップファイルです')
  }
  return parsed
}

export function resetToDefault(): AppData {
  const initial = createDefaultAppData()
  saveAppData(initial)
  return initial
}

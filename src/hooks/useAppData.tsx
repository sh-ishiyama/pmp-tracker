import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { loadAppData, saveAppData, exportAppDataAsJson, parseImportedJson, resetToDefault } from '../data/storage'
import type { AppData, Category, MockExamResult, Phase, PlanSettings, StudyLog } from '../data/types'

function genId(): string {
  return crypto.randomUUID()
}

interface AppDataContextValue {
  data: AppData
  addLog: (input: { date: string; durationMinutes: number; category: Category; memo?: string }) => void
  updateLog: (id: string, updates: Partial<Omit<StudyLog, 'id'>>) => void
  deleteLog: (id: string) => void
  addMockExam: (input: { date: string; label: string; scorePercent: number; memo?: string }) => void
  updateMockExam: (id: string, updates: Partial<Omit<MockExamResult, 'id'>>) => void
  deleteMockExam: (id: string) => void
  addPhase: (phase: Omit<Phase, 'id'>) => void
  updatePhase: (id: string, updates: Partial<Omit<Phase, 'id'>>) => void
  deletePhase: (id: string) => void
  updateSettings: (updates: Partial<PlanSettings>) => void
  exportData: () => void
  importData: (json: string) => void
  resetData: () => void
}

const AppDataContext = createContext<AppDataContextValue | null>(null)

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(() => loadAppData())

  useEffect(() => {
    saveAppData(data)
  }, [data])

  const addLog: AppDataContextValue['addLog'] = useCallback((input) => {
    setData((prev) => ({
      ...prev,
      logs: [
        ...prev.logs,
        { id: genId(), createdAt: new Date().toISOString(), ...input },
      ],
    }))
  }, [])

  const updateLog: AppDataContextValue['updateLog'] = useCallback((id, updates) => {
    setData((prev) => ({
      ...prev,
      logs: prev.logs.map((l) => (l.id === id ? { ...l, ...updates } : l)),
    }))
  }, [])

  const deleteLog: AppDataContextValue['deleteLog'] = useCallback((id) => {
    setData((prev) => ({ ...prev, logs: prev.logs.filter((l) => l.id !== id) }))
  }, [])

  const addMockExam: AppDataContextValue['addMockExam'] = useCallback((input) => {
    setData((prev) => ({
      ...prev,
      mockExams: [...prev.mockExams, { id: genId(), ...input }],
    }))
  }, [])

  const updateMockExam: AppDataContextValue['updateMockExam'] = useCallback((id, updates) => {
    setData((prev) => ({
      ...prev,
      mockExams: prev.mockExams.map((m) => (m.id === id ? { ...m, ...updates } : m)),
    }))
  }, [])

  const deleteMockExam: AppDataContextValue['deleteMockExam'] = useCallback((id) => {
    setData((prev) => ({ ...prev, mockExams: prev.mockExams.filter((m) => m.id !== id) }))
  }, [])

  const addPhase: AppDataContextValue['addPhase'] = useCallback((phase) => {
    setData((prev) => ({ ...prev, phases: [...prev.phases, { id: genId(), ...phase }] }))
  }, [])

  const updatePhase: AppDataContextValue['updatePhase'] = useCallback((id, updates) => {
    setData((prev) => ({
      ...prev,
      phases: prev.phases.map((p) => (p.id === id ? { ...p, ...updates } : p)),
    }))
  }, [])

  const deletePhase: AppDataContextValue['deletePhase'] = useCallback((id) => {
    setData((prev) => ({ ...prev, phases: prev.phases.filter((p) => p.id !== id) }))
  }, [])

  const updateSettings: AppDataContextValue['updateSettings'] = useCallback((updates) => {
    setData((prev) => ({ ...prev, settings: { ...prev.settings, ...updates } }))
  }, [])

  const exportData = useCallback(() => {
    exportAppDataAsJson(data)
  }, [data])

  const importData = useCallback((json: string) => {
    const imported = parseImportedJson(json)
    setData(imported)
  }, [])

  const resetData = useCallback(() => {
    setData(resetToDefault())
  }, [])

  const value: AppDataContextValue = {
    data,
    addLog,
    updateLog,
    deleteLog,
    addMockExam,
    updateMockExam,
    deleteMockExam,
    addPhase,
    updatePhase,
    deletePhase,
    updateSettings,
    exportData,
    importData,
    resetData,
  }

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>
}

export function useAppData(): AppDataContextValue {
  const ctx = useContext(AppDataContext)
  if (!ctx) throw new Error('useAppData must be used within AppDataProvider')
  return ctx
}

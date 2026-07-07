export type Category =
  | 'training'
  | 'textbook'
  | 'practice'
  | 'mock_exam'
  | 'application'
  | 'other'

export const CATEGORY_LABELS: Record<Category, string> = {
  training: '研修',
  textbook: '参考書',
  practice: '問題演習',
  mock_exam: '模試',
  application: '申請準備',
  other: 'その他',
}

export type Track = 'main' | 'application'

export interface Phase {
  id: string
  order: number
  track: Track
  name: string
  startDate: string // ISO date "2026-07-07"
  endDate: string
  weeklyTargetHoursMin: number
  weeklyTargetHoursMax: number
  description: string
}

export interface StudyLog {
  id: string
  date: string // ISO date
  durationMinutes: number
  category: Category
  memo?: string
  createdAt: string // ISO datetime
}

export interface MockExamResult {
  id: string
  date: string // ISO date
  label: string
  scorePercent: number
  memo?: string
}

export interface PlanSettings {
  examWindowStart: string
  examWindowEnd: string
  totalTargetHours: number
}

export interface AppData {
  schemaVersion: number
  settings: PlanSettings
  phases: Phase[]
  logs: StudyLog[]
  mockExams: MockExamResult[]
}

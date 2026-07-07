import type { AppData, Phase } from './types'

export const SCHEMA_VERSION = 1

export const DEFAULT_PHASES: Phase[] = [
  {
    id: 'phase-1',
    order: 1,
    track: 'main',
    name: '① 35時間研修',
    startDate: '2026-07-07',
    endDate: '2026-08-31',
    weeklyTargetHoursMin: 4,
    weeklyTargetHoursMax: 5,
    description: 'Udemy研修消化',
  },
  {
    id: 'phase-2',
    order: 2,
    track: 'application',
    name: '② 申請準備',
    startDate: '2026-08-15',
    endDate: '2026-09-15',
    weeklyTargetHoursMin: 2,
    weeklyTargetHoursMax: 3,
    description: '実務経験棚卸し・英文ドラフト作成・PMI申請提出',
  },
  {
    id: 'phase-3',
    order: 3,
    track: 'main',
    name: '③ インプット期',
    startDate: '2026-09-01',
    endDate: '2026-10-31',
    weeklyTargetHoursMin: 4,
    weeklyTargetHoursMax: 5,
    description: '参考書でPeople/Process/Business Environmentを一巡',
  },
  {
    id: 'phase-4',
    order: 4,
    track: 'main',
    name: '④ アウトプット期①',
    startDate: '2026-11-01',
    endDate: '2026-12-15',
    weeklyTargetHoursMin: 4,
    weeklyTargetHoursMax: 5,
    description: '問題集・模擬試験①②、間違いノート作成',
  },
  {
    id: 'phase-5',
    order: 5,
    track: 'main',
    name: '⑤ アウトプット期②・仕上げ',
    startDate: '2026-12-15',
    endDate: '2027-01-31',
    weeklyTargetHoursMin: 4,
    weeklyTargetHoursMax: 5,
    description: '問題演習2周目、模擬試験③（本番同様240分通し）',
  },
  {
    id: 'phase-6',
    order: 6,
    track: 'main',
    name: '⑥ 直前調整',
    startDate: '2027-02-01',
    endDate: '2027-02-14',
    weeklyTargetHoursMin: 3,
    weeklyTargetHoursMax: 4,
    description: '弱点最終確認、用語の総復習',
  },
  {
    id: 'phase-7',
    order: 7,
    track: 'main',
    name: '⑦ 受験',
    startDate: '2027-02-15',
    endDate: '2027-02-28',
    weeklyTargetHoursMin: 0,
    weeklyTargetHoursMax: 0,
    description: '受験',
  },
]

export function createDefaultAppData(): AppData {
  return {
    schemaVersion: SCHEMA_VERSION,
    settings: {
      examWindowStart: '2027-02-15',
      examWindowEnd: '2027-02-28',
      totalTargetHours: 165,
    },
    phases: DEFAULT_PHASES,
    logs: [],
    mockExams: [],
  }
}

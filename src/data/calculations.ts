import {
  addDays,
  addMonths,
  addWeeks,
  differenceInCalendarDays,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  startOfMonth,
  startOfWeek,
} from 'date-fns'
import type { Phase, StudyLog, Track } from './types'

const fmt = (d: Date) => format(d, 'yyyy-MM-dd')

export function todayISO(): string {
  return fmt(new Date())
}

export function getWeekRangeISO(date: Date): { start: string; end: string } {
  return {
    start: fmt(startOfWeek(date, { weekStartsOn: 1 })),
    end: fmt(endOfWeek(date, { weekStartsOn: 1 })),
  }
}

export function getMonthRangeISO(date: Date): { start: string; end: string } {
  return { start: fmt(startOfMonth(date)), end: fmt(endOfMonth(date)) }
}

/** logのカテゴリからトラックを判定する（applicationカテゴリのみapplicationトラック扱い） */
function logsForTrack(logs: StudyLog[], track: Track): StudyLog[] {
  return logs.filter((l) =>
    track === 'application' ? l.category === 'application' : l.category !== 'application',
  )
}

export function sumHoursInRange(logs: StudyLog[], fromISO: string, toISO: string): number {
  return (
    logs
      .filter((l) => l.date >= fromISO && l.date <= toISO)
      .reduce((sum, l) => sum + l.durationMinutes, 0) / 60
  )
}

export function sumAllHours(logs: StudyLog[]): number {
  return logs.reduce((sum, l) => sum + l.durationMinutes, 0) / 60
}

export function getActivePhases(phases: Phase[], dateISO: string, track: Track): Phase[] {
  return phases
    .filter((p) => p.track === track && p.startDate <= dateISO && dateISO <= p.endDate)
    .sort((a, b) => a.order - b.order)
}

export function weeklyTargetAvg(phase: Phase): number {
  return (phase.weeklyTargetHoursMin + phase.weeklyTargetHoursMax) / 2
}

/** 指定日に有効なmain/applicationフェーズの1日あたり目標時間（週目標平均÷7） */
function getDailyTargetHours(phases: Phase[], dateISO: string, track: Track): number {
  const active = getActivePhases(phases, dateISO, track)
  if (active.length === 0) return 0
  return active.reduce((sum, p) => sum + weeklyTargetAvg(p) / 7, 0)
}

export function getRangeTargetHours(
  phases: Phase[],
  fromISO: string,
  toISO: string,
  track: Track,
): number {
  if (fromISO > toISO) return 0
  const days = eachDayOfInterval({ start: new Date(fromISO), end: new Date(toISO) })
  return days.reduce((sum, d) => sum + getDailyTargetHours(phases, fmt(d), track), 0)
}

/** mainトラックの計画開始日（最も早いフェーズのstartDate） */
export function getPlanStartDate(phases: Phase[], track: Track): string | null {
  const tracked = phases.filter((p) => p.track === track)
  if (tracked.length === 0) return null
  return tracked.reduce((min, p) => (p.startDate < min ? p.startDate : min), tracked[0].startDate)
}

/** 計画開始日〜今日までの累計予定時間（今日がフェーズ範囲外でも計算を継続） */
export function getCumulativeExpectedHours(
  phases: Phase[],
  todayISO_: string,
  track: Track,
): number {
  const start = getPlanStartDate(phases, track)
  if (!start || start > todayISO_) return 0
  return getRangeTargetHours(phases, start, todayISO_, track)
}

export interface DelayStatus {
  deltaHours: number // 実績-予定。正なら貯金、負なら遅れ
  isAhead: boolean
}

export function getDelayStatus(expectedHours: number, actualHours: number): DelayStatus {
  const deltaHours = actualHours - expectedHours
  return { deltaHours, isAhead: deltaHours >= 0 }
}

export interface RecoveryPace {
  remainingHours: number
  remainingWeeks: number
  requiredWeeklyHours: number
}

export function getRequiredWeeklyPace(
  totalTargetHours: number,
  actualTotalHours: number,
  todayISO_: string,
  examWindowStartISO: string,
): RecoveryPace | null {
  const daysRemaining = differenceInCalendarDays(new Date(examWindowStartISO), new Date(todayISO_))
  if (daysRemaining <= 0) return null
  const remainingWeeks = daysRemaining / 7
  const remainingHours = Math.max(0, totalTargetHours - actualTotalHours)
  return {
    remainingHours,
    remainingWeeks,
    requiredWeeklyHours: remainingHours / remainingWeeks,
  }
}

export function daysUntilExam(examWindowStartISO: string, todayISO_: string): number {
  return differenceInCalendarDays(new Date(examWindowStartISO), new Date(todayISO_))
}

export interface WeeklySeriesPoint {
  weekStart: string
  weekEnd: string
  label: string
  targetHours: number
  actualHours: number
}

export function generateWeeklySeries(
  phases: Phase[],
  logs: StudyLog[],
  weeksCount: number,
  todayISO_: string,
  track: Track = 'main',
): WeeklySeriesPoint[] {
  const today = new Date(todayISO_)
  const currentWeekStart = startOfWeek(today, { weekStartsOn: 1 })
  const points: WeeklySeriesPoint[] = []
  for (let i = weeksCount - 1; i >= 0; i--) {
    const weekStartDate = addWeeks(currentWeekStart, -i)
    const weekEndDate = endOfWeek(weekStartDate, { weekStartsOn: 1 })
    const weekStart = fmt(weekStartDate)
    const weekEnd = fmt(weekEndDate)
    const target = getRangeTargetHours(phases, weekStart, weekEnd, track)
    const actual = sumHoursInRange(logsForTrack(logs, track), weekStart, weekEnd)
    points.push({
      weekStart,
      weekEnd,
      label: format(weekStartDate, 'M/d'),
      targetHours: Math.round(target * 10) / 10,
      actualHours: Math.round(actual * 10) / 10,
    })
  }
  return points
}

export interface MonthlySeriesPoint {
  monthStart: string
  monthEnd: string
  label: string
  targetHours: number
  actualHours: number
}

export function generateMonthlySeries(
  phases: Phase[],
  logs: StudyLog[],
  monthsCount: number,
  todayISO_: string,
  track: Track = 'main',
): MonthlySeriesPoint[] {
  const today = new Date(todayISO_)
  const currentMonthStart = startOfMonth(today)
  const points: MonthlySeriesPoint[] = []
  for (let i = monthsCount - 1; i >= 0; i--) {
    const monthStartDate = addMonths(currentMonthStart, -i)
    const monthEndDate = endOfMonth(monthStartDate)
    const monthStart = fmt(monthStartDate)
    const monthEnd = fmt(monthEndDate)
    const target = getRangeTargetHours(phases, monthStart, monthEnd, track)
    const actual = sumHoursInRange(logsForTrack(logs, track), monthStart, monthEnd)
    points.push({
      monthStart,
      monthEnd,
      label: format(monthStartDate, 'yyyy/M'),
      targetHours: Math.round(target * 10) / 10,
      actualHours: Math.round(actual * 10) / 10,
    })
  }
  return points
}

export interface PhaseProgress {
  phase: Phase
  totalDays: number
  elapsedDays: number
  targetHours: number
  actualHours: number
  isCurrent: boolean
  isPast: boolean
  isFuture: boolean
}

export function getPhaseProgress(phase: Phase, logs: StudyLog[], todayISO_: string): PhaseProgress {
  const totalDays = differenceInCalendarDays(new Date(phase.endDate), new Date(phase.startDate)) + 1
  const elapsedDays = Math.min(
    Math.max(differenceInCalendarDays(new Date(todayISO_), new Date(phase.startDate)) + 1, 0),
    totalDays,
  )
  const targetHours = getRangeTargetHours(
    [phase],
    phase.startDate,
    phase.endDate,
    phase.track,
  )
  const actualHours = sumHoursInRange(logsForTrack(logs, phase.track), phase.startDate, phase.endDate)
  return {
    phase,
    totalDays,
    elapsedDays,
    targetHours,
    actualHours,
    isCurrent: phase.startDate <= todayISO_ && todayISO_ <= phase.endDate,
    isPast: todayISO_ > phase.endDate,
    isFuture: todayISO_ < phase.startDate,
  }
}

export function addDaysISO(dateISO: string, days: number): string {
  return fmt(addDays(new Date(dateISO), days))
}

export { logsForTrack }

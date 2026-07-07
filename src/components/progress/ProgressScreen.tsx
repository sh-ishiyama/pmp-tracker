import { useMemo, useState } from 'react'
import { useAppData } from '../../hooks/useAppData'
import { Card } from '../ui/Card'
import { Chip } from '../ui/Chip'
import { ProgressBar } from '../ui/ProgressBar'
import { TargetActualBarChart } from '../charts/TargetActualBarChart'
import {
  daysUntilExam,
  generateMonthlySeries,
  generateWeeklySeries,
  getPhaseProgress,
  logsForTrack,
  sumHoursInRange,
  todayISO,
} from '../../data/calculations'

type Range = 'week' | 'month'

export function ProgressScreen() {
  const { data } = useAppData()
  const { phases, logs, settings } = data
  const today = todayISO()
  const [range, setRange] = useState<Range>('week')

  const mainLogs = logsForTrack(logs, 'main')

  const weeklySeries = useMemo(() => generateWeeklySeries(phases, logs, 12, today, 'main'), [phases, logs, today])
  const monthlySeries = useMemo(() => generateMonthlySeries(phases, logs, 6, today, 'main'), [phases, logs, today])

  const chartData =
    range === 'week'
      ? weeklySeries.map((p) => ({ label: p.label, targetHours: p.targetHours, actualHours: p.actualHours }))
      : monthlySeries.map((p) => ({ label: p.label, targetHours: p.targetHours, actualHours: p.actualHours }))

  const mainPhases = phases.filter((p) => p.track === 'main').sort((a, b) => a.order - b.order)
  const phaseProgresses = mainPhases.map((p) => getPhaseProgress(p, logs, today))

  const totalLogged = sumHoursInRange(mainLogs, '0001-01-01', today)
  const totalRemaining = Math.max(0, settings.totalTargetHours - totalLogged)
  const weeksRemaining = Math.max(0, daysUntilExam(settings.examWindowStart, today) / 7)

  return (
    <div className="p-4 flex flex-col gap-4">
      <header className="pt-2">
        <h1 className="text-xl font-bold text-gray-900">進捗</h1>
      </header>

      <Card>
        <p className="text-sm text-gray-500">全体累計（本編165時間）</p>
        <p className="text-2xl font-bold text-gray-900 mt-1">
          {totalLogged.toFixed(1)}h <span className="text-sm text-gray-400 font-normal">/ {settings.totalTargetHours}h</span>
        </p>
        <ProgressBar value={totalLogged} max={settings.totalTargetHours} />
        <p className="text-xs text-gray-400 mt-2">
          残り約{totalRemaining.toFixed(1)}時間 ・ 試験まで残り約{weeksRemaining.toFixed(1)}週
        </p>
      </Card>

      <Card>
        <div className="flex justify-between items-center mb-3">
          <p className="text-sm font-semibold text-gray-700">目標 vs 実績</p>
          <div className="flex gap-2">
            <Chip label="週単位" active={range === 'week'} onClick={() => setRange('week')} />
            <Chip label="月単位" active={range === 'month'} onClick={() => setRange('month')} />
          </div>
        </div>
        <TargetActualBarChart data={chartData} />
      </Card>

      <div>
        <h2 className="text-sm font-semibold text-gray-500 mb-2 px-1">フェーズ別進捗</h2>
        <div className="flex flex-col gap-2">
          {phaseProgresses.map((pp) => (
            <Card key={pp.phase.id} className={pp.isCurrent ? 'ring-2 ring-indigo-200' : ''}>
              <div className="flex justify-between items-baseline">
                <p className="font-semibold text-gray-800 text-sm">{pp.phase.name}</p>
                {pp.isCurrent && <span className="text-xs text-indigo-600 font-semibold">進行中</span>}
                {pp.isPast && <span className="text-xs text-gray-400">完了予定</span>}
                {pp.isFuture && <span className="text-xs text-gray-400">これから</span>}
              </div>
              <p className="text-xs text-gray-400 mt-0.5">
                {pp.phase.startDate.replaceAll('-', '/')} 〜 {pp.phase.endDate.replaceAll('-', '/')}（
                {Math.min(pp.elapsedDays, pp.totalDays)}/{pp.totalDays}日経過）
              </p>
              <div className="mt-2">
                <div className="flex justify-between text-xs text-gray-500 mb-1">
                  <span>
                    {pp.actualHours.toFixed(1)}h / 目安{pp.targetHours.toFixed(1)}h
                  </span>
                </div>
                <ProgressBar value={pp.actualHours} max={Math.max(pp.targetHours, 0.1)} />
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}

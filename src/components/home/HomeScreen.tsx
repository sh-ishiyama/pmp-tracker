import { useAppData } from '../../hooks/useAppData'
import { Card } from '../ui/Card'
import { ProgressBar } from '../ui/ProgressBar'
import type { ScreenKey } from '../BottomNav'
import {
  daysUntilExam,
  getActivePhases,
  getCumulativeExpectedHours,
  getDelayStatus,
  getRangeTargetHours,
  getRequiredWeeklyPace,
  getWeekRangeISO,
  logsForTrack,
  sumHoursInRange,
  todayISO,
  weeklyTargetAvg,
} from '../../data/calculations'

export function HomeScreen({ onNavigate }: { onNavigate: (s: ScreenKey) => void }) {
  const { data } = useAppData()
  const { phases, logs, settings } = data
  const today = todayISO()

  const mainLogs = logsForTrack(logs, 'main')
  const appLogs = logsForTrack(logs, 'application')

  const currentMainPhases = getActivePhases(phases, today, 'main')
  const currentAppPhases = getActivePhases(phases, today, 'application')

  const week = getWeekRangeISO(new Date())
  const weekMainTarget = getRangeTargetHours(phases, week.start, week.end, 'main')
  const weekMainActual = sumHoursInRange(mainLogs, week.start, week.end)
  const weekAppTarget = getRangeTargetHours(phases, week.start, week.end, 'application')
  const weekAppActual = sumHoursInRange(appLogs, week.start, week.end)

  const expectedCumulative = getCumulativeExpectedHours(phases, today, 'main')
  const actualCumulative = sumHoursInRange(mainLogs, '0001-01-01', today)
  const delay = getDelayStatus(expectedCumulative, actualCumulative)
  const pace = getRequiredWeeklyPace(settings.totalTargetHours, actualCumulative, today, settings.examWindowStart)

  const daysLeft = daysUntilExam(settings.examWindowStart, today)

  return (
    <div className="p-4 flex flex-col gap-4">
      <header className="pt-2">
        <p className="text-sm text-gray-400">{today.replaceAll('-', '/')}</p>
        <h1 className="text-xl font-bold text-gray-900">PMP学習トラッカー</h1>
      </header>

      <Card className="bg-indigo-600 text-white border-none">
        <p className="text-sm opacity-80">試験まで</p>
        <p className="text-3xl font-bold mt-1">
          {daysLeft >= 0 ? `あと ${daysLeft} 日` : '受験期間中/終了'}
        </p>
        <p className="text-xs opacity-70 mt-1">
          {settings.examWindowStart.replaceAll('-', '/')} 〜 {settings.examWindowEnd.replaceAll('-', '/')}
        </p>
      </Card>

      {delay.isAhead ? (
        <Card className="bg-emerald-50 border-emerald-200">
          <p className="text-emerald-700 font-semibold">
            順調です（累計 +{delay.deltaHours.toFixed(1)}時間の貯金）
          </p>
        </Card>
      ) : (
        <Card className="bg-amber-50 border-amber-200">
          <p className="text-amber-700 font-semibold">
            累計 {Math.abs(delay.deltaHours).toFixed(1)}時間の遅れです
          </p>
          {pace && (
            <p className="text-amber-700 text-sm mt-1">
              残り約{pace.remainingWeeks.toFixed(1)}週。ペースを戻すには週あたり約
              <span className="font-bold"> {pace.requiredWeeklyHours.toFixed(1)}時間</span> が必要です。
            </p>
          )}
        </Card>
      )}

      {currentMainPhases.map((phase) => (
        <Card key={phase.id}>
          <p className="text-xs text-indigo-600 font-semibold">現在のフェーズ</p>
          <h2 className="text-lg font-bold text-gray-900 mt-0.5">{phase.name}</h2>
          <p className="text-sm text-gray-500 mt-0.5">{phase.description}</p>
          <p className="text-xs text-gray-400 mt-1">
            {phase.startDate.replaceAll('-', '/')} 〜 {phase.endDate.replaceAll('-', '/')}（週
            {phase.weeklyTargetHoursMin}〜{phase.weeklyTargetHoursMax}h目安）
          </p>
          <div className="mt-3">
            <div className="flex justify-between text-sm mb-1">
              <span className="text-gray-500">今週の実績</span>
              <span className="font-semibold text-gray-800">
                {weekMainActual.toFixed(1)}h / 目安{weekMainTarget.toFixed(1)}h
              </span>
            </div>
            <ProgressBar value={weekMainActual} max={Math.max(weekMainTarget, weeklyTargetAvg(phase))} />
          </div>
        </Card>
      ))}

      {currentAppPhases.map((phase) => (
        <Card key={phase.id} className="bg-sky-50 border-sky-100">
          <p className="text-xs text-sky-600 font-semibold">並行タスク：{phase.name}</p>
          <p className="text-sm text-gray-500 mt-0.5">{phase.description}</p>
          <div className="mt-2">
            <div className="flex justify-between text-sm mb-1">
              <span className="text-gray-500">今週の実績</span>
              <span className="font-semibold text-gray-800">
                {weekAppActual.toFixed(1)}h / 目安{weekAppTarget.toFixed(1)}h
              </span>
            </div>
            <ProgressBar value={weekAppActual} max={Math.max(weekAppTarget, 1)} colorClass="bg-sky-500" />
          </div>
        </Card>
      ))}

      <button
        type="button"
        onClick={() => onNavigate('record')}
        className="fixed bottom-20 right-4 max-w-[480px] w-14 h-14 rounded-full bg-indigo-600 text-white text-3xl leading-none shadow-lg flex items-center justify-center active:bg-indigo-700"
        style={{ marginRight: 'max(0px, calc((100vw - 480px) / 2))' }}
        aria-label="学習を記録する"
      >
        +
      </button>
    </div>
  )
}

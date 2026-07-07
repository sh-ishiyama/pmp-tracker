import { useMemo, useState } from 'react'
import { useAppData } from '../../hooks/useAppData'
import { Card } from '../ui/Card'
import { Button } from '../ui/Button'
import { ScoreLineChart } from '../charts/ScoreLineChart'
import { todayISO } from '../../data/calculations'

export function MockExamScreen() {
  const { data, addMockExam, deleteMockExam } = useAppData()
  const today = todayISO()

  const [date, setDate] = useState(today)
  const [label, setLabel] = useState('')
  const [score, setScore] = useState(60)

  const sorted = useMemo(
    () => [...data.mockExams].sort((a, b) => a.date.localeCompare(b.date)),
    [data.mockExams],
  )

  const chartData = sorted.map((m) => ({ label: `${m.date.slice(5).replace('-', '/')} ${m.label}`, scorePercent: m.scorePercent }))

  function handleSave() {
    if (!label.trim()) return
    addMockExam({ date, label: label.trim(), scorePercent: score })
    setLabel('')
    setScore(60)
    setDate(today)
  }

  return (
    <div className="p-4 flex flex-col gap-4">
      <header className="pt-2">
        <h1 className="text-xl font-bold text-gray-900">模擬試験スコア</h1>
      </header>

      {sorted.length > 0 && (
        <Card>
          <p className="text-sm font-semibold text-gray-700 mb-2">得点率の推移</p>
          <ScoreLineChart data={chartData} />
        </Card>
      )}

      <Card className="flex flex-col gap-3">
        <p className="text-sm font-semibold text-gray-700">新しい記録を追加</p>
        <div>
          <label className="text-sm text-gray-500 block mb-1">日付</label>
          <input
            type="date"
            value={date}
            max={today}
            onChange={(e) => setDate(e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-base"
          />
        </div>
        <div>
          <label className="text-sm text-gray-500 block mb-1">回・ラベル</label>
          <input
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="例：模擬試験①"
            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-base"
          />
        </div>
        <div>
          <label className="text-sm text-gray-500 block mb-1">得点率：{score}%</label>
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={score}
            onChange={(e) => setScore(Number(e.target.value))}
          />
        </div>
        <Button onClick={handleSave} fullWidth>
          記録する
        </Button>
      </Card>

      <div className="flex flex-col gap-2">
        {sorted
          .slice()
          .reverse()
          .map((m) => (
            <Card key={m.id} className="flex items-center justify-between py-3">
              <div>
                <p className="text-sm text-gray-800">
                  <span className="font-semibold">{m.date.replaceAll('-', '/')}</span>{' '}
                  <span className="text-gray-400">・</span> {m.label}
                </p>
                <p className="text-lg font-bold text-indigo-600">{m.scorePercent}%</p>
              </div>
              <button
                type="button"
                onClick={() => deleteMockExam(m.id)}
                className="text-gray-300 active:text-red-500 px-2 py-1 text-lg"
                aria-label="削除"
              >
                ×
              </button>
            </Card>
          ))}
      </div>
    </div>
  )
}

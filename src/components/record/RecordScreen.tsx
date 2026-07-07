import { useMemo, useState } from 'react'
import { useAppData } from '../../hooks/useAppData'
import { Card } from '../ui/Card'
import { Chip } from '../ui/Chip'
import { Button } from '../ui/Button'
import { CATEGORY_LABELS, type Category } from '../../data/types'
import { todayISO } from '../../data/calculations'

const PRESETS = [15, 30, 45, 60, 90, 120]
const CATEGORIES = Object.keys(CATEGORY_LABELS) as Category[]

function formatHours(mins: number): string {
  const hours = mins / 60
  return Number.isInteger(hours) ? `${hours}` : hours.toFixed(2).replace(/0$/, '')
}

export function RecordScreen() {
  const { data, addLog, updateLog, deleteLog } = useAppData()
  const today = todayISO()

  const [editingId, setEditingId] = useState<string | null>(null)
  const [date, setDate] = useState(today)
  const [category, setCategory] = useState<Category>('training')
  const [minutes, setMinutes] = useState(30)
  const [memoOpen, setMemoOpen] = useState(false)
  const [memo, setMemo] = useState('')

  const recentLogs = useMemo(
    () =>
      [...data.logs]
        .sort((a, b) => (a.date === b.date ? b.createdAt.localeCompare(a.createdAt) : b.date.localeCompare(a.date)))
        .slice(0, 15),
    [data.logs],
  )

  function resetForm() {
    setEditingId(null)
    setDate(today)
    setCategory('training')
    setMinutes(30)
    setMemo('')
    setMemoOpen(false)
  }

  function handleSave() {
    if (minutes <= 0) return
    if (editingId) {
      updateLog(editingId, { date, category, durationMinutes: minutes, memo: memo || undefined })
    } else {
      addLog({ date, category, durationMinutes: minutes, memo: memo || undefined })
    }
    resetForm()
  }

  function handleEditClick(logId: string) {
    const log = data.logs.find((l) => l.id === logId)
    if (!log) return
    setEditingId(log.id)
    setDate(log.date)
    setCategory(log.category)
    setMinutes(log.durationMinutes)
    setMemo(log.memo ?? '')
    setMemoOpen(!!log.memo)
  }

  return (
    <div className="p-4 flex flex-col gap-4">
      <header className="pt-2">
        <h1 className="text-xl font-bold text-gray-900">学習記録</h1>
      </header>

      <Card className="flex flex-col gap-4">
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
          <label className="text-sm text-gray-500 block mb-2">カテゴリ</label>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <Chip key={c} label={CATEGORY_LABELS[c]} active={category === c} onClick={() => setCategory(c)} />
            ))}
          </div>
        </div>

        <div>
          <label className="text-sm text-gray-500 block mb-2">時間</label>
          <div className="flex flex-wrap gap-2 mb-3">
            {PRESETS.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMinutes(m)}
                className={`rounded-xl px-3 py-2 text-sm font-medium border ${
                  minutes === m
                    ? 'bg-indigo-600 border-indigo-600 text-white'
                    : 'bg-white border-gray-200 text-gray-600'
                }`}
              >
                {m}分
              </button>
            ))}
          </div>
          <input
            type="range"
            min={0}
            max={240}
            step={5}
            value={minutes}
            onChange={(e) => setMinutes(Number(e.target.value))}
          />
          <p className="text-center text-2xl font-bold text-gray-900 mt-2">
            {formatHours(minutes)}時間
            <span className="text-sm text-gray-400 font-normal"> （{minutes}分）</span>
          </p>
        </div>

        {memoOpen ? (
          <div>
            <label className="text-sm text-gray-500 block mb-1">メモ（任意）</label>
            <textarea
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
              rows={2}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm"
              placeholder="例：第3章 スコープ管理"
            />
          </div>
        ) : (
          <button type="button" onClick={() => setMemoOpen(true)} className="text-sm text-indigo-600 text-left">
            + メモを追加
          </button>
        )}

        <div className="flex gap-2">
          {editingId && (
            <Button variant="secondary" onClick={resetForm} className="shrink-0">
              キャンセル
            </Button>
          )}
          <Button onClick={handleSave} fullWidth>
            {editingId ? '更新する' : '記録する'}
          </Button>
        </div>
      </Card>

      <div>
        <h2 className="text-sm font-semibold text-gray-500 mb-2 px-1">直近の記録</h2>
        <div className="flex flex-col gap-2">
          {recentLogs.length === 0 && (
            <p className="text-sm text-gray-400 px-1">まだ記録がありません</p>
          )}
          {recentLogs.map((log) => (
            <Card key={log.id} className="flex items-center justify-between py-3">
              <button type="button" onClick={() => handleEditClick(log.id)} className="text-left flex-1">
                <p className="text-sm text-gray-800">
                  <span className="font-semibold">{log.date.replaceAll('-', '/')}</span>{' '}
                  <span className="text-gray-400">・</span> {CATEGORY_LABELS[log.category]}{' '}
                  <span className="font-semibold">{(log.durationMinutes / 60).toFixed(1)}h</span>
                </p>
                {log.memo && <p className="text-xs text-gray-400 mt-0.5">{log.memo}</p>}
              </button>
              <button
                type="button"
                onClick={() => deleteLog(log.id)}
                className="text-gray-300 active:text-red-500 px-2 py-1 text-lg"
                aria-label="削除"
              >
                ×
              </button>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}

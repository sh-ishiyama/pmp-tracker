import { useRef, useState } from 'react'
import { useAppData } from '../../hooks/useAppData'
import { Card } from '../ui/Card'
import { Button } from '../ui/Button'
import { Chip } from '../ui/Chip'
import type { Phase, Track } from '../../data/types'

function genPhaseTemplate(order: number): Omit<Phase, 'id'> {
  return {
    order,
    track: 'main',
    name: '新しいフェーズ',
    startDate: new Date().toISOString().slice(0, 10),
    endDate: new Date().toISOString().slice(0, 10),
    weeklyTargetHoursMin: 2,
    weeklyTargetHoursMax: 3,
    description: '',
  }
}

function PhaseEditor({ phase }: { phase: Phase }) {
  const { updatePhase, deletePhase } = useAppData()
  const [open, setOpen] = useState(false)

  return (
    <Card>
      <button type="button" onClick={() => setOpen((v) => !v)} className="w-full text-left">
        <div className="flex justify-between items-baseline">
          <p className="font-semibold text-gray-800 text-sm">{phase.name}</p>
          <span className="text-xs text-gray-400">{open ? '閉じる ▲' : '編集 ▼'}</span>
        </div>
        <p className="text-xs text-gray-400 mt-0.5">
          {phase.startDate.replaceAll('-', '/')} 〜 {phase.endDate.replaceAll('-', '/')} ・ 週
          {phase.weeklyTargetHoursMin}〜{phase.weeklyTargetHoursMax}h ・{' '}
          {phase.track === 'main' ? '本編' : '並行タスク'}
        </p>
      </button>

      {open && (
        <div className="mt-3 flex flex-col gap-3 border-t border-gray-100 pt-3">
          <div>
            <label className="text-xs text-gray-500 block mb-1">名称</label>
            <input
              type="text"
              value={phase.name}
              onChange={(e) => updatePhase(phase.id, { name: e.target.value })}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="text-xs text-gray-500 block mb-1">説明</label>
            <input
              type="text"
              value={phase.description}
              onChange={(e) => updatePhase(phase.id, { description: e.target.value })}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <div className="flex gap-2">
            <div className="flex-1">
              <label className="text-xs text-gray-500 block mb-1">開始日</label>
              <input
                type="date"
                value={phase.startDate}
                onChange={(e) => updatePhase(phase.id, { startDate: e.target.value })}
                className="w-full border border-gray-200 rounded-lg px-2 py-2 text-sm"
              />
            </div>
            <div className="flex-1">
              <label className="text-xs text-gray-500 block mb-1">終了日</label>
              <input
                type="date"
                value={phase.endDate}
                onChange={(e) => updatePhase(phase.id, { endDate: e.target.value })}
                className="w-full border border-gray-200 rounded-lg px-2 py-2 text-sm"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <div className="flex-1">
              <label className="text-xs text-gray-500 block mb-1">週目標(下限h)</label>
              <input
                type="number"
                min={0}
                step={0.5}
                value={phase.weeklyTargetHoursMin}
                onChange={(e) => updatePhase(phase.id, { weeklyTargetHoursMin: Number(e.target.value) })}
                className="w-full border border-gray-200 rounded-lg px-2 py-2 text-sm"
              />
            </div>
            <div className="flex-1">
              <label className="text-xs text-gray-500 block mb-1">週目標(上限h)</label>
              <input
                type="number"
                min={0}
                step={0.5}
                value={phase.weeklyTargetHoursMax}
                onChange={(e) => updatePhase(phase.id, { weeklyTargetHoursMax: Number(e.target.value) })}
                className="w-full border border-gray-200 rounded-lg px-2 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="text-xs text-gray-500 block mb-1">種別</label>
            <div className="flex gap-2">
              <Chip label="本編（165h集計対象）" active={phase.track === 'main'} onClick={() => updatePhase(phase.id, { track: 'main' as Track })} />
              <Chip label="並行タスク" active={phase.track === 'application'} onClick={() => updatePhase(phase.id, { track: 'application' as Track })} />
            </div>
          </div>
          <Button variant="danger" onClick={() => deletePhase(phase.id)}>
            このフェーズを削除
          </Button>
        </div>
      )}
    </Card>
  )
}

export function PlanEditScreen() {
  const { data, updateSettings, addPhase, exportData, importData, resetData } = useAppData()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [importError, setImportError] = useState<string | null>(null)

  const phases = [...data.phases].sort((a, b) => a.order - b.order)

  function handleImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        importData(String(reader.result))
        setImportError(null)
      } catch {
        setImportError('読み込みに失敗しました。正しいバックアップファイルか確認してください。')
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  function handleReset() {
    if (window.confirm('計画・記録・模試スコアをすべて初期状態に戻します。よろしいですか？')) {
      resetData()
    }
  }

  return (
    <div className="p-4 flex flex-col gap-4">
      <header className="pt-2">
        <h1 className="text-xl font-bold text-gray-900">計画・設定</h1>
      </header>

      <Card className="flex flex-col gap-3">
        <p className="text-sm font-semibold text-gray-700">全体設定</p>
        <div className="flex gap-2">
          <div className="flex-1">
            <label className="text-xs text-gray-500 block mb-1">試験期間 開始</label>
            <input
              type="date"
              value={data.settings.examWindowStart}
              onChange={(e) => updateSettings({ examWindowStart: e.target.value })}
              className="w-full border border-gray-200 rounded-lg px-2 py-2 text-sm"
            />
          </div>
          <div className="flex-1">
            <label className="text-xs text-gray-500 block mb-1">試験期間 終了</label>
            <input
              type="date"
              value={data.settings.examWindowEnd}
              onChange={(e) => updateSettings({ examWindowEnd: e.target.value })}
              className="w-full border border-gray-200 rounded-lg px-2 py-2 text-sm"
            />
          </div>
        </div>
        <div>
          <label className="text-xs text-gray-500 block mb-1">総目標時間(h)</label>
          <input
            type="number"
            min={0}
            value={data.settings.totalTargetHours}
            onChange={(e) => updateSettings({ totalTargetHours: Number(e.target.value) })}
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
          />
        </div>
      </Card>

      <div>
        <div className="flex justify-between items-center mb-2 px-1">
          <h2 className="text-sm font-semibold text-gray-500">フェーズ一覧</h2>
          <button
            type="button"
            onClick={() => addPhase(genPhaseTemplate(phases.length + 1))}
            className="text-sm text-indigo-600 font-medium"
          >
            + フェーズ追加
          </button>
        </div>
        <div className="flex flex-col gap-2">
          {phases.map((phase) => (
            <PhaseEditor key={phase.id} phase={phase} />
          ))}
        </div>
      </div>

      <Card className="flex flex-col gap-3">
        <p className="text-sm font-semibold text-gray-700">バックアップ</p>
        <p className="text-xs text-gray-400">
          データは端末内のみに保存されます。機種変更やブラウザデータ削除に備え、定期的にエクスポートしてください。
        </p>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={exportData} fullWidth>
            JSONエクスポート
          </Button>
          <Button variant="secondary" onClick={() => fileInputRef.current?.click()} fullWidth>
            JSONインポート
          </Button>
          <input ref={fileInputRef} type="file" accept="application/json" onChange={handleImportFile} className="hidden" />
        </div>
        {importError && <p className="text-xs text-red-500">{importError}</p>}
      </Card>

      <Card>
        <Button variant="danger" onClick={handleReset} fullWidth>
          初期計画にリセット
        </Button>
      </Card>
    </div>
  )
}

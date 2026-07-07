export type ScreenKey = 'home' | 'record' | 'progress' | 'mock' | 'plan'

const TABS: { key: ScreenKey; label: string; icon: string }[] = [
  { key: 'home', label: 'ホーム', icon: '🏠' },
  { key: 'record', label: '記録', icon: '✏️' },
  { key: 'progress', label: '進捗', icon: '📊' },
  { key: 'mock', label: '模試', icon: '🎯' },
  { key: 'plan', label: '計画', icon: '⚙️' },
]

export function BottomNav({
  current,
  onChange,
}: {
  current: ScreenKey
  onChange: (key: ScreenKey) => void
}) {
  return (
    <nav
      className="sticky bottom-0 left-0 right-0 bg-white border-t border-gray-200 flex justify-around"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      {TABS.map((tab) => (
        <button
          key={tab.key}
          type="button"
          onClick={() => onChange(tab.key)}
          className={`flex flex-col items-center justify-center flex-1 py-2 gap-0.5 text-xs ${
            current === tab.key ? 'text-indigo-600' : 'text-gray-400'
          }`}
        >
          <span className="text-xl leading-none">{tab.icon}</span>
          <span>{tab.label}</span>
        </button>
      ))}
    </nav>
  )
}

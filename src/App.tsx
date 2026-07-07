import { useState } from 'react'
import { AppDataProvider } from './hooks/useAppData'
import { BottomNav, type ScreenKey } from './components/BottomNav'
import { HomeScreen } from './components/home/HomeScreen'
import { RecordScreen } from './components/record/RecordScreen'
import { ProgressScreen } from './components/progress/ProgressScreen'
import { MockExamScreen } from './components/mock/MockExamScreen'
import { PlanEditScreen } from './components/plan/PlanEditScreen'

function Screens({ screen, onNavigate }: { screen: ScreenKey; onNavigate: (s: ScreenKey) => void }) {
  switch (screen) {
    case 'home':
      return <HomeScreen onNavigate={onNavigate} />
    case 'record':
      return <RecordScreen />
    case 'progress':
      return <ProgressScreen />
    case 'mock':
      return <MockExamScreen />
    case 'plan':
      return <PlanEditScreen />
  }
}

function App() {
  const [screen, setScreen] = useState<ScreenKey>('home')

  return (
    <AppDataProvider>
      <div className="flex-1 overflow-y-auto pb-4">
        <Screens screen={screen} onNavigate={setScreen} />
      </div>
      <BottomNav current={screen} onChange={setScreen} />
    </AppDataProvider>
  )
}

export default App

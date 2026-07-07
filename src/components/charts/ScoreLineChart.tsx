import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

export interface ScorePoint {
  label: string
  scorePercent: number
}

export function ScoreLineChart({ data }: { data: ScorePoint[] }) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="label" tick={{ fontSize: 11 }} />
        <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} unit="%" />
        <Tooltip formatter={(value) => `${value}%`} />
        <ReferenceLine y={61} stroke="#f59e0b" strokeDasharray="4 4" label={{ value: '目安ライン', fontSize: 10, fill: '#f59e0b' }} />
        <Line type="monotone" dataKey="scorePercent" name="得点率" stroke="#4f46e5" strokeWidth={2} dot={{ r: 4 }} />
      </LineChart>
    </ResponsiveContainer>
  )
}

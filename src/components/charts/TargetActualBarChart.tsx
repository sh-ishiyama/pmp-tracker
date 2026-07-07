import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

export interface BarChartPoint {
  label: string
  targetHours: number
  actualHours: number
}

export function TargetActualBarChart({ data }: { data: BarChartPoint[] }) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="label" tick={{ fontSize: 11 }} />
        <YAxis tick={{ fontSize: 11 }} unit="h" />
        <Tooltip formatter={(value) => `${value}h`} />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Bar dataKey="targetHours" name="目標" fill="#c7d2fe" radius={[4, 4, 0, 0]} />
        <Bar dataKey="actualHours" name="実績" fill="#4f46e5" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}

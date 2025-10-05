import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import { ChartDataPoint } from '@/types';

interface RsiChartProps {
  data: ChartDataPoint[];
}

export default function RsiChart({ data }: RsiChartProps) {
  if (data.length === 0) {
    return (
      <div className="h-80 flex items-center justify-center text-slate-500">
        Waiting for data...
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={320}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
        <XAxis
          dataKey="timestamp"
          stroke="#94a3b8"
          tick={{ fill: '#94a3b8' }}
          tickLine={{ stroke: '#94a3b8' }}
        />
        <YAxis
          stroke="#94a3b8"
          tick={{ fill: '#94a3b8' }}
          tickLine={{ stroke: '#94a3b8' }}
          domain={[0, 100]}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: '#1e293b',
            border: '1px solid #334155',
            borderRadius: '8px',
            color: '#fff',
          }}
          formatter={(value: number) => [value.toFixed(2), 'RSI']}
        />
        <ReferenceLine y={70} stroke="#ef4444" strokeDasharray="3 3" label={{ value: 'Overbought (70)', fill: '#ef4444', position: 'right' }} />
        <ReferenceLine y={30} stroke="#10b981" strokeDasharray="3 3" label={{ value: 'Oversold (30)', fill: '#10b981', position: 'right' }} />
        <Line
          type="monotone"
          dataKey="rsi"
          stroke="#f59e0b"
          strokeWidth={2}
          dot={false}
          name="RSI"
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

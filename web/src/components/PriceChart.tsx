import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { ChartDataPoint } from '@/types';

interface PriceChartProps {
  data: ChartDataPoint[];
  token: string;
}

export default function PriceChart({ data, token }: PriceChartProps) {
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
          domain={['auto', 'auto']}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: '#1e293b',
            border: '1px solid #334155',
            borderRadius: '8px',
            color: '#fff',
          }}
          formatter={(value: number) => [
            `$${value.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}`,
            'Price',
          ]}
        />
        <Line
          type="monotone"
          dataKey="price"
          stroke="#3b82f6"
          strokeWidth={2}
          dot={false}
          name={token}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

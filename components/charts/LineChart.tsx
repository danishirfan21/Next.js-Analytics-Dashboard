'use client'

import {
  LineChart as RechartsLineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'
import { LineChartProps } from '@/types/analytics'

export default function LineChart({ data, title, className = '' }: LineChartProps) {
  return (
    <div className={`bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 ${className}`}>
      <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">{title}</h3>
      <ResponsiveContainer width="100%" height={300}>
        <RechartsLineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" className="dark:stroke-gray-700" />
          <XAxis
            dataKey="date"
            className="text-gray-700 dark:text-gray-300"
            tick={{ fill: 'currentColor' }}
          />
          <YAxis
            className="text-gray-700 dark:text-gray-300"
            tick={{ fill: 'currentColor' }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'rgba(255, 255, 255, 0.95)',
              border: '1px solid #e5e7eb',
              borderRadius: '0.5rem',
            }}
            labelStyle={{ color: '#111827' }}
          />
          <Legend />
          <Line
            type="monotone"
            dataKey="pageViews"
            stroke="#3b82f6"
            strokeWidth={2}
            name="Page Views"
            dot={{ fill: '#3b82f6' }}
          />
          <Line
            type="monotone"
            dataKey="visitors"
            stroke="#10b981"
            strokeWidth={2}
            name="Visitors"
            dot={{ fill: '#10b981' }}
          />
        </RechartsLineChart>
      </ResponsiveContainer>
    </div>
  )
}

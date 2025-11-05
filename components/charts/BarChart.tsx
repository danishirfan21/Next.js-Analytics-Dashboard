'use client'

import { BarChart as RechartsBarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { ChartProps } from '@/types/analytics'

export default function BarChart({ data, title, className = '' }: ChartProps) {
  return (
    <div className={`bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 ${className}`}>
      <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">{title}</h3>
      <ResponsiveContainer width="100%" height={300}>
        <RechartsBarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" className="dark:stroke-gray-700" />
          <XAxis
            dataKey="name"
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
          <Bar dataKey="value" fill="#3b82f6" name="Value" />
        </RechartsBarChart>
      </ResponsiveContainer>
    </div>
  )
}

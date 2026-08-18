import { useEffect, useState } from 'react'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts'
import { getMonthlySales } from '../api.js'
import Skeleton from './Skeleton.jsx'

export default function RevenueLineChart({ filters }) {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    getMonthlySales(filters)
      .then(setData)
      .finally(() => setLoading(false))
  }, [filters.from, filters.to, filters.category])

  if (loading) {
    return <Skeleton className="chart-skeleton" style={{ height: 320 }} />
  }

  if (data.length === 0) {
    return <div className="empty-state">No sales data for this range.</div>
  }

  return (
    <ResponsiveContainer width="100%" height={320}>
      <AreaChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7C3AED" stopOpacity={0.5} />
            <stop offset="100%" stopColor="#7C3AED" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="revenueStroke" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#7C3AED" />
            <stop offset="100%" stopColor="#EC4899" />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
        <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'var(--text-muted)' }} stroke="var(--border)" />
        <YAxis tick={{ fontSize: 12, fill: 'var(--text-muted)' }} stroke="var(--border)" />
        <Tooltip
          formatter={(value) => [`$${value.toLocaleString()}`, 'Revenue']}
          contentStyle={{ borderRadius: 10, border: 'none', boxShadow: '0 6px 20px rgba(0,0,0,0.15)' }}
        />
        <Area
          type="monotone"
          dataKey="revenue"
          stroke="url(#revenueStroke)"
          strokeWidth={3}
          fill="url(#revenueFill)"
          dot={{ r: 4, fill: '#7C3AED', strokeWidth: 0 }}
          activeDot={{ r: 6 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}

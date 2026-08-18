import { useEffect, useState } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts'
import { getSalesByRegion } from '../api.js'
import Skeleton from './Skeleton.jsx'

export default function RegionBarChart({ filters }) {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    getSalesByRegion(filters)
      .then(setData)
      .finally(() => setLoading(false))
  }, [filters.from, filters.to, filters.category])

  if (loading) {
    return <Skeleton className="chart-skeleton" style={{ height: 280 }} />
  }

  if (data.length === 0) {
    return <div className="empty-state">No region data for this range.</div>
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart
        data={data}
        layout="vertical"
        margin={{ top: 10, right: 30, left: 20, bottom: 0 }}
      >
        <defs>
          <linearGradient id="regionFill" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#06B6D4" />
            <stop offset="100%" stopColor="#2563EB" />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
        <XAxis type="number" tick={{ fontSize: 12, fill: 'var(--text-muted)' }} stroke="var(--border)" />
        <YAxis type="category" dataKey="region" tick={{ fontSize: 12, fill: 'var(--text-muted)' }} stroke="var(--border)" width={70} />
        <Tooltip
          formatter={(value) => [`$${value.toLocaleString()}`, 'Revenue']}
          contentStyle={{ borderRadius: 10, border: 'none', boxShadow: '0 6px 20px rgba(0,0,0,0.15)' }}
        />
        <Bar dataKey="revenue" fill="url(#regionFill)" radius={[0, 8, 8, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}

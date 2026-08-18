import { useEffect, useState } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts'
import { getSalesByCategory } from '../api.js'
import Skeleton from './Skeleton.jsx'

const BAR_COLORS = ['#7C3AED', '#EC4899', '#F59E0B', '#10B981', '#3B82F6', '#EF4444']

export default function CategoryBarChart({ filters }) {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    getSalesByCategory(filters)
      .then(setData)
      .finally(() => setLoading(false))
  }, [filters.from, filters.to, filters.category])

  if (loading) {
    return <Skeleton className="chart-skeleton" style={{ height: 300 }} />
  }

  if (data.length === 0) {
    return <div className="empty-state">No category data for this range.</div>
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
        <XAxis dataKey="category" tick={{ fontSize: 12, fill: 'var(--text-muted)' }} stroke="var(--border)" />
        <YAxis tick={{ fontSize: 12, fill: 'var(--text-muted)' }} stroke="var(--border)" />
        <Tooltip
          formatter={(value) => [`$${value.toLocaleString()}`, 'Revenue']}
          contentStyle={{ borderRadius: 10, border: 'none', boxShadow: '0 6px 20px rgba(0,0,0,0.15)' }}
        />
        <Bar dataKey="revenue" radius={[8, 8, 0, 0]}>
          {data.map((entry, index) => (
            <Cell key={entry.category} fill={BAR_COLORS[index % BAR_COLORS.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

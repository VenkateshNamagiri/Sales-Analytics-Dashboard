import { useEffect, useState } from 'react'
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
} from 'recharts'
import { getSalesByCategory } from '../api.js'
import Skeleton from './Skeleton.jsx'

const COLORS = ['#7C3AED', '#EC4899', '#F59E0B', '#10B981', '#3B82F6', '#EF4444']

export default function CategoryPieChart({ filters }) {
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
      <PieChart>
        <Pie
          data={data}
          dataKey="revenue"
          nameKey="category"
          cx="50%"
          cy="50%"
          innerRadius={55}
          outerRadius={100}
          paddingAngle={3}
          label={({ category, percent }) => `${category} ${(percent * 100).toFixed(0)}%`}
        >
          {data.map((entry, index) => (
            <Cell key={entry.category} fill={COLORS[index % COLORS.length]} stroke="var(--surface)" strokeWidth={2} />
          ))}
        </Pie>
        <Tooltip
          formatter={(value) => [`$${value.toLocaleString()}`, 'Revenue']}
          contentStyle={{ borderRadius: 10, border: 'none', boxShadow: '0 6px 20px rgba(0,0,0,0.15)' }}
        />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  )
}

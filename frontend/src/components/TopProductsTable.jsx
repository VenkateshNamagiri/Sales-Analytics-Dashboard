import { useEffect, useState } from 'react'
import { getTopProducts } from '../api.js'
import Skeleton from './Skeleton.jsx'

const currency = (n) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n || 0)

export default function TopProductsTable({ filters }) {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    getTopProducts(filters)
      .then(setRows)
      .finally(() => setLoading(false))
  }, [filters.from, filters.to, filters.category])

  if (loading) {
    return (
      <div>
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="table-skeleton-row" />
        ))}
      </div>
    )
  }

  if (rows.length === 0) {
    return <div className="empty-state">No product data for this range.</div>
  }

  return (
    <table className="top-products-table">
      <thead>
        <tr>
          <th>Rank</th>
          <th>Product</th>
          <th>Category</th>
          <th>Units Sold</th>
          <th>Total Revenue</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.rank}>
            <td>#{r.rank}</td>
            <td>{r.product}</td>
            <td>{r.category}</td>
            <td>{r.units_sold}</td>
            <td>{currency(r.total_revenue)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

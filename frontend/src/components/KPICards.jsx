import { useEffect, useState } from 'react'
import { getKpis } from '../api.js'
import Skeleton from './Skeleton.jsx'

const currency = (n) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n || 0)

export default function KPICards({ filters }) {
  const [kpis, setKpis] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    getKpis(filters)
      .then(setKpis)
      .finally(() => setLoading(false))
  }, [filters.from, filters.to, filters.category])

  const growth = kpis?.mom_growth
  const growthLabel = growth == null ? 'Not enough data' : `${growth > 0 ? '+' : ''}${growth}% vs last month`
  const growthClass = growth == null ? '' : growth >= 0 ? 'positive' : 'negative'

  const cards = [
    {
      label: 'Total Revenue',
      value: kpis ? currency(kpis.total_revenue) : '—',
    },
    {
      label: 'Total Orders',
      value: kpis ? kpis.total_orders.toLocaleString() : '—',
    },
    {
      label: 'Average Order Value',
      value: kpis ? currency(kpis.avg_order_value) : '—',
    },
    {
      label: 'Best Selling Product',
      value: kpis?.best_selling_product?.name || '—',
      sub: kpis?.best_selling_product?.units_sold
        ? `${kpis.best_selling_product.units_sold} units sold`
        : null,
    },
    {
      label: 'Revenue Growth',
      value: growth == null ? '—' : `${growth > 0 ? '+' : ''}${growth}%`,
      valueClass: growthClass,
      sub: kpis ? growthLabel : null,
    },
  ]

  return (
    <section className="kpi-grid">
      {cards.map((card) => (
        <div className="kpi-card" key={card.label}>
          <span className="kpi-label">{card.label}</span>
          {loading ? (
            <Skeleton className="kpi-value-skeleton" />
          ) : (
            <span className={`kpi-value ${card.valueClass || ''}`}>{card.value}</span>
          )}
          {!loading && card.sub && <span className="kpi-sub">{card.sub}</span>}
        </div>
      ))}
    </section>
  )
}

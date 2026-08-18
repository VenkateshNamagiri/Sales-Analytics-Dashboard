import { useEffect, useState } from 'react'
import { getCategories, getExportUrl } from '../api.js'

export default function FilterBar({ filters, setFilters }) {
  const [categories, setCategories] = useState([])

  useEffect(() => {
    getCategories()
      .then((data) => setCategories(data))
      .catch(() => setCategories([]))
  }, [])

  const handleChange = (field) => (e) => {
    setFilters((prev) => ({ ...prev, [field]: e.target.value }))
  }

  const handleReset = () => {
    setFilters({ from: '', to: '', category: 'All' })
  }

  return (
    <section className="filter-bar">
      <div className="filter-field">
        <label>From</label>
        <input type="date" value={filters.from} onChange={handleChange('from')} />
      </div>

      <div className="filter-field">
        <label>To</label>
        <input type="date" value={filters.to} onChange={handleChange('to')} />
      </div>

      <div className="filter-field">
        <label>Category</label>
        <select value={filters.category} onChange={handleChange('category')}>
          <option value="All">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.name}>{c.name}</option>
          ))}
        </select>
      </div>

      <button className="filter-reset" onClick={handleReset}>Reset</button>

      <a
        className="export-button"
        href={getExportUrl(filters)}
        download="filtered_sales.csv"
      >
        ⬇ Export CSV
      </a>
    </section>
  )
}

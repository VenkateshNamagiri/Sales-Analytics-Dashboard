import { useState } from 'react'
import Navbar from './components/Navbar.jsx'
import FilterBar from './components/FilterBar.jsx'
import KPICards from './components/KPICards.jsx'
import RevenueLineChart from './components/RevenueLineChart.jsx'
import CategoryBarChart from './components/CategoryBarChart.jsx'
import CategoryPieChart from './components/CategoryPieChart.jsx'
import RegionBarChart from './components/RegionBarChart.jsx'
import TopProductsTable from './components/TopProductsTable.jsx'
import './App.css'

export default function App() {
  const [filters, setFilters] = useState({ from: '', to: '', category: 'All' })

  return (
    <div className="app-shell">
      <Navbar />
      <main className="app-main">
        <FilterBar filters={filters} setFilters={setFilters} />

        <KPICards filters={filters} />

        <section className="panel">
          <h2 className="panel-title">Revenue Over Time</h2>
          <RevenueLineChart filters={filters} />
        </section>

        <section className="two-col">
          <div className="panel">
            <h2 className="panel-title">Revenue by Category</h2>
            <CategoryBarChart filters={filters} />
          </div>
          <div className="panel">
            <h2 className="panel-title">Category Share</h2>
            <CategoryPieChart filters={filters} />
          </div>
        </section>

        <section className="panel">
          <h2 className="panel-title">Revenue by Region</h2>
          <RegionBarChart filters={filters} />
        </section>

        <section className="panel">
          <h2 className="panel-title">Top 5 Products</h2>
          <TopProductsTable filters={filters} />
        </section>
      </main>
    </div>
  )
}

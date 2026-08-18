# Sales Analytics Dashboard

Full-stack dashboard: React + Recharts frontend, Flask backend, MySQL database.

## 1. Database

Create the schema:

mysql -u root -p < backend/schema.sql


## 2. Backend

cd backend       
pip install -r requirements.txt

Seed the database with sample data:

python seed.py


Run the API:

python app.py


The API will be live at http://localhost:5000.

## 3. Frontend

cd frontend
npm install
npm run dev


Open http://localhost:5173. The frontend expects the backend at
http://localhost:5000/api (configured in `src/api.js`).

## What's included

- backend/schema.sql — CREATE DATABASE / CREATE TABLE statements
- backend/seed.py — inserts 5 categories, 15 products, 260 sales records
  spread across the last 12 months and 4 regions
- backend/app.py — all 6 required endpoints, each filterable by
  ?from=&to=&category=, plus `/api/sales/export` for CSV download
- frontend/src/ — React app: KPI cards, line chart, bar + pie charts,
  horizontal bar chart, top-products table, and a filter bar that drives
  every component at once

## Extra features added

- **Dark mode** — toggle in the navbar (🌙/☀️ button). Theme is stored in
  localStorage so it persists across reloads, and 
- **CSV export** — the "Export CSV" button in the filter bar hits
  GET /api/sales/export (respects the current from/to/category filters)
  and downloads a filtered_sales.csv with one row per sale.
- **Loading skeletons** — `components/Skeleton.jsx` is a small reusable
  shimmer placeholder used by the KPI cards, all four charts, and the
  top-products table while their data is in flight.
- **Revenue Growth KPI** — a KPI card showing month-over-month revenue
  growth (%, green for positive / red for negative), computed server-side
  in /api/kpis by comparing the two most recent months of filtered data.


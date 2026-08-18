"""
Sales Analytics Dashboard — Flask backend

Endpoints:
    GET /api/kpis
    GET /api/sales/monthly
    GET /api/sales/by-category
    GET /api/sales/by-region
    GET /api/sales/top-products
    GET /api/sales/filter
    GET /api/categories        (helper, used to populate the filter dropdown)

All endpoints (except /api/categories) accept optional query params:
    from=YYYY-MM-DD
    to=YYYY-MM-DD
    category=<category name>
"""

import csv
import io

from flask import Flask, request, jsonify, Response
from flask_cors import CORS

from db import get_connection

app = Flask(__name__)
CORS(app)


def build_filters(args):
    """Turn ?from=&to=&category= query params into a SQL WHERE clause
    fragment + params list. Always includes a JOIN-friendly alias setup
    (assumes 's' = sales, 'p' = products, 'c' = categories in the query)."""
    clauses = []
    params = []

    from_date = args.get("from")
    to_date = args.get("to")
    category = args.get("category")

    if from_date:
        clauses.append("s.sold_on >= %s")
        params.append(from_date)
    if to_date:
        clauses.append("s.sold_on <= %s")
        params.append(to_date)
    if category and category.lower() != "all":
        clauses.append("c.name = %s")
        params.append(category)

    where_sql = f"WHERE {' AND '.join(clauses)}" if clauses else ""
    return where_sql, params


@app.route("/api/categories")
def categories():
    conn = get_connection()
    cur = conn.cursor(dictionary=True)
    cur.execute("SELECT id, name FROM categories ORDER BY name")
    rows = cur.fetchall()
    cur.close()
    conn.close()
    return jsonify(rows)


@app.route("/api/kpis")
def kpis():
    where_sql, params = build_filters(request.args)

    conn = get_connection()
    cur = conn.cursor(dictionary=True)

    cur.execute(
        f"""
        SELECT
            COALESCE(SUM(s.total_amount), 0) AS total_revenue,
            COUNT(*) AS total_orders,
            COALESCE(AVG(s.total_amount), 0) AS avg_order_value
        FROM sales s
        JOIN products p ON s.product_id = p.id
        JOIN categories c ON p.category_id = c.id
        {where_sql}
        """,
        params,
    )
    summary = cur.fetchone()

    cur.execute(
        f"""
        SELECT p.name AS product_name, SUM(s.quantity) AS units_sold
        FROM sales s
        JOIN products p ON s.product_id = p.id
        JOIN categories c ON p.category_id = c.id
        {where_sql}
        GROUP BY p.id, p.name
        ORDER BY units_sold DESC
        LIMIT 1
        """,
        params,
    )
    best_seller = cur.fetchone()

    # Month-over-month revenue growth: compare the most recent two months
    # that actually have sales in them (respecting the same filters).
    cur.execute(
        f"""
        SELECT YEAR(s.sold_on) AS yr, MONTH(s.sold_on) AS mo,
               SUM(s.total_amount) AS revenue
        FROM sales s
        JOIN products p ON s.product_id = p.id
        JOIN categories c ON p.category_id = c.id
        {where_sql}
        GROUP BY yr, mo
        ORDER BY yr DESC, mo DESC
        LIMIT 2
        """,
        params,
    )
    last_two_months = cur.fetchall()

    mom_growth = None
    if len(last_two_months) == 2:
        latest = float(last_two_months[0]["revenue"])
        previous = float(last_two_months[1]["revenue"])
        if previous > 0:
            mom_growth = round(((latest - previous) / previous) * 100, 1)

    cur.close()
    conn.close()

    return jsonify({
        "total_revenue": float(summary["total_revenue"]),
        "total_orders": summary["total_orders"],
        "avg_order_value": round(float(summary["avg_order_value"]), 2),
        "best_selling_product": {
            "name": best_seller["product_name"] if best_seller else None,
            "units_sold": best_seller["units_sold"] if best_seller else 0,
        },
        "mom_growth": mom_growth,  # percent, e.g. 12.4 or -5.3; null if not enough data
    })


@app.route("/api/sales/monthly")
def sales_monthly():
    where_sql, params = build_filters(request.args)

    conn = get_connection()
    cur = conn.cursor(dictionary=True)
    cur.execute(
        f"""
        SELECT DATE_FORMAT(s.sold_on, '%b %Y') AS month,
               SUM(s.total_amount) AS revenue,
               YEAR(s.sold_on) AS yr, MONTH(s.sold_on) AS mo
        FROM sales s
        JOIN products p ON s.product_id = p.id
        JOIN categories c ON p.category_id = c.id
        {where_sql}
        GROUP BY yr, mo, month
        ORDER BY yr, mo
        """,
        params,
    )
    rows = cur.fetchall()
    cur.close()
    conn.close()

    return jsonify([
        {"month": r["month"], "revenue": float(r["revenue"])} for r in rows
    ])


@app.route("/api/sales/by-category")
def sales_by_category():
    where_sql, params = build_filters(request.args)

    conn = get_connection()
    cur = conn.cursor(dictionary=True)
    cur.execute(
        f"""
        SELECT c.name AS category, SUM(s.total_amount) AS revenue
        FROM sales s
        JOIN products p ON s.product_id = p.id
        JOIN categories c ON p.category_id = c.id
        {where_sql}
        GROUP BY c.name
        ORDER BY revenue DESC
        """,
        params,
    )
    rows = cur.fetchall()
    cur.close()
    conn.close()

    return jsonify([
        {"category": r["category"], "revenue": float(r["revenue"])} for r in rows
    ])


@app.route("/api/sales/by-region")
def sales_by_region():
    where_sql, params = build_filters(request.args)

    conn = get_connection()
    cur = conn.cursor(dictionary=True)
    cur.execute(
        f"""
        SELECT s.region AS region, SUM(s.total_amount) AS revenue
        FROM sales s
        JOIN products p ON s.product_id = p.id
        JOIN categories c ON p.category_id = c.id
        {where_sql}
        GROUP BY s.region
        ORDER BY revenue DESC
        """,
        params,
    )
    rows = cur.fetchall()
    cur.close()
    conn.close()

    return jsonify([
        {"region": r["region"], "revenue": float(r["revenue"])} for r in rows
    ])


@app.route("/api/sales/top-products")
def top_products():
    where_sql, params = build_filters(request.args)

    conn = get_connection()
    cur = conn.cursor(dictionary=True)
    cur.execute(
        f"""
        SELECT p.name AS product, c.name AS category,
               SUM(s.quantity) AS units_sold,
               SUM(s.total_amount) AS total_revenue
        FROM sales s
        JOIN products p ON s.product_id = p.id
        JOIN categories c ON p.category_id = c.id
        {where_sql}
        GROUP BY p.id, p.name, c.name
        ORDER BY total_revenue DESC
        LIMIT 5
        """,
        params,
    )
    rows = cur.fetchall()
    cur.close()
    conn.close()

    return jsonify([
        {
            "rank": i + 1,
            "product": r["product"],
            "category": r["category"],
            "units_sold": r["units_sold"],
            "total_revenue": float(r["total_revenue"]),
        }
        for i, r in enumerate(rows)
    ])


@app.route("/api/sales/filter")
def sales_filter():
    """A general filtered summary endpoint — same shape as /api/kpis but
    exists as its own route per the task spec, so the filter bar has a
    single endpoint it can hit to validate a filter combination if needed."""
    where_sql, params = build_filters(request.args)

    conn = get_connection()
    cur = conn.cursor(dictionary=True)
    cur.execute(
        f"""
        SELECT
            COALESCE(SUM(s.total_amount), 0) AS total_revenue,
            COUNT(*) AS total_orders,
            COALESCE(AVG(s.total_amount), 0) AS avg_order_value
        FROM sales s
        JOIN products p ON s.product_id = p.id
        JOIN categories c ON p.category_id = c.id
        {where_sql}
        """,
        params,
    )
    summary = cur.fetchone()
    cur.close()
    conn.close()

    return jsonify({
        "total_revenue": float(summary["total_revenue"]),
        "total_orders": summary["total_orders"],
        "avg_order_value": round(float(summary["avg_order_value"]), 2),
    })


@app.route("/api/sales/export")
def export_csv():
    """Streams the filtered sales rows (with product/category joined in)
    as a downloadable CSV file."""
    where_sql, params = build_filters(request.args)

    conn = get_connection()
    cur = conn.cursor(dictionary=True)
    cur.execute(
        f"""
        SELECT s.id, s.sold_on, p.name AS product, c.name AS category,
               s.region, s.quantity, s.total_amount
        FROM sales s
        JOIN products p ON s.product_id = p.id
        JOIN categories c ON p.category_id = c.id
        {where_sql}
        ORDER BY s.sold_on
        """,
        params,
    )
    rows = cur.fetchall()
    cur.close()
    conn.close()

    buffer = io.StringIO()
    writer = csv.writer(buffer)
    writer.writerow(["Sale ID", "Date", "Product", "Category", "Region", "Quantity", "Total Amount"])
    for r in rows:
        writer.writerow([
            r["id"], r["sold_on"], r["product"], r["category"],
            r["region"], r["quantity"], r["total_amount"],
        ])

    return Response(
        buffer.getvalue(),
        mimetype="text/csv",
        headers={"Content-Disposition": "attachment; filename=filtered_sales.csv"},
    )


if __name__ == "__main__":
    app.run(debug=True, port=5000)

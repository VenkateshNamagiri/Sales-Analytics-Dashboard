"""
seed.py
-------
Populates the sales_analytics database with sample categories, products,
and 12 months of randomized sales records across 4 regions.

Run:
    python seed.py

Make sure you have already run the CREATE DATABASE / CREATE TABLE
statements from the task spec (or see schema.sql in this folder) before
running this script.
"""

import random
from datetime import date, timedelta

import mysql.connector
from db import DB_CONFIG

random.seed(42)  # reproducible sample data

CATEGORIES = ["Electronics", "Clothing", "Food", "Books", "Sports"]

# (name, category, price)
PRODUCTS = [
    ("Wireless Earbuds", "Electronics", 59.99),
    ("4K Monitor", "Electronics", 299.99),
    ("Bluetooth Speaker", "Electronics", 45.50),
    ("Smartwatch", "Electronics", 199.00),
    ("Men's Denim Jacket", "Clothing", 79.99),
    ("Women's Running Shoes", "Clothing", 89.99),
    ("Wool Sweater", "Clothing", 54.00),
    ("Organic Coffee Beans (1kg)", "Food", 18.50),
    ("Dark Chocolate Bar Pack", "Food", 12.00),
    ("Extra Virgin Olive Oil", "Food", 22.75),
    ("Mystery Novel Box Set", "Books", 34.99),
    ("Self-Help Bestseller", "Books", 16.99),
    ("Cookbook: World Cuisine", "Books", 28.00),
    ("Yoga Mat", "Sports", 25.99),
    ("Adjustable Dumbbell Set", "Sports", 149.99),
]

REGIONS = ["North", "South", "East", "West"]

NUM_SALES = 260  # comfortably above the 100+ requirement, spread over 12 months


def daterange_last_12_months():
    today = date.today()
    start = today.replace(day=1)
    # roll back 11 more months
    for _ in range(11):
        start = (start - timedelta(days=1)).replace(day=1)
    return start, today


def main():
    conn = mysql.connector.connect(**DB_CONFIG)
    cur = conn.cursor()

    print("Clearing existing data...")
    cur.execute("SET FOREIGN_KEY_CHECKS = 0")
    cur.execute("TRUNCATE TABLE sales")
    cur.execute("TRUNCATE TABLE products")
    cur.execute("TRUNCATE TABLE categories")
    cur.execute("SET FOREIGN_KEY_CHECKS = 1")

    print("Inserting categories...")
    category_ids = {}
    for name in CATEGORIES:
        cur.execute("INSERT INTO categories (name) VALUES (%s)", (name,))
        category_ids[name] = cur.lastrowid

    print("Inserting products...")
    product_rows = []  # (id, price)
    for name, category, price in PRODUCTS:
        cur.execute(
            "INSERT INTO products (name, category_id, price) VALUES (%s, %s, %s)",
            (name, category_ids[category], price),
        )
        product_rows.append((cur.lastrowid, price))

    print(f"Inserting {NUM_SALES} sales records across the last 12 months...")
    start, end = daterange_last_12_months()
    span_days = (end - start).days

    sales_values = []
    for _ in range(NUM_SALES):
        product_id, price = random.choice(product_rows)
        quantity = random.randint(1, 8)
        total_amount = round(price * quantity, 2)
        sold_on = start + timedelta(days=random.randint(0, span_days))
        region = random.choice(REGIONS)
        sales_values.append((product_id, quantity, total_amount, sold_on, region))

    cur.executemany(
        """INSERT INTO sales (product_id, quantity, total_amount, sold_on, region)
           VALUES (%s, %s, %s, %s, %s)""",
        sales_values,
    )

    conn.commit()
    print(f"Done. Inserted {len(CATEGORIES)} categories, "
          f"{len(PRODUCTS)} products, {len(sales_values)} sales.")

    cur.close()
    conn.close()


if __name__ == "__main__":
    main()

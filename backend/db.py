"""
Database connection helper.

Edit the DB_CONFIG values below to match your local MySQL setup,
or set them via environment variables of the same name.
"""

import os
import mysql.connector
from mysql.connector import pooling

DB_CONFIG = {
    "host": os.environ.get("DB_HOST", "localhost"),
    "user": os.environ.get("DB_USER", "root"),
    "password": os.environ.get("DB_PASSWORD", "happy@1991"),
    "database": os.environ.get("DB_NAME", "sales_analytics"),
}

# A small connection pool so we don't open a fresh TCP connection on every request.
_pool = pooling.MySQLConnectionPool(
    pool_name="sales_analytics_pool",
    pool_size=5,
    **DB_CONFIG
)


def get_connection():
    """Grab a connection from the pool. Caller is responsible for closing it
    (closing a pooled connection returns it to the pool, it doesn't actually
    disconnect)."""
    return _pool.get_connection()

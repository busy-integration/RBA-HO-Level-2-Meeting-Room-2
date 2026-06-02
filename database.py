import sqlite3

DATABASE = "portfolio.db"


def get_connection():
    conn = sqlite3.connect(DATABASE, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    with get_connection() as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS holdings (
                id            INTEGER PRIMARY KEY AUTOINCREMENT,
                ticker        TEXT    NOT NULL UNIQUE,
                shares        REAL    NOT NULL,
                avg_buy_price REAL    NOT NULL DEFAULT 0,
                created_at    DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        """)
        conn.commit()


def get_all_holdings():
    with get_connection() as conn:
        rows = conn.execute(
            "SELECT id, ticker, shares, avg_buy_price FROM holdings ORDER BY created_at"
        ).fetchall()
    return [dict(row) for row in rows]


def add_holding(ticker: str, shares: float, avg_buy_price: float) -> dict | None:
    with get_connection() as conn:
        existing = conn.execute(
            "SELECT id FROM holdings WHERE ticker = ?", (ticker,)
        ).fetchone()
        if existing:
            return None  # caller handles 409
        conn.execute(
            "INSERT INTO holdings (ticker, shares, avg_buy_price) VALUES (?, ?, ?)",
            (ticker, shares, avg_buy_price),
        )
        conn.commit()
        row = conn.execute(
            "SELECT id, ticker, shares, avg_buy_price FROM holdings WHERE ticker = ?",
            (ticker,),
        ).fetchone()
    return dict(row)


def remove_holding(ticker: str) -> bool:
    with get_connection() as conn:
        cursor = conn.execute("DELETE FROM holdings WHERE ticker = ?", (ticker,))
        conn.commit()
    return cursor.rowcount > 0

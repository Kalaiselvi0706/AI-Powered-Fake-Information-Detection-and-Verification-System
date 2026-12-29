import sqlite3
from pathlib import Path

DATABASE_PATH = Path(__file__).resolve().with_name("truthlens.db")

def get_db_connection():
    conn = sqlite3.connect(DATABASE_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def create_table():
    conn = get_db_connection()

    conn.execute("""
        CREATE TABLE IF NOT EXISTS verification_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            input_text TEXT NOT NULL,
            result TEXT,
            explanation TEXT,
            confidence REAL DEFAULT 0,
            status_subtitle TEXT DEFAULT '',
            short_summary TEXT DEFAULT '',
            supporting_evidence TEXT DEFAULT '[]',
            contradicting_evidence TEXT DEFAULT '[]',
            sources_checked INTEGER DEFAULT 0,
            language TEXT DEFAULT 'English',
            image_name TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    existing_columns = {
        row["name"]
        for row in conn.execute(
            "PRAGMA table_info(verification_history)"
        ).fetchall()
    }

    new_columns = {
        "confidence": "REAL DEFAULT 0",
        "status_subtitle": "TEXT DEFAULT ''",
        "short_summary": "TEXT DEFAULT ''",
        "supporting_evidence": "TEXT DEFAULT '[]'",
        "contradicting_evidence": "TEXT DEFAULT '[]'",
        "sources_checked": "INTEGER DEFAULT 0",
        "language": "TEXT DEFAULT 'English'",
        "image_name": "TEXT",
        "demo_mode": "INTEGER DEFAULT 0"
    }

    for column, definition in new_columns.items():
        if column not in existing_columns:
            conn.execute(
                f"ALTER TABLE verification_history ADD COLUMN {column} {definition}"
            )

    conn.commit()
    conn.close()

create_table()
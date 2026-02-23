
import sqlite3
import os

DB_PATH = "ecommerce.db"

def add_subcategory_column():
    if not os.path.exists(DB_PATH):
        print("Database not found!")
        return

    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    try:
        # Check if subcategory column already exists
        cursor.execute("PRAGMA table_info(products)")
        columns = [info[1] for info in cursor.fetchall()]

        if "subcategory" not in columns:
            print("Adding 'subcategory' column to 'products' table...")
            # Add the subcategory column
            cursor.execute("ALTER TABLE products ADD COLUMN subcategory VARCHAR")
            conn.commit()
            print("Migration successful: Added 'subcategory' column.")
        else:
            print("Column 'subcategory' already exists.")

    except Exception as e:
        print(f"Migration failed: {e}")
    finally:
        conn.close()

if __name__ == "__main__":
    add_subcategory_column()

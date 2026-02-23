import sqlite3
import os

DB_PATH = "ecommerce.db"

def migrate():
    if not os.path.exists(DB_PATH):
        print("Database not found!")
        return

    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    try:
        cursor.execute("PRAGMA table_info(addresses)")
        columns = [info[1] for info in cursor.fetchall()]

        if "type" not in columns:
            print("Adding type column to addresses...")
            cursor.execute("ALTER TABLE addresses ADD COLUMN type TEXT DEFAULT 'Home'")
            conn.commit()
            print("Migration successful: Added 'type' column to 'addresses' table.")
        else:
            print("Column 'type' in 'addresses' already exists.")

        # ---------------------------------------------------------
        # PRODUCT: ADD count_in_stock
        # ---------------------------------------------------------
        cursor.execute("PRAGMA table_info(products)")
        product_columns = [info[1] for info in cursor.fetchall()]

        if "count_in_stock" not in product_columns:
            print("Adding count_in_stock column to products...")
            cursor.execute("ALTER TABLE products ADD COLUMN count_in_stock TEXT DEFAULT '{}'")
            conn.commit()
            print("Migration successful: Added 'count_in_stock' column to 'products' table.")
        else:
            print("Column 'count_in_stock' in 'products' already exists.")

        # ---------------------------------------------------------
        # ORDER: ADD user_specific_id
        # ---------------------------------------------------------
        cursor.execute("PRAGMA table_info(orders)")
        order_columns = [info[1] for info in cursor.fetchall()]

        if "user_specific_id" not in order_columns:
            print("Adding user_specific_id column to orders...")
            cursor.execute("ALTER TABLE orders ADD COLUMN user_specific_id INTEGER DEFAULT 1")
            
            # Backfill existing data: calculate user_specific_id
            cursor.execute("SELECT id, user_id, created_at FROM orders ORDER BY user_id, created_at")
            orders = cursor.fetchall()
            
            current_user_id = None
            counter = 0
            
            for order in orders:
                oid, uid, _ = order
                if uid != current_user_id:
                    current_user_id = uid
                    counter = 1
                else:
                    counter += 1
                
                cursor.execute("UPDATE orders SET user_specific_id = ? WHERE id = ?", (counter, oid))
            
            conn.commit()
            print("Migration successful: Added & Backfilled 'user_specific_id' column to 'orders' table.")
        else:
            print("Column 'user_specific_id' in 'orders' already exists.")

    except Exception as e:
        print(f"Migration failed: {e}")
    finally:
        conn.close()

if __name__ == "__main__":
    migrate()

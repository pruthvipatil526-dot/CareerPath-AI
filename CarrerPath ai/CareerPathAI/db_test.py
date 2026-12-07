
from db import get_db

try:
    connection = get_db()

    print("MySQL Connected Successfully!")

    cursor = connection.cursor()
    cursor.execute("SHOW TABLES")

    print("Database Tables:")

    for table in cursor.fetchall():
        print(table)

    cursor.close()
    connection.close()

except Exception as e:
    print("Database Connection Failed:", e)

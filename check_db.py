import sqlite3

conn = sqlite3.connect('database/loghawk.db')
cursor = conn.cursor()

cursor.execute("SELECT COUNT(*) FROM notification_history;")
print("Notifications:", cursor.fetchone()[0])
conn.close()

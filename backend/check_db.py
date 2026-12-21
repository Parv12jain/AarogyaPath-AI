from contextlib import closing
from database import get_connection
with closing(get_connection()) as conn, conn.cursor() as cur:
    cur.execute('SELECT hospital_name, city, treatment, room_category, medical_total, source_type FROM care_options WHERE city=%s AND treatment=%s AND room_category=%s ORDER BY medical_total LIMIT 5',('Sagar','Gallbladder surgery','general'))
    for row in cur.fetchall(): print(dict(row))

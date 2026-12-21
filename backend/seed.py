import csv,json
from pathlib import Path
from contextlib import closing
from psycopg2 import sql
from psycopg2.extras import execute_values
from database import get_connection
BASE=Path(__file__).parent
keys={'hospitals':['hospital_id'],'treatments':['treatment_id'],'diagnostics':['diagnostic_id'],'hospital_pricing':['hospital_id','treatment_id','room_category'],'schemes':['scheme_id']}
with closing(get_connection()) as conn, conn, conn.cursor() as cur:
    cur.execute((BASE/'schema.sql').read_text())
    for table,pk in keys.items():
        if table=='schemes': rows=json.loads((BASE/'data/schemes.json').read_text())
        else:
            with (BASE/'data'/f'{table}.csv').open(newline='',encoding='utf-8') as f: rows=list(csv.DictReader(f))
        cols=list(rows[0]); updates=[c for c in cols if c not in pk]
        query=sql.SQL('INSERT INTO {} ({}) VALUES %s ON CONFLICT ({}) DO UPDATE SET {}').format(sql.Identifier(table),sql.SQL(',').join(map(sql.Identifier,cols)),sql.SQL(',').join(map(sql.Identifier,pk)),sql.SQL(',').join(sql.SQL('{}=EXCLUDED.{}').format(sql.Identifier(c),sql.Identifier(c)) for c in updates))
        execute_values(cur,query.as_string(conn),[tuple(r[c] for c in cols) for r in rows]); print(f'{table}: {len(rows)} rows seeded')
print('Database seed committed.')

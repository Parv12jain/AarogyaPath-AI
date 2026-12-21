import os
from pathlib import Path
from dotenv import load_dotenv
import psycopg2
from psycopg2.extras import RealDictCursor

load_dotenv(
    Path(__file__).resolve().parents[1] / ".env"
)


def get_connection():

    url = os.environ.get("DATABASE_URL")

    if not url:
        raise RuntimeError("Set DATABASE_URL in .env")

    return psycopg2.connect(
        url,
        connect_timeout=10,
        cursor_factory=RealDictCursor
    )
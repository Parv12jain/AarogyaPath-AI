import os
from pathlib import Path
from functools import lru_cache
from dotenv import load_dotenv
from langchain_google_genai import ChatGoogleGenerativeAI

ROOT_DIR = Path(__file__).resolve().parents[2]
load_dotenv(ROOT_DIR / '.env')

@lru_cache(maxsize=1)
def get_llm():
    key = os.getenv('GOOGLE_API_KEY', '').strip()
    if not key:
        raise RuntimeError('AI service is not configured')
    return ChatGoogleGenerativeAI(
        model=os.getenv('GEMINI_MODEL', 'gemini-3.5-flash-lite'),
        google_api_key=key, max_retries=2, timeout=30)
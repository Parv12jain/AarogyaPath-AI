import os
import logging
import time
import uuid
from pathlib import Path
from dotenv import load_dotenv
from fastapi import Request
from fastapi.responses import JSONResponse
from slowapi import Limiter
from slowapi.util import get_remote_address

ROOT_DIR = Path(__file__).resolve().parents[1]
load_dotenv(ROOT_DIR / '.env')
APP_ENV = os.getenv('APP_ENV', 'development')
ALLOWED_ORIGINS = [origin.strip() for origin in os.getenv('ALLOWED_ORIGINS', 'http://localhost:5173,http://127.0.0.1:5173').split(',') if origin.strip()]
logger = logging.getLogger('aarogyapath.security')
limiter = Limiter(key_func=get_remote_address, default_limits=['60/minute'], storage_uri='memory://')
MAX_BODY_BYTES = 512 * 1024

async def security_middleware(request: Request, call_next):
    request_id = str(uuid.uuid4())
    start_time = time.perf_counter()
    try:
        response = None
        if request.method in ('POST', 'PUT', 'PATCH'):
            length = request.headers.get('content-length')
            if length is not None and (not length.isdecimal() or len(length) > 20):
                response = JSONResponse(status_code=400, content={'detail': 'Invalid content length.'})
            elif length is not None and int(length) > MAX_BODY_BYTES:
                response = JSONResponse(status_code=413, content={'detail': 'Request body is too large.'})
            else:
                chunks = bytearray()
                async for chunk in request.stream():
                    if len(chunks) + len(chunk) > MAX_BODY_BYTES:
                        response = JSONResponse(status_code=413, content={'detail': 'Request body is too large.'})
                        break
                    chunks.extend(chunk)
                if response is None:
                    # Restore cached body for Starlette middleware replay.
                    request._body = bytes(chunks)
        if response is None:
            response = await call_next(request)
    except Exception:
        logger.error('Unhandled request failure | request_id=%s', request_id)
        response = JSONResponse(status_code=500, content={'detail': 'An unexpected server error occurred. Please try again.', 'request_id': request_id})
    duration = round((time.perf_counter() - start_time) * 1000, 2)
    response.headers['X-Content-Type-Options'] = 'nosniff'
    response.headers['X-Frame-Options'] = 'DENY'
    response.headers['Referrer-Policy'] = 'no-referrer'
    response.headers['Permissions-Policy'] = 'camera=(), microphone=(), geolocation=()'
    response.headers['X-Request-ID'] = request_id
    response.headers['X-Process-Time-MS'] = str(duration)
    response.headers['Cache-Control'] = 'no-store'
    logger.info('Request ID=%s | Method=%s | Status=%s | Duration=%sms', request_id, request.method, response.status_code, duration)
    return response

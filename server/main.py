import asyncio
import base64
import binascii
import os
import secrets
import time
from contextlib import asynccontextmanager
from typing import Literal
from fastapi import FastAPI, Header, HTTPException, Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field
from starlette.concurrency import run_in_threadpool


def create_app(analyzer=None, token=None):
    pairing_code = token or os.environ.get('GAME_TOKEN') or secrets.token_urlsafe(18)

    @asynccontextmanager
    async def lifespan(app):
        instance = analyzer
        if instance is None:
            from .detector import FaceAnalyzer
            instance = FaceAnalyzer()
        app.state.analyzer = instance
        print('\nEmoji Road service ready. Pairing code (enter in phone app):\n' + pairing_code + '\n', flush=True)
        yield
        if analyzer is None:
            instance.close()

    app = FastAPI(title='Emoji Road', lifespan=lifespan, docs_url=None, redoc_url=None, openapi_url=None)
    gate = asyncio.Semaphore(1)
    recent = []

    @app.middleware('http')
    async def guard(request: Request, call_next):
        # Reject oversized streams BEFORE JSON parsing; never log request bodies.
        if request.method == 'POST':
            expected = 'Bearer ' + pairing_code
            supplied = request.headers.get('authorization', '')
            if not secrets.compare_digest(supplied, expected):
                return JSONResponse({'detail': 'Pairing code is incorrect.'}, status_code=401)
            length = request.headers.get('content-length')
            if not length or not length.isdigit() or int(length) > 600_000:
                return JSONResponse({'detail': 'Image request is too large or has no length.'}, status_code=413)
            body = bytearray()
            async for chunk in request.stream():
                body.extend(chunk)
                if len(body) > 600_000:
                    return JSONResponse({'detail': 'Image request is too large.'}, status_code=413)
            request._body = bytes(body)
            now = time.monotonic()
            recent[:] = [t for t in recent if now - t < 1]
            if len(recent) >= 6:
                return JSONResponse({'detail': 'Slow down and retry.'}, status_code=429)
            recent.append(now)
        response = await call_next(request)
        response.headers['Cache-Control'] = 'no-store'
        return response

    def authorize(value):
        if not secrets.compare_digest(value or '', 'Bearer ' + pairing_code):
            raise HTTPException(401, 'Pairing code is incorrect.')

    @app.get('/health')
    async def health():
        return {'ok': True, 'service': 'emoji-road', 'version': 1}

    @app.get('/ready')
    async def ready(authorization: str = Header(default='')):
        authorize(authorization)
        return {'ok': True, 'service': 'emoji-road', 'version': 1}

    class Frame(BaseModel):
        image: str = Field(min_length=4, max_length=550_000)
        target: Literal['smile', 'surprise', 'kiss', 'wink', 'sleepy']
        roundId: int = Field(ge=0, le=10000)

    @app.post('/score')
    async def score(frame: Frame, authorization: str = Header(default='')):
        authorize(authorization)
        try:
            raw = base64.b64decode(frame.image, validate=True)
        except (ValueError, binascii.Error):
            raise HTTPException(422, 'Invalid image encoding.')
        if len(raw) > 400_000:
            raise HTTPException(413, 'Image is too large.')
        try:
            await asyncio.wait_for(gate.acquire(), timeout=.05)
        except asyncio.TimeoutError:
            raise HTTPException(429, 'Analyzer is busy; retry shortly.')
        try:
            result = await run_in_threadpool(app.state.analyzer.analyze, raw, frame.target)
            return {**result, 'roundId': frame.roundId, 'target': frame.target}
        except ValueError:
            raise HTTPException(422, 'Unable to read the camera frame.')
        except Exception:
            raise HTTPException(503, 'Face analysis unavailable. Pause and reconnect.')
        finally:
            gate.release()
    return app

app = create_app()

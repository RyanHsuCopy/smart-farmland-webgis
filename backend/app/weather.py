import asyncio
import os
import time
from typing import Any

import httpx
from fastapi import APIRouter, HTTPException

router = APIRouter(tags=["weather"])

CACHE_TTL = int(os.getenv("WEATHER_CACHE_TTL", "600"))
_cache: dict[str, Any] = {"ts": 0.0, "data": None}


def _api_host() -> str:
    host = os.getenv("QWEATHER_HOST", "").strip().rstrip("/")
    if not host:
        raise HTTPException(status_code=503, detail="QWEATHER_HOST 未配置")
    return host if host.startswith("http") else f"https://{host}"


def _api_key() -> str:
    key = os.getenv("QWEATHER_KEY", "").strip()
    if not key:
        raise HTTPException(status_code=503, detail="QWEATHER_KEY 未配置")
    return key


async def _fetch(path: str) -> dict[str, Any]:
    params = {
        "location": os.getenv("WEATHER_LOCATION", "123.17,41.27"),
        "key": _api_key(),
        "lang": "zh",
        "unit": "m",
    }
    try:
        async with httpx.AsyncClient(timeout=8) as client:
            response = await client.get(f"{_api_host()}{path}", params=params)
            response.raise_for_status()
    except httpx.HTTPError as exc:
        raise HTTPException(status_code=502, detail=f"和风天气请求失败: {exc}") from exc

    data = response.json()
    if data.get("code") != "200":
        raise HTTPException(status_code=502, detail=f"和风天气返回错误码 {data.get('code')}")
    return data


@router.get("/api/weather")
async def weather() -> dict[str, Any]:
    now_ts = time.time()
    if _cache["data"] and now_ts - _cache["ts"] < CACHE_TTL:
        return _cache["data"]

    now_data, daily_data = await asyncio.gather(
        _fetch("/v7/weather/now"), _fetch("/v7/weather/7d")
    )

    now = now_data.get("now") or {}
    daily = (daily_data.get("daily") or [])[:7]

    payload = {
        "now": {
            "temp": now.get("temp"),
            "text": now.get("text"),
            "icon": now.get("icon"),
            "wind_dir": now.get("windDir"),
            "wind_scale": now.get("windScale"),
            "humidity": now.get("humidity"),
            "obs_time": now.get("obsTime"),
        },
        "daily": [
            {
                "date": item.get("fxDate"),
                "text": item.get("textDay"),
                "temp_max": item.get("tempMax"),
                "temp_min": item.get("tempMin"),
                "icon": item.get("iconDay"),
            }
            for item in daily
        ],
        "updated": time.strftime("%Y-%m-%dT%H:%M:%S"),
        "source": "qweather",
    }
    _cache.update(ts=now_ts, data=payload)
    return payload

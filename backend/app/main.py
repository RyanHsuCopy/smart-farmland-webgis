import json
from datetime import datetime, timezone
from typing import Any

from fastapi import Depends, FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import func, select, text
from sqlalchemy.orm import Session

from .config import settings
from .db import get_db
from .models import Plot, SensorReading, Task
from .schemas import ReadingIn, TaskIn, TaskOut
from .visits import router as visits_router
from .weather import router as weather_router

app = FastAPI(
    title="智慧农田监测监管 API",
    version="0.1.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    openapi_url="/api/openapi.json",
    swagger_ui_oauth2_redirect_url="/api/docs/oauth2-redirect",
)

app.include_router(weather_router)
app.include_router(visits_router)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_methods=["*"],
    allow_headers=["*"],
)

PLOT_SQL = """
SELECT p.code, p.name, p.crop, p.area_ha,
       ST_AsGeoJSON(p.geom) AS geojson,
       r.observed_at, r.soil_moisture, r.temperature, r.humidity,
       r.ec, r.ndvi, r.ndre
FROM plots p
LEFT JOIN LATERAL (
    SELECT s.*
    FROM sensor_readings s
    WHERE s.plot_code = p.code
    ORDER BY s.observed_at DESC
    LIMIT 1
) r ON TRUE
{where}
ORDER BY p.code
"""


def _num(value: Any) -> float | None:
    return None if value is None else float(value)


def _plot_row(row: Any) -> dict:
    latest = None
    if row.observed_at is not None:
        latest = {
            "observed_at": row.observed_at.isoformat(),
            "soil_moisture": _num(row.soil_moisture),
            "temperature": _num(row.temperature),
            "humidity": _num(row.humidity),
            "ec": _num(row.ec),
            "ndvi": _num(row.ndvi),
            "ndre": _num(row.ndre),
        }
    return {
        "code": row.code,
        "name": row.name,
        "crop": row.crop,
        "area_ha": _num(row.area_ha),
        "geometry": json.loads(row.geojson),
        "latest": latest,
    }


def _require_plot(db: Session, code: str) -> Plot:
    plot = db.get(Plot, code)
    if plot is None:
        raise HTTPException(status_code=404, detail=f"地块 {code} 不存在")
    return plot


@app.get("/api/health")
def health(db: Session = Depends(get_db)) -> dict:
    try:
        db.execute(text("SELECT 1"))
    except Exception as exc:  # pragma: no cover - 依赖数据库可用性
        raise HTTPException(status_code=503, detail=f"数据库不可用: {exc}") from exc
    return {"status": "ok", "database": "up"}


@app.get("/api/plots")
def list_plots(db: Session = Depends(get_db)) -> list[dict]:
    rows = db.execute(text(PLOT_SQL.replace("{where}", ""))).all()
    return [_plot_row(row) for row in rows]


@app.get("/api/plots/{code}")
def get_plot(code: str, db: Session = Depends(get_db)) -> dict:
    rows = db.execute(
        text(PLOT_SQL.replace("{where}", "WHERE p.code = :code")), {"code": code}
    ).all()
    if not rows:
        raise HTTPException(status_code=404, detail=f"地块 {code} 不存在")
    return _plot_row(rows[0])


@app.get("/api/plots/{code}/readings")
def list_readings(
    code: str,
    limit: int = Query(default=50, ge=1, le=500),
    db: Session = Depends(get_db),
) -> list[dict]:
    _require_plot(db, code)
    stmt = (
        select(SensorReading)
        .where(SensorReading.plot_code == code)
        .order_by(SensorReading.observed_at.desc())
        .limit(limit)
    )
    readings = db.scalars(stmt).all()
    return [
        {
            "id": r.id,
            "plot_code": r.plot_code,
            "observed_at": r.observed_at.isoformat(),
            "soil_moisture": _num(r.soil_moisture),
            "temperature": _num(r.temperature),
            "humidity": _num(r.humidity),
            "ec": _num(r.ec),
            "ndvi": _num(r.ndvi),
            "ndre": _num(r.ndre),
        }
        for r in readings
    ]


@app.post("/api/plots/{code}/readings", status_code=201)
def create_reading(
    code: str, payload: ReadingIn, db: Session = Depends(get_db)
) -> dict:
    _require_plot(db, code)
    reading = SensorReading(
        plot_code=code,
        observed_at=payload.observed_at or datetime.now(timezone.utc),
        soil_moisture=payload.soil_moisture,
        temperature=payload.temperature,
        humidity=payload.humidity,
        ec=payload.ec,
        ndvi=payload.ndvi,
        ndre=payload.ndre,
    )
    db.add(reading)
    db.commit()
    db.refresh(reading)
    return {
        "id": reading.id,
        "plot_code": reading.plot_code,
        "observed_at": reading.observed_at.isoformat(),
    }


@app.get("/api/tasks", response_model=list[TaskOut])
def list_tasks(
    limit: int = Query(default=50, ge=1, le=200),
    db: Session = Depends(get_db),
) -> list[Task]:
    stmt = select(Task).order_by(Task.created_at.desc()).limit(limit)
    return list(db.scalars(stmt).all())


@app.post("/api/tasks", response_model=TaskOut, status_code=201)
def create_task(payload: TaskIn, db: Session = Depends(get_db)) -> Task:
    if payload.plot_code:
        _require_plot(db, payload.plot_code)
    task = Task(plot_code=payload.plot_code, kind=payload.kind, payload=payload.payload)
    db.add(task)
    db.commit()
    db.refresh(task)
    return task


@app.patch("/api/tasks/{task_id}", response_model=TaskOut)
def update_task_status(
    task_id: int,
    status: str = Query(min_length=1, max_length=16),
    db: Session = Depends(get_db),
) -> Task:
    task = db.get(Task, task_id)
    if task is None:
        raise HTTPException(status_code=404, detail="任务不存在")
    task.status = status
    db.commit()
    db.refresh(task)
    return task


@app.get("/api/overview")
def overview(db: Session = Depends(get_db)) -> dict:
    return {
        "plots": db.scalar(select(func.count()).select_from(Plot)),
        "readings": db.scalar(select(func.count()).select_from(SensorReading)),
        "tasks_pending": db.scalar(
            select(func.count()).select_from(Task).where(Task.status == "pending")
        ),
    }


from pathlib import Path

from fastapi.staticfiles import StaticFiles

_dist = Path(__file__).resolve().parents[2] / "dist"
if _dist.is_dir():
    app.mount("/", StaticFiles(directory=str(_dist), html=True), name="static")

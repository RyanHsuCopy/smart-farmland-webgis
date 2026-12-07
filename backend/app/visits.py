import json
import os
import threading
import time
from pathlib import Path

from fastapi import APIRouter, Query

router = APIRouter(tags=["visits"])

_lock = threading.Lock()
_file = Path(os.getenv("VISITS_FILE", "data/visits.json"))


def _read() -> int:
    try:
        return int(json.loads(_file.read_text(encoding="utf-8")).get("count", 0))
    except (OSError, ValueError, TypeError):
        return 0


def _write(count: int) -> None:
    _file.parent.mkdir(parents=True, exist_ok=True)
    tmp = _file.with_suffix(".tmp")
    tmp.write_text(
        json.dumps({"count": count, "updated": time.strftime("%Y-%m-%dT%H:%M:%S")}),
        encoding="utf-8",
    )
    tmp.replace(_file)


@router.get("/api/visits")
def visits(hit: bool = Query(default=True)) -> dict:
    with _lock:
        count = _read()
        if hit:
            count += 1
            _write(count)
        return {"count": count}

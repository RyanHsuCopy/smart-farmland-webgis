from datetime import datetime

from pydantic import BaseModel, Field


class ReadingIn(BaseModel):
    observed_at: datetime | None = None
    soil_moisture: float | None = Field(default=None, ge=0, le=100)
    temperature: float | None = None
    humidity: float | None = Field(default=None, ge=0, le=100)
    ec: float | None = None
    ndvi: float | None = Field(default=None, ge=-1, le=1)
    ndre: float | None = Field(default=None, ge=-1, le=1)


class ReadingOut(ReadingIn):
    id: int
    plot_code: str
    observed_at: datetime

    model_config = {"from_attributes": True}


class TaskIn(BaseModel):
    plot_code: str | None = None
    kind: str = Field(min_length=1, max_length=32)
    payload: dict = Field(default_factory=dict)


class TaskOut(BaseModel):
    id: int
    plot_code: str | None
    kind: str
    status: str
    payload: dict
    created_at: datetime

    model_config = {"from_attributes": True}

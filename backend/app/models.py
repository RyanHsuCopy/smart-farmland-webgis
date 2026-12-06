from datetime import datetime
from decimal import Decimal

from geoalchemy2 import Geometry
from sqlalchemy import BigInteger, DateTime, ForeignKey, Numeric, String, func
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


class Base(DeclarativeBase):
    pass


class Plot(Base):
    __tablename__ = "plots"

    code: Mapped[str] = mapped_column(String(16), primary_key=True)
    name: Mapped[str] = mapped_column(String(64))
    crop: Mapped[str] = mapped_column(String(64))
    area_ha: Mapped[Decimal] = mapped_column(Numeric(8, 2))
    geom: Mapped[str] = mapped_column(Geometry("POLYGON", srid=4326))
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )


class SensorReading(Base):
    __tablename__ = "sensor_readings"

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True)
    plot_code: Mapped[str] = mapped_column(
        ForeignKey("plots.code", ondelete="CASCADE"), index=True
    )
    observed_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    soil_moisture: Mapped[Decimal | None] = mapped_column(Numeric(5, 1))
    temperature: Mapped[Decimal | None] = mapped_column(Numeric(5, 1))
    humidity: Mapped[Decimal | None] = mapped_column(Numeric(5, 1))
    ec: Mapped[Decimal | None] = mapped_column(Numeric(5, 2))
    ndvi: Mapped[Decimal | None] = mapped_column(Numeric(4, 2))
    ndre: Mapped[Decimal | None] = mapped_column(Numeric(4, 2))


class Task(Base):
    __tablename__ = "tasks"

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True)
    plot_code: Mapped[str | None] = mapped_column(
        ForeignKey("plots.code", ondelete="SET NULL"), index=True
    )
    kind: Mapped[str] = mapped_column(String(32))
    status: Mapped[str] = mapped_column(String(16), default="pending")
    payload: Mapped[dict] = mapped_column(JSONB, default=dict)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, field_validator

from cinemind_backend.common.types import CommonStatus


def _normalize_name(value: str | None) -> str | None:
    if value is None:
        return None
    name = value.strip()
    if not name:
        raise ValueError("Genre name is required.")
    return name


class GenreCreate(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    tmdb_id: int | None = Field(default=None, gt=0)

    @field_validator("name")
    @classmethod
    def validate_name(cls, value: str) -> str:
        normalized = _normalize_name(value)
        assert normalized is not None
        return normalized


class GenreUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=100)
    tmdb_id: int | None = Field(default=None, gt=0)
    status: CommonStatus | None = None

    @field_validator("name")
    @classmethod
    def validate_name(cls, value: str | None) -> str | None:
        return _normalize_name(value)


class GenreRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    uid: UUID
    tmdb_id: int | None
    name: str
    created_at: datetime
    updated_at: datetime
    status: CommonStatus

from typing import TypedDict
from uuid import UUID

from sqlalchemy.orm import Session

from cinemind_backend.models import Genre


class UpdateGenreInfoParams(TypedDict, total=False):
    genre: Genre
    update_third_party_services: bool
    session: Session


class GetGenreByUIDParams(TypedDict, total=False):
    uid: UUID | str
    validation: bool
    session: Session


class GetGenreByTmdbIdParams(TypedDict, total=False):
    tmdb_id: int | None
    validation: bool
    session: Session


class GetGenreByNameParams(TypedDict, total=False):
    name: str
    validation: bool
    session: Session


class GetGenreByIdParams(TypedDict, total=False):
    genre_id: int
    validation: bool
    session: Session

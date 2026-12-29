from typing import Annotated

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from cinemind_backend.db import get_session
from cinemind_backend.genres.schemas import GenreCreate, GenreRead, GenreUpdate
from cinemind_backend.genres.service import GenresService
from cinemind_backend.models import Genre

router = APIRouter(prefix="/genres", tags=["genres"])

SessionDep = Annotated[Session, Depends(get_session)]


def get_genres_service(session: SessionDep) -> GenresService:
    return GenresService(session)


GenresServiceDep = Annotated[GenresService, Depends(get_genres_service)]


@router.post("", response_model=GenreRead, status_code=201)
def create(payload: GenreCreate, service: GenresServiceDep) -> Genre:
    return service.create(payload)


@router.get("", response_model=list[GenreRead])
def find_all(service: GenresServiceDep) -> list[Genre]:
    return service.find_all()


@router.get("/{genre_id}", response_model=GenreRead)
def find_one(genre_id: int, service: GenresServiceDep) -> Genre:
    return service.find_one(genre_id)


@router.patch("/{genre_id}", response_model=GenreRead)
def update(genre_id: int, payload: GenreUpdate, service: GenresServiceDep) -> Genre:
    return service.update(genre_id, payload)


@router.delete("/{genre_id}", response_model=GenreRead)
def remove(genre_id: int, service: GenresServiceDep) -> Genre:
    return service.remove(genre_id)

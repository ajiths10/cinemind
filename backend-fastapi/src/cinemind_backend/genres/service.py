from datetime import UTC, datetime
from uuid import UUID

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from cinemind_backend.common.response import _expect_conflict_check, _validate_param
from cinemind_backend.common.types import (
    INACTIVE_STATUSES,
    STATUS_ACTIVE,
    STATUS_DELETED,
)
from cinemind_backend.genres.schemas import GenreCreate, GenreUpdate
from cinemind_backend.models import Genre


class GenresService:
    def __init__(self, session: Session) -> None:
        self.session = session

    def create(self, payload: GenreCreate) -> Genre:
        existing_by_name = self._get_genre_by_name(
            {"name": payload.name, "validation": False}
        )
        _expect_conflict_check(
            existing_by_name is not None,
            "Genre name already exists.",
        )
        if payload.tmdb_id is not None:
            existing_by_tmdb_id = self._get_genre_by_tmdb_id(
                {"tmdb_id": payload.tmdb_id, "validation": False}
            )
            _expect_conflict_check(
                existing_by_tmdb_id is not None,
                "Genre TMDB id already exists.",
            )

        genre = Genre(
            name=payload.name,
            tmdb_id=payload.tmdb_id,
            status=STATUS_ACTIVE,
        )
        return self._update_genre_info(
            {"genre": genre, "update_third_party_services": False}
        )

    def find_all(self) -> list[Genre]:
        return list(
            self.session.scalars(
                select(Genre)
                .where(Genre.status == STATUS_ACTIVE)
                .order_by(Genre.name.asc())
            ).all()
        )

    def find_one(self, genre_id: int) -> Genre:
        genre = self._get_genre_by_id({"genre_id": genre_id})
        assert genre is not None
        return genre

    def update(self, genre_id: int, payload: GenreUpdate) -> Genre:
        genre = self._get_genre_by_id({"genre_id": genre_id})
        assert genre is not None
        updates = payload.model_dump(exclude_unset=True)

        if "name" in updates and updates["name"] is not None:
            name = updates["name"]
            existing_by_name = self._get_genre_by_name(
                {"name": name, "validation": False}
            )
            _expect_conflict_check(
                existing_by_name is not None and existing_by_name.id != genre.id,
                "Genre name already exists.",
            )
            genre.name = name

        if "tmdb_id" in updates:
            tmdb_id = updates["tmdb_id"]
            if tmdb_id is not None:
                existing_by_tmdb_id = self._get_genre_by_tmdb_id(
                    {"tmdb_id": tmdb_id, "validation": False}
                )
                _expect_conflict_check(
                    existing_by_tmdb_id is not None
                    and existing_by_tmdb_id.id != genre.id,
                    "Genre TMDB id already exists.",
                )
            genre.tmdb_id = tmdb_id

        if "status" in updates and updates["status"] is not None:
            genre.status = updates["status"]

        return self._update_genre_info(
            {"genre": genre, "update_third_party_services": False}
        )

    def remove(self, genre_id: int) -> Genre:
        genre = self._get_genre_by_id({"genre_id": genre_id})
        assert genre is not None
        genre.status = STATUS_DELETED
        return self._update_genre_info(
            {"genre": genre, "update_third_party_services": False}
        )

    # << ================================================= Internal functions ===================================================== >>>
    # For internal functions... prefix them with _
    # << ==================================================== Genres Table ======================================================== >>>

    def _update_genre_info(
        self,
        params: dict,
    ) -> Genre:
        """Update the provided genre and optionally sync third-party services."""
        genre: Genre = params["genre"]
        update_third_party_services = params.get("update_third_party_services", True)
        session: Session = params.get("session", self.session)

        genre.updated_at = datetime.now(UTC)
        session.add(genre)
        try:
            session.commit()
        except IntegrityError as error:
            session.rollback()
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail={"status": False, "message": "Genre already exists."},
            ) from error
        session.refresh(genre)

        # TODO: Invalidate the cached genre in Redis
        if update_third_party_services:
            # Third-party services update code here
            pass
        return genre

    def _get_genre_by_id(self, params: dict) -> Genre | None:
        """Retrieve a genre by its numeric id."""
        genre_id: int = params["genre_id"]
        validation = params.get("validation", True)
        session: Session = params.get("session", self.session)

        genre = session.scalar(select(Genre).where(Genre.id == genre_id))
        if validation:
            _validate_param(genre, "Genre not found!")
            assert genre is not None
            _expect_conflict_check(
                genre.status in INACTIVE_STATUSES,
                f"Genre is {genre.status}.",
            )
        return genre

    def _get_genre_by_uid(self, params: dict) -> Genre | None:
        """Retrieve a genre by its unique uid."""
        uid = params["uid"]
        validation = params.get("validation", True)
        session: Session = params.get("session", self.session)

        lookup_uid = UUID(str(uid))
        # TODO: Attempt to retrieve the genre from Redis cache using UID before querying the database
        genre = session.scalar(select(Genre).where(Genre.uid == lookup_uid))
        # TODO: Cache the retrieved genre in Redis
        if validation:
            _validate_param(genre, "Genre not found!")
            assert genre is not None
            _expect_conflict_check(
                genre.status in INACTIVE_STATUSES,
                f"Genre is {genre.status}.",
            )
        return genre

    def _get_genre_by_tmdb_id(self, params: dict) -> Genre | None:
        """Retrieve a genre by its TMDB identifier."""
        tmdb_id = params["tmdb_id"]
        validation = params.get("validation", True)
        session: Session = params.get("session", self.session)

        # TODO: Attempt to retrieve the genre from Redis cache using TMDB id before querying the database
        genre = session.scalar(select(Genre).where(Genre.tmdb_id == tmdb_id))
        # TODO: Cache the retrieved genre in Redis
        if validation:
            _validate_param(genre, "Genre not found!")
            assert genre is not None
            _expect_conflict_check(
                genre.status in INACTIVE_STATUSES,
                f"Genre is {genre.status}.",
            )
        return genre

    def _get_genre_by_name(self, params: dict) -> Genre | None:
        """Retrieve a genre by its unique name."""
        name: str = params["name"]
        validation = params.get("validation", True)
        session: Session = params.get("session", self.session)

        # TODO: Attempt to retrieve the genre from Redis cache using name before querying the database
        genre = session.scalar(select(Genre).where(Genre.name == name))
        # TODO: Cache the retrieved genre in Redis
        if validation:
            _validate_param(genre, "Genre not found!")
            assert genre is not None
            _expect_conflict_check(
                genre.status in INACTIVE_STATUSES,
                f"Genre is {genre.status}.",
            )
        return genre

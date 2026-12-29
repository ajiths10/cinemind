from collections.abc import Generator

from cinemind_backend.common.types import STATUS_ACTIVE
from cinemind_backend.db import SessionLocal
from cinemind_backend.genres.service import GenresService
from cinemind_backend.models import Genre
from cinemind_backend.seeders.constants import GENRES_TO_SEED


def seed_genres() -> None:
    session = SessionLocal()
    try:
        genres_service = GenresService(session)
        for item in GENRES_TO_SEED:
            name = str(item["name"])
            tmdb_id = item.get("tmdb_id")
            existing_genre = genres_service._get_genre_by_name(
                {"name": name, "validation": False}
            )
            if existing_genre is None and tmdb_id:
                existing_genre = genres_service._get_genre_by_tmdb_id(
                    {"tmdb_id": int(tmdb_id), "validation": False}
                )
            if existing_genre is None:
                genre = Genre(
                    tmdb_id=int(tmdb_id) if tmdb_id is not None else None,
                    name=name,
                    status=STATUS_ACTIVE,
                )
                saved_genre = genres_service._update_genre_info(
                    {
                        "genre": genre,
                        "update_third_party_services": False,
                    }
                )
                print(
                    f"*** #{saved_genre.id} Genre - {saved_genre.name} seeded successfully ***"
                )
            elif tmdb_id and existing_genre.tmdb_id != tmdb_id:
                existing_genre.tmdb_id = int(tmdb_id)
                saved_genre = genres_service._update_genre_info(
                    {
                        "genre": existing_genre,
                        "update_third_party_services": False,
                    }
                )
                print(
                    f"*** #{saved_genre.id} Genre - {saved_genre.name} TMDB id updated ***"
                )
    except Exception as error:
        print(error)
    finally:
        session.close()


def seed_genres_on_startup() -> Generator[None, None, None]:
    seed_genres()
    yield

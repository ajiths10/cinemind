"""create_movie_catalog_tables

Revision ID: 150eb376ae03
Revises:
Create Date: 2026-12-28 21:54:28.273836

"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op
from pgvector.sqlalchemy import Vector
from sqlalchemy.dialects import postgresql

from cinemind_backend.models import EMBEDDING_DIMENSIONS

# revision identifiers, used by Alembic.
revision: str = "150eb376ae03"
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

STATUS_VALUES = ("active", "disabled", "deleted")


def _status_enum(table_name: str) -> postgresql.ENUM:
    return postgresql.ENUM(
        *STATUS_VALUES,
        name=f"{table_name}_status_enum",
        create_type=False,
    )


def upgrade() -> None:
    """Upgrade schema."""
    op.execute("CREATE EXTENSION IF NOT EXISTS vector")

    movies_status_enum = _status_enum("movies")
    genres_status_enum = _status_enum("genres")
    movie_genres_status_enum = _status_enum("movie_genres")
    movie_embeddings_status_enum = _status_enum("movie_embeddings")

    movies_status_enum.create(op.get_bind(), checkfirst=True)
    genres_status_enum.create(op.get_bind(), checkfirst=True)
    movie_genres_status_enum.create(op.get_bind(), checkfirst=True)
    movie_embeddings_status_enum.create(op.get_bind(), checkfirst=True)

    # << =================================== Movies Module ========================================= >>
    # Movies Table
    op.create_table(
        "movies",
        sa.Column("id", sa.BigInteger(), autoincrement=True, nullable=False),
        sa.Column(
            "uid",
            postgresql.UUID(as_uuid=True),
            server_default=sa.text("gen_random_uuid()"),
            nullable=False,
        ),
        sa.Column("tmdb_id", sa.Integer(), nullable=True),
        sa.Column("title", sa.String(length=500), nullable=False),
        sa.Column("original_title", sa.String(length=500), nullable=True),
        sa.Column("overview", sa.Text(), nullable=True),
        sa.Column("tagline", sa.String(length=500), nullable=True),
        sa.Column("release_date", sa.Date(), nullable=True),
        sa.Column("runtime", sa.Integer(), nullable=True),
        sa.Column("original_language", sa.String(length=16), nullable=True),
        sa.Column("poster_path", sa.String(length=255), nullable=True),
        sa.Column("backdrop_path", sa.String(length=255), nullable=True),
        sa.Column("popularity", sa.Float(), nullable=True),
        sa.Column("vote_average", sa.Float(), nullable=True),
        sa.Column("vote_count", sa.Integer(), nullable=True),
        sa.Column(
            "adult",
            sa.Boolean(),
            server_default=sa.text("false"),
            nullable=False,
        ),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column(
            "status",
            movies_status_enum,
            server_default="active",
            nullable=False,
        ),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("uid", name="UQ_MOVIES_UID"),
        sa.UniqueConstraint("tmdb_id", name="UQ_MOVIES_TMDB_ID"),
    )
    op.create_index("IDX_MOVIES_ID", "movies", ["id"])
    op.create_index("IDX_MOVIES_UID", "movies", ["uid"])
    op.create_index("IDX_MOVIES_TMDB_ID", "movies", ["tmdb_id"])
    op.create_index("IDX_MOVIES_TITLE", "movies", ["title"])
    op.create_index("IDX_MOVIES_RELEASE_DATE", "movies", ["release_date"])
    op.create_index("IDX_MOVIES_STATUS", "movies", ["status"])
    op.create_index("IDX_MOVIES_CREATED_AT", "movies", ["created_at"])

    # Genres Table
    op.create_table(
        "genres",
        sa.Column("id", sa.BigInteger(), autoincrement=True, nullable=False),
        sa.Column(
            "uid",
            postgresql.UUID(as_uuid=True),
            server_default=sa.text("gen_random_uuid()"),
            nullable=False,
        ),
        sa.Column("tmdb_id", sa.Integer(), nullable=True),
        sa.Column("name", sa.String(length=100), nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column(
            "status",
            genres_status_enum,
            server_default="active",
            nullable=False,
        ),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("uid", name="UQ_GENRES_UID"),
        sa.UniqueConstraint("tmdb_id", name="UQ_GENRES_TMDB_ID"),
        sa.UniqueConstraint("name", name="UQ_GENRES_NAME"),
    )
    op.create_index("IDX_GENRES_ID", "genres", ["id"])
    op.create_index("IDX_GENRES_UID", "genres", ["uid"])
    op.create_index("IDX_GENRES_TMDB_ID", "genres", ["tmdb_id"])
    op.create_index("IDX_GENRES_NAME", "genres", ["name"])
    op.create_index("IDX_GENRES_STATUS", "genres", ["status"])

    # Movie Genres Table
    op.create_table(
        "movie_genres",
        sa.Column("id", sa.BigInteger(), autoincrement=True, nullable=False),
        sa.Column(
            "uid",
            postgresql.UUID(as_uuid=True),
            server_default=sa.text("gen_random_uuid()"),
            nullable=False,
        ),
        sa.Column("movie_id", sa.BigInteger(), nullable=False),
        sa.Column("genre_id", sa.BigInteger(), nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column(
            "status",
            movie_genres_status_enum,
            server_default="active",
            nullable=False,
        ),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("uid", name="UQ_MOVIE_GENRES_UID"),
        sa.UniqueConstraint(
            "movie_id",
            "genre_id",
            name="UQ_MOVIE_GENRES_MOVIE_ID_GENRE_ID",
        ),
        sa.ForeignKeyConstraint(
            ["movie_id"],
            ["movies.id"],
            name="FK_MOVIE_GENRES_MOVIE_ID",
            ondelete="CASCADE",
            onupdate="CASCADE",
        ),
        sa.ForeignKeyConstraint(
            ["genre_id"],
            ["genres.id"],
            name="FK_MOVIE_GENRES_GENRE_ID",
            ondelete="CASCADE",
            onupdate="CASCADE",
        ),
    )
    op.create_index("IDX_MOVIE_GENRES_ID", "movie_genres", ["id"])
    op.create_index("IDX_MOVIE_GENRES_UID", "movie_genres", ["uid"])
    op.create_index("IDX_MOVIE_GENRES_MOVIE_ID", "movie_genres", ["movie_id"])
    op.create_index("IDX_MOVIE_GENRES_GENRE_ID", "movie_genres", ["genre_id"])
    op.create_index("IDX_MOVIE_GENRES_STATUS", "movie_genres", ["status"])

    # Movie Embeddings Table
    op.create_table(
        "movie_embeddings",
        sa.Column("id", sa.BigInteger(), autoincrement=True, nullable=False),
        sa.Column(
            "uid",
            postgresql.UUID(as_uuid=True),
            server_default=sa.text("gen_random_uuid()"),
            nullable=False,
        ),
        sa.Column("movie_id", sa.BigInteger(), nullable=False),
        sa.Column("embedding", Vector(EMBEDDING_DIMENSIONS), nullable=False),
        sa.Column("model_name", sa.String(length=128), nullable=False),
        sa.Column("content", sa.Text(), nullable=True),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column(
            "status",
            movie_embeddings_status_enum,
            server_default="active",
            nullable=False,
        ),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("uid", name="UQ_MOVIE_EMBEDDINGS_UID"),
        sa.UniqueConstraint(
            "movie_id",
            "model_name",
            name="UQ_MOVIE_EMBEDDINGS_MOVIE_ID_MODEL_NAME",
        ),
        sa.ForeignKeyConstraint(
            ["movie_id"],
            ["movies.id"],
            name="FK_MOVIE_EMBEDDINGS_MOVIE_ID",
            ondelete="CASCADE",
            onupdate="CASCADE",
        ),
    )
    op.create_index("IDX_MOVIE_EMBEDDINGS_ID", "movie_embeddings", ["id"])
    op.create_index("IDX_MOVIE_EMBEDDINGS_UID", "movie_embeddings", ["uid"])
    op.create_index("IDX_MOVIE_EMBEDDINGS_MOVIE_ID", "movie_embeddings", ["movie_id"])
    op.create_index("IDX_MOVIE_EMBEDDINGS_MODEL_NAME", "movie_embeddings", ["model_name"])
    op.create_index("IDX_MOVIE_EMBEDDINGS_STATUS", "movie_embeddings", ["status"])
    op.execute(
        """
        CREATE INDEX "IDX_MOVIE_EMBEDDINGS_EMBEDDING"
        ON movie_embeddings
        USING hnsw (embedding vector_cosine_ops)
        """
    )


def downgrade() -> None:
    """Downgrade schema."""
    # Drop tables in reverse order of creation
    op.drop_table("movie_embeddings")
    op.drop_table("movie_genres")
    op.drop_table("genres")
    op.drop_table("movies")

    # Drop enum types
    op.execute('DROP TYPE IF EXISTS "movie_embeddings_status_enum"')
    op.execute('DROP TYPE IF EXISTS "movie_genres_status_enum"')
    op.execute('DROP TYPE IF EXISTS "genres_status_enum"')
    op.execute('DROP TYPE IF EXISTS "movies_status_enum"')

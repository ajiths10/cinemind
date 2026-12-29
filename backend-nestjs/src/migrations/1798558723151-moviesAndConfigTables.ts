import { MigrationInterface, QueryRunner, Table, TableForeignKey } from 'typeorm';

export class MoviesAndConfigTables1798558723151 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS vector`);

        // << =================================== Movies Module ========================================= >>
        // Movies Table
        await queryRunner.createTable(
            new Table({
                name: 'movies',
                columns: [
                    {
                        name: 'id',
                        type: 'bigint',
                        isPrimary: true,
                        isGenerated: true,
                        generationStrategy: 'increment',
                    },
                    {
                        name: 'uid',
                        type: 'uuid',
                        isUnique: true,
                        isNullable: false,
                        default: 'gen_random_uuid()',
                    },
                    {
                        name: 'tmdb_id',
                        type: 'int',
                        isUnique: true,
                        isNullable: true,
                    },
                    {
                        name: 'title',
                        type: 'varchar',
                        length: '500',
                        isNullable: false,
                    },
                    {
                        name: 'original_title',
                        type: 'varchar',
                        length: '500',
                        isNullable: true,
                    },
                    {
                        name: 'overview',
                        type: 'text',
                        isNullable: true,
                    },
                    {
                        name: 'tagline',
                        type: 'varchar',
                        length: '500',
                        isNullable: true,
                    },
                    {
                        name: 'release_date',
                        type: 'date',
                        isNullable: true,
                    },
                    {
                        name: 'runtime',
                        type: 'int',
                        isNullable: true,
                    },
                    {
                        name: 'original_language',
                        type: 'varchar',
                        length: '16',
                        isNullable: true,
                    },
                    {
                        name: 'poster_path',
                        type: 'varchar',
                        length: '255',
                        isNullable: true,
                    },
                    {
                        name: 'backdrop_path',
                        type: 'varchar',
                        length: '255',
                        isNullable: true,
                    },
                    {
                        name: 'popularity',
                        type: 'float',
                        isNullable: true,
                    },
                    {
                        name: 'vote_average',
                        type: 'float',
                        isNullable: true,
                    },
                    {
                        name: 'vote_count',
                        type: 'int',
                        isNullable: true,
                    },
                    {
                        name: 'adult',
                        type: 'boolean',
                        default: false,
                        isNullable: false,
                    },
                    {
                        name: 'created_at',
                        type: 'timestamptz',
                        default: 'now()',
                    },
                    {
                        name: 'updated_at',
                        type: 'timestamptz',
                        default: 'now()',
                    },
                    {
                        name: 'status',
                        type: 'enum',
                        enum: ['active', 'disabled', 'deleted'],
                        enumName: 'movies_status_enum',
                        default: "'active'",
                    },
                ],
                indices: [
                    {
                        name: 'IDX_MOVIES_ID',
                        columnNames: ['id'],
                    },
                    {
                        name: 'IDX_MOVIES_UID',
                        columnNames: ['uid'],
                    },
                    {
                        name: 'IDX_MOVIES_TMDB_ID',
                        columnNames: ['tmdb_id'],
                    },
                    {
                        name: 'IDX_MOVIES_TITLE',
                        columnNames: ['title'],
                    },
                    {
                        name: 'IDX_MOVIES_RELEASE_DATE',
                        columnNames: ['release_date'],
                    },
                    {
                        name: 'IDX_MOVIES_STATUS',
                        columnNames: ['status'],
                    },
                    {
                        name: 'IDX_MOVIES_CREATED_AT',
                        columnNames: ['created_at'],
                    },
                ],
            }),
        );

        // Genres Table
        await queryRunner.createTable(
            new Table({
                name: 'genres',
                columns: [
                    {
                        name: 'id',
                        type: 'bigint',
                        isPrimary: true,
                        isGenerated: true,
                        generationStrategy: 'increment',
                    },
                    {
                        name: 'uid',
                        type: 'uuid',
                        isUnique: true,
                        isNullable: false,
                        default: 'gen_random_uuid()',
                    },
                    {
                        name: 'tmdb_id',
                        type: 'int',
                        isUnique: true,
                        isNullable: true,
                    },
                    {
                        name: 'name',
                        type: 'varchar',
                        length: '100',
                        isUnique: true,
                        isNullable: false,
                    },
                    {
                        name: 'created_at',
                        type: 'timestamptz',
                        default: 'now()',
                    },
                    {
                        name: 'updated_at',
                        type: 'timestamptz',
                        default: 'now()',
                    },
                    {
                        name: 'status',
                        type: 'enum',
                        enum: ['active', 'disabled', 'deleted'],
                        enumName: 'genres_status_enum',
                        default: "'active'",
                    },
                ],
                indices: [
                    {
                        name: 'IDX_GENRES_ID',
                        columnNames: ['id'],
                    },
                    {
                        name: 'IDX_GENRES_UID',
                        columnNames: ['uid'],
                    },
                    {
                        name: 'IDX_GENRES_TMDB_ID',
                        columnNames: ['tmdb_id'],
                    },
                    {
                        name: 'IDX_GENRES_NAME',
                        columnNames: ['name'],
                    },
                    {
                        name: 'IDX_GENRES_STATUS',
                        columnNames: ['status'],
                    },
                ],
            }),
        );

        // Movie Genres Table
        await queryRunner.createTable(
            new Table({
                name: 'movie_genres',
                columns: [
                    {
                        name: 'id',
                        type: 'bigint',
                        isPrimary: true,
                        isGenerated: true,
                        generationStrategy: 'increment',
                    },
                    {
                        name: 'uid',
                        type: 'uuid',
                        isUnique: true,
                        isNullable: false,
                        default: 'gen_random_uuid()',
                    },
                    {
                        name: 'movie_id',
                        type: 'bigint',
                        isNullable: false,
                    },
                    {
                        name: 'genre_id',
                        type: 'bigint',
                        isNullable: false,
                    },
                    {
                        name: 'created_at',
                        type: 'timestamptz',
                        default: 'now()',
                    },
                    {
                        name: 'updated_at',
                        type: 'timestamptz',
                        default: 'now()',
                    },
                    {
                        name: 'status',
                        type: 'enum',
                        enum: ['active', 'disabled', 'deleted'],
                        enumName: 'movie_genres_status_enum',
                        default: "'active'",
                    },
                ],
                indices: [
                    {
                        name: 'IDX_MOVIE_GENRES_ID',
                        columnNames: ['id'],
                    },
                    {
                        name: 'IDX_MOVIE_GENRES_UID',
                        columnNames: ['uid'],
                    },
                    {
                        name: 'IDX_MOVIE_GENRES_MOVIE_ID',
                        columnNames: ['movie_id'],
                    },
                    {
                        name: 'IDX_MOVIE_GENRES_GENRE_ID',
                        columnNames: ['genre_id'],
                    },
                    {
                        name: 'IDX_MOVIE_GENRES_STATUS',
                        columnNames: ['status'],
                    },
                ],
                foreignKeys: [
                    new TableForeignKey({
                        name: 'FK_MOVIE_GENRES_MOVIE_ID',
                        columnNames: ['movie_id'],
                        referencedTableName: 'movies',
                        referencedColumnNames: ['id'],
                        onDelete: 'CASCADE',
                        onUpdate: 'CASCADE',
                    }),
                    new TableForeignKey({
                        name: 'FK_MOVIE_GENRES_GENRE_ID',
                        columnNames: ['genre_id'],
                        referencedTableName: 'genres',
                        referencedColumnNames: ['id'],
                        onDelete: 'CASCADE',
                        onUpdate: 'CASCADE',
                    }),
                ],
                uniques: [
                    {
                        name: 'UQ_MOVIE_GENRES_MOVIE_ID_GENRE_ID',
                        columnNames: ['movie_id', 'genre_id'],
                    },
                ],
            }),
        );

        // Movie Embeddings Table
        await queryRunner.createTable(
            new Table({
                name: 'movie_embeddings',
                columns: [
                    {
                        name: 'id',
                        type: 'bigint',
                        isPrimary: true,
                        isGenerated: true,
                        generationStrategy: 'increment',
                    },
                    {
                        name: 'uid',
                        type: 'uuid',
                        isUnique: true,
                        isNullable: false,
                        default: 'gen_random_uuid()',
                    },
                    {
                        name: 'movie_id',
                        type: 'bigint',
                        isNullable: false,
                    },
                    {
                        name: 'embedding',
                        type: 'vector',
                        length: '1536',
                        isNullable: false,
                    },
                    {
                        name: 'model_name',
                        type: 'varchar',
                        length: '128',
                        isNullable: false,
                    },
                    {
                        name: 'content',
                        type: 'text',
                        isNullable: true,
                    },
                    {
                        name: 'created_at',
                        type: 'timestamptz',
                        default: 'now()',
                    },
                    {
                        name: 'updated_at',
                        type: 'timestamptz',
                        default: 'now()',
                    },
                    {
                        name: 'status',
                        type: 'enum',
                        enum: ['active', 'disabled', 'deleted'],
                        enumName: 'movie_embeddings_status_enum',
                        default: "'active'",
                    },
                ],
                indices: [
                    {
                        name: 'IDX_MOVIE_EMBEDDINGS_ID',
                        columnNames: ['id'],
                    },
                    {
                        name: 'IDX_MOVIE_EMBEDDINGS_UID',
                        columnNames: ['uid'],
                    },
                    {
                        name: 'IDX_MOVIE_EMBEDDINGS_MOVIE_ID',
                        columnNames: ['movie_id'],
                    },
                    {
                        name: 'IDX_MOVIE_EMBEDDINGS_MODEL_NAME',
                        columnNames: ['model_name'],
                    },
                    {
                        name: 'IDX_MOVIE_EMBEDDINGS_STATUS',
                        columnNames: ['status'],
                    },
                ],
                foreignKeys: [
                    new TableForeignKey({
                        name: 'FK_MOVIE_EMBEDDINGS_MOVIE_ID',
                        columnNames: ['movie_id'],
                        referencedTableName: 'movies',
                        referencedColumnNames: ['id'],
                        onDelete: 'CASCADE',
                        onUpdate: 'CASCADE',
                    }),
                ],
                uniques: [
                    {
                        name: 'UQ_MOVIE_EMBEDDINGS_MOVIE_ID_MODEL_NAME',
                        columnNames: ['movie_id', 'model_name'],
                    },
                ],
            }),
        );

        await queryRunner.query(`
            CREATE INDEX "IDX_MOVIE_EMBEDDINGS_EMBEDDING"
            ON movie_embeddings
            USING hnsw (embedding vector_cosine_ops)
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Drop tables in reverse order of creation
        await queryRunner.dropTable('movie_embeddings', true);
        await queryRunner.dropTable('movie_genres', true);
        await queryRunner.dropTable('genres', true);
        await queryRunner.dropTable('movies', true);

        // Drop enum types
        await queryRunner.query(`DROP TYPE IF EXISTS "movie_embeddings_status_enum"`);
        await queryRunner.query(`DROP TYPE IF EXISTS "movie_genres_status_enum"`);
        await queryRunner.query(`DROP TYPE IF EXISTS "genres_status_enum"`);
        await queryRunner.query(`DROP TYPE IF EXISTS "movies_status_enum"`);
    }
}

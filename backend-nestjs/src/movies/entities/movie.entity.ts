import { Column, Entity, OneToMany } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { CommonStatusEnum, type CommonStatusTypes } from '../../common/types/common.types';
import { MovieGenre } from './movie-genre.entity';
import { MovieEmbedding } from './movie-embedding.entity';

@Entity('movies')
export class Movie extends BaseEntity {
    @Column({ type: 'uuid', unique: true, default: () => 'gen_random_uuid()' })
    uid: string;

    @Column({ type: 'int', unique: true, nullable: true })
    tmdb_id: number | null;

    @Column({ type: 'varchar', length: 500 })
    title: string;

    @Column({ type: 'varchar', length: 500, nullable: true })
    original_title: string | null;

    @Column({ type: 'text', nullable: true })
    overview: string | null;

    @Column({ type: 'varchar', length: 500, nullable: true })
    tagline: string | null;

    @Column({ type: 'date', nullable: true })
    release_date: string | null;

    @Column({ type: 'int', nullable: true })
    runtime: number | null;

    @Column({ type: 'varchar', length: 16, nullable: true })
    original_language: string | null;

    @Column({ type: 'varchar', length: 255, nullable: true })
    poster_path: string | null;

    @Column({ type: 'varchar', length: 255, nullable: true })
    backdrop_path: string | null;

    @Column({ type: 'float', nullable: true })
    popularity: number | null;

    @Column({ type: 'float', nullable: true })
    vote_average: number | null;

    @Column({ type: 'int', nullable: true })
    vote_count: number | null;

    @Column({ type: 'boolean', default: false })
    adult: boolean;

    @Column({
        type: 'enum',
        enum: CommonStatusEnum,
        enumName: 'movies_status_enum',
        default: CommonStatusEnum.ACTIVE,
    })
    status: CommonStatusTypes;

    @OneToMany(() => MovieGenre, (movieGenre) => movieGenre.movie)
    movie_genres: MovieGenre[];

    @OneToMany(() => MovieEmbedding, (embedding) => embedding.movie_id)
    embeddings: MovieEmbedding[];
}

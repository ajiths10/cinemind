import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { CommonStatusEnum, type CommonStatusTypes } from '../../common/types/common.types';
import { Genre } from '../../genres/entities/genre.entity';
import { Movie } from './movie.entity';

@Entity('movie_genres')
export class MovieGenre extends BaseEntity {
    @Column({ type: 'uuid', unique: true, default: () => 'gen_random_uuid()' })
    uid: string;

    @Column({ type: 'bigint' })
    movie_id: string;

    @Column({ type: 'bigint' })
    genre_id: string;

    @Column({
        type: 'enum',
        enum: CommonStatusEnum,
        enumName: 'movie_genres_status_enum',
        default: CommonStatusEnum.ACTIVE,
    })
    status: CommonStatusTypes;

    @ManyToOne(() => Movie, (movie) => movie.id, { onDelete: 'CASCADE', onUpdate: 'CASCADE' })
    @JoinColumn({ name: 'movie_id', foreignKeyConstraintName: 'FK_MOVIE_GENRES_MOVIE_ID' })
    movie: Movie;

    @ManyToOne(() => Genre, (genre) => genre.id, { onDelete: 'CASCADE', onUpdate: 'CASCADE' })
    @JoinColumn({ name: 'genre_id', foreignKeyConstraintName: 'FK_MOVIE_GENRES_GENRE_ID' })
    genre: Genre;
}

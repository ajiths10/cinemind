import { Column, Entity, OneToMany } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { CommonStatusEnum, type CommonStatusTypes } from '../../common/types/common.types';
import { MovieGenre } from '../../movies/entities/movie-genre.entity';

@Entity('genres')
export class Genre extends BaseEntity {
    @Column({ type: 'uuid', unique: true, default: () => 'gen_random_uuid()' })
    uid: string;

    @Column({ type: 'int', unique: true, nullable: true })
    tmdb_id: number | null;

    @Column({ type: 'varchar', length: 100, unique: true })
    name: string;

    @Column({
        type: 'enum',
        enum: CommonStatusEnum,
        enumName: 'genres_status_enum',
        default: CommonStatusEnum.ACTIVE,
    })
    status: CommonStatusTypes;

    @OneToMany(() => MovieGenre, (movieGenre) => movieGenre.genre)
    movie_genres: MovieGenre[];
}

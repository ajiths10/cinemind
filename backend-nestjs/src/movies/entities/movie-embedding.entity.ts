import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { CommonStatusEnum, type CommonStatusTypes } from '../../common/types/common.types';
import { Movie } from './movie.entity';

export const MOVIE_EMBEDDING_DIMENSIONS = 1536;

@Entity('movie_embeddings')
export class MovieEmbedding extends BaseEntity {
    @Column({ type: 'uuid', unique: true, default: () => 'gen_random_uuid()' })
    uid: string;

    @Column({ type: 'bigint' })
    movie_id: string;

    @Column({ type: 'vector', length: MOVIE_EMBEDDING_DIMENSIONS })
    embedding: number[];

    @Column({ type: 'varchar', length: 128 })
    model_name: string;

    @Column({ type: 'text', nullable: true })
    content: string | null;

    @Column({
        type: 'enum',
        enum: CommonStatusEnum,
        enumName: 'movie_embeddings_status_enum',
        default: CommonStatusEnum.ACTIVE,
    })
    status: CommonStatusTypes;

    @ManyToOne(() => Movie, (movie) => movie.embeddings, { onDelete: 'CASCADE', onUpdate: 'CASCADE' })
    @JoinColumn({ name: 'movie_id', foreignKeyConstraintName: 'FK_MOVIE_EMBEDDINGS_MOVIE_ID' })
    movie: Movie;
}

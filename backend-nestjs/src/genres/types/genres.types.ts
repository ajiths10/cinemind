import { EntityManager, FindOptionsRelations } from 'typeorm';
import { Genre } from '../entities/genre.entity';

export type UpdateGenreInfoTypes = {
    genre: Genre;
    updateThirdPartyServices?: boolean;
    manager?: EntityManager;
};

export type GetGenreByUIDTypes = {
    uid: Genre['uid'];
    validation?: boolean;
    relations?: FindOptionsRelations<Genre>;
    manager?: EntityManager;
};

export type GetGenreByTmdbIdTypes = {
    tmdb_id: Genre['tmdb_id'];
    validation?: boolean;
    relations?: FindOptionsRelations<Genre>;
    manager?: EntityManager;
};

export type GetGenreByNameTypes = {
    name: Genre['name'];
    validation?: boolean;
    relations?: FindOptionsRelations<Genre>;
    manager?: EntityManager;
};

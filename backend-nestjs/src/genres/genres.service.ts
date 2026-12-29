import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateGenreDto } from './dto/create-genre.dto';
import { UpdateGenreDto } from './dto/update-genre.dto';
import { Genre } from './entities/genre.entity';
import { ResponseWrapperService } from '../response_wrapper/response_wrapper.service';
import { GetGenreByNameTypes, GetGenreByTmdbIdTypes, GetGenreByUIDTypes, UpdateGenreInfoTypes } from './types/genres.types';
import { CommonStatusEnum } from '../common/types/common.types';

@Injectable()
export class GenresService {
    constructor(
        // Repository Imports
        @InjectRepository(Genre)
        private readonly genresRepo: Repository<Genre>,
        // Service Imports
        private readonly responseWrapperService: ResponseWrapperService,
    ) {}

    create(createGenreDto: CreateGenreDto) {
        return 'This action adds a new genre';
    }

    findAll() {
        return `This action returns all genres`;
    }

    findOne(id: number) {
        return `This action returns a #${id} genre`;
    }

    update(id: number, updateGenreDto: UpdateGenreDto) {
        return `This action updates a #${id} genre`;
    }

    remove(id: number) {
        return `This action removes a #${id} genre`;
    }

    // << ================================================= Internal functions ===================================================== >>>
    // For internal functions... prefix them with _
    // << ==================================================== Genres Table ======================================================== >>>

    /**
     * Updates the provided Genre information and optionally synchronizes updates with third-party services.
     * @param {Object} params - The parameters for updating genre information.
     * @param {Genre} params.genre - The genre entity to update.
     * @param {boolean} [params.updateThirdPartyServices=true] - Whether to trigger updates to third-party services after saving.
     * @param {EntityManager} [params.manager] - Optional entity manager for transaction context.
     * @returns {Promise<Genre>} A promise that resolves with the updated Genre entity.
     */
    async _updateGenreInfo(params: UpdateGenreInfoTypes): Promise<Genre> {
        const { genre, updateThirdPartyServices = true, manager } = params;
        genre.updated_at = new Date();
        const repo = manager ? manager.getRepository(Genre) : this.genresRepo;
        const updatedGenre = await repo.save(genre);
        // TODO : Invalidate the cached genre in Redis
        if (updateThirdPartyServices) {
            // Third-party services update code here
        }
        return updatedGenre;
    }

    /**
     * Retrieves a Genre entity based on its unique uid, with optional validation and relation loading.
     * @param {GetGenreByUIDTypes} params - The parameters for retrieving the genre.
     * @param {Genre['uid']} params.uid - The unique uid of the genre.
     * @param {boolean} [params.validation=true] - Whether to validate the retrieved genre (checks existence and status).
     * @param {FindOptionsRelations<Genre>} [params.relations={}] - Related entities to load along with the genre.
     * @param {EntityManager} [params.manager] - Transaction manager used to read the genre.
     * @returns {Promise<Genre>} A promise that resolves with the retrieved Genre entity.
     * @throws {NotFoundException} If validation is enabled and no genre is found.
     * @throws {ConflictException} If validation is enabled and the genre is disabled or deleted.
     */
    async _getGenreByUID(params: GetGenreByUIDTypes): Promise<Genre> {
        const { uid, validation = true, relations = {}, manager } = params;
        // TODO : Attempt to retrieve the genre from Redis cache using UID before querying the database
        const repo = manager ? manager.getRepository(Genre) : this.genresRepo;
        const genre = await repo.findOne({
            where: {
                uid,
            },
            relations,
        });
        // TODO : Cache the retrieved genre in Redis
        if (validation) {
            this.responseWrapperService._validateParam(genre, 'Genre not found!');
            this.responseWrapperService._expectConflictCheck(
                ([CommonStatusEnum.DISABLED, CommonStatusEnum.DELETED] as Genre['status'][]).includes(genre?.status),
                `Genre is ${genre.status}.`,
            );
        }
        return genre;
    }

    /**
     * Retrieves a Genre entity based on its TMDB identifier, with optional validation and relation loading.
     * @param {GetGenreByTmdbIdTypes} params - The parameters for retrieving the genre.
     * @param {Genre['tmdb_id']} params.tmdb_id - The TMDB identifier of the genre.
     * @param {boolean} [params.validation=true] - Whether to validate the retrieved genre (checks existence and status).
     * @param {FindOptionsRelations<Genre>} [params.relations={}] - Related entities to load along with the genre.
     * @param {EntityManager} [params.manager] - Transaction manager used to read the genre.
     * @returns {Promise<Genre>} A promise that resolves with the retrieved Genre entity.
     * @throws {NotFoundException} If validation is enabled and no genre is found.
     * @throws {ConflictException} If validation is enabled and the genre is disabled or deleted.
     */
    async _getGenreByTmdbId(params: GetGenreByTmdbIdTypes): Promise<Genre> {
        const { tmdb_id, validation = true, relations = {}, manager } = params;
        // TODO : Attempt to retrieve the genre from Redis cache using TMDB id before querying the database
        const repo = manager ? manager.getRepository(Genre) : this.genresRepo;
        const genre = await repo.findOne({
            where: {
                tmdb_id,
            },
            relations,
        });
        // TODO : Cache the retrieved genre in Redis
        if (validation) {
            this.responseWrapperService._validateParam(genre, 'Genre not found!');
            this.responseWrapperService._expectConflictCheck(
                ([CommonStatusEnum.DISABLED, CommonStatusEnum.DELETED] as Genre['status'][]).includes(genre?.status),
                `Genre is ${genre.status}.`,
            );
        }
        return genre;
    }

    /**
     * Retrieves a Genre entity based on its unique name, with optional validation and relation loading.
     * @param {GetGenreByNameTypes} params - The parameters for retrieving the genre.
     * @param {Genre['name']} params.name - The unique name of the genre.
     * @param {boolean} [params.validation=true] - Whether to validate the retrieved genre (checks existence and status).
     * @param {FindOptionsRelations<Genre>} [params.relations={}] - Related entities to load along with the genre.
     * @param {EntityManager} [params.manager] - Transaction manager used to read the genre.
     * @returns {Promise<Genre>} A promise that resolves with the retrieved Genre entity.
     * @throws {NotFoundException} If validation is enabled and no genre is found.
     * @throws {ConflictException} If validation is enabled and the genre is disabled or deleted.
     */
    async _getGenreByName(params: GetGenreByNameTypes): Promise<Genre> {
        const { name, validation = true, relations = {}, manager } = params;
        // TODO : Attempt to retrieve the genre from Redis cache using name before querying the database
        const repo = manager ? manager.getRepository(Genre) : this.genresRepo;
        const genre = await repo.findOne({
            where: {
                name,
            },
            relations,
        });
        // TODO : Cache the retrieved genre in Redis
        if (validation) {
            this.responseWrapperService._validateParam(genre, 'Genre not found!');
            this.responseWrapperService._expectConflictCheck(
                ([CommonStatusEnum.DISABLED, CommonStatusEnum.DELETED] as Genre['status'][]).includes(genre?.status),
                `Genre is ${genre.status}.`,
            );
        }
        return genre;
    }
}

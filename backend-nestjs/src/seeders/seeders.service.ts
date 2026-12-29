import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppDeployServerType, CommonStatusEnum } from '../common/types/common.types';
import { UtilsService } from '../utils/utils.service';
import { GenresService } from '../genres/genres.service';
import { Genre } from '../genres/entities/genre.entity';
import { genresToSeed } from './constants/genres.seed';

@Injectable()
export class SeedersService implements OnApplicationBootstrap {
    private readonly ENVIRONMENT_NAME: AppDeployServerType;
    private readonly SERVER_PORT: number;
    private readonly PROJECT_NAME: string;
    private readonly SWAGGER_BASE_PATH: string;

    constructor(
        // Service Imports
        private readonly configService: ConfigService,
        private readonly utilsService: UtilsService,
        private readonly genresService: GenresService,
    ) {
        this.ENVIRONMENT_NAME = this.configService.get<AppDeployServerType>('ENVIRONMENT_NAME');
        this.SERVER_PORT = this.configService.get<number>('SERVER_PORT');
        this.PROJECT_NAME = this.configService.get<string>('PROJECT_NAME');
        this.SWAGGER_BASE_PATH = this.configService.get<string>('SWAGGER_BASE_PATH');
    }

    // Function called at the start of the server
    private async _serverStart() {
        const host = this.utilsService._getLocalNetworkIP();
        const port = this.SERVER_PORT;

        console.log(`\n** All good, ${this.PROJECT_NAME} ${this.ENVIRONMENT_NAME} Server is up and running **`);
        console.log(`- Local:   http://localhost:${port}`);
        console.log(`- Network: http://${host}:${port}\n`);
        console.log(`- API Docs: http://localhost:${port}/${this.SWAGGER_BASE_PATH}\n`);
    }

    // Function to seed initial genres
    private async _genresSeeder() {
        try {
            for (const item of genresToSeed) {
                let existingGenre = await this.genresService._getGenreByName({
                    name: item.name,
                    validation: false,
                });
                if (!existingGenre && item.tmdb_id) {
                    existingGenre = await this.genresService._getGenreByTmdbId({
                        tmdb_id: item.tmdb_id,
                        validation: false,
                    });
                }
                if (!existingGenre) {
                    const genre = new Genre();
                    genre.tmdb_id = item.tmdb_id ?? null;
                    genre.name = item.name;
                    genre.status = CommonStatusEnum.ACTIVE;
                    const savedGenre = await this.genresService._updateGenreInfo({
                        genre,
                        updateThirdPartyServices: false,
                    });
                    console.log(`*** #${savedGenre.id} Genre - ${savedGenre.name} seeded successfully ***`);
                } else if (item.tmdb_id && existingGenre.tmdb_id !== item.tmdb_id) {
                    existingGenre.tmdb_id = item.tmdb_id;
                    const savedGenre = await this.genresService._updateGenreInfo({
                        genre: existingGenre,
                        updateThirdPartyServices: false,
                    });
                    console.log(`*** #${savedGenre.id} Genre - ${savedGenre.name} TMDB id updated ***`);
                }
            }
        } catch (error) {
            console.log(error);
        }
    }

    // Lifecycle hook that is called once the application has fully started and all modules are initialized.
    // For internal functions... prefix them with _
    async onApplicationBootstrap() {
        await this._genresSeeder();
        await this._serverStart(); // Server Running Flag
    }
}

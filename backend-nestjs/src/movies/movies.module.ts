import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MoviesService } from './movies.service';
import { MoviesController } from './movies.controller';
import { Movie } from './entities/movie.entity';
import { MovieGenre } from './entities/movie-genre.entity';
import { MovieEmbedding } from './entities/movie-embedding.entity';

@Module({
    imports: [TypeOrmModule.forFeature([Movie, MovieGenre, MovieEmbedding])],
    controllers: [MoviesController],
    providers: [MoviesService],
})
export class MoviesModule {}

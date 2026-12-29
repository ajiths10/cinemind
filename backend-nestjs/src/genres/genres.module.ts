import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GenresService } from './genres.service';
import { GenresController } from './genres.controller';
import { Genre } from './entities/genre.entity';
import { MovieGenre } from '../movies/entities/movie-genre.entity';

@Module({
    imports: [TypeOrmModule.forFeature([Genre, MovieGenre])],
    controllers: [GenresController],
    providers: [GenresService],
})
export class GenresModule {}

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GenresService } from './genres.service';
import { GenresController } from './genres.controller';
import { Genre } from './entities/genre.entity';
import { MovieGenre } from '../movies/entities/movie-genre.entity';
import { ResponseWrapperModule } from '../response_wrapper/response_wrapper.module';

@Module({
    imports: [ResponseWrapperModule, TypeOrmModule.forFeature([Genre, MovieGenre])],
    controllers: [GenresController],
    providers: [GenresService],
    exports: [GenresService],
})
export class GenresModule {}

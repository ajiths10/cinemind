import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { GenresService } from './genres.service';
import { CreateGenreDto } from './dto/create-genre.dto';
import { UpdateGenreDto } from './dto/update-genre.dto';
import { ApiExcludeEndpoint } from '@nestjs/swagger';

@Controller('genres')
export class GenresController {
    constructor(private readonly genresService: GenresService) {}

    @ApiExcludeEndpoint()
    @Post()
    create(@Body() body: CreateGenreDto) {
        return this.genresService.create(body);
    }

    @ApiExcludeEndpoint()
    @Get()
    findAll() {
        return this.genresService.findAll();
    }

    @ApiExcludeEndpoint()
    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.genresService.findOne(+id);
    }

    @ApiExcludeEndpoint()
    @Patch(':id')
    update(@Param('id') id: string, @Body() body: UpdateGenreDto) {
        return this.genresService.update(+id, body);
    }

    @ApiExcludeEndpoint()
    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.genresService.remove(+id);
    }
}

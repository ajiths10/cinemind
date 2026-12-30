import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { OllamaService } from './ollama.service';
import { CreateOllamaDto } from './dto/create-ollama.dto';
import { UpdateOllamaDto } from './dto/update-ollama.dto';

@Controller('ollama')
export class OllamaController {
    constructor(private readonly ollamaService: OllamaService) {}

    @Post()
    create(@Body() body: CreateOllamaDto) {
        return this.ollamaService.create(body);
    }

    @Get()
    findAll() {
        return this.ollamaService.findAll();
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.ollamaService.findOne(+id);
    }

    @Patch(':id')
    update(@Param('id') id: string, @Body() body: UpdateOllamaDto) {
        return this.ollamaService.update(+id, body);
    }

    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.ollamaService.remove(+id);
    }
}

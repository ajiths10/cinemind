import { Injectable } from '@nestjs/common';
import { CreateOllamaDto } from './dto/create-ollama.dto';
import { UpdateOllamaDto } from './dto/update-ollama.dto';

@Injectable()
export class OllamaService {
    create(body: CreateOllamaDto) {
        return 'This action adds a new ollama';
    }

    findAll() {
        return `This action returns all ollama`;
    }

    findOne(id: number) {
        return `This action returns a #${id} ollama`;
    }

    update(id: number, body: UpdateOllamaDto) {
        return `This action updates a #${id} ollama`;
    }

    remove(id: number) {
        return `This action removes a #${id} ollama`;
    }
}

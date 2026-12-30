import { Module } from '@nestjs/common';
import { SeedersService } from './seeders.service';
import { UtilsModule } from '../utils/utils.module';
import { ConfigModule } from '@nestjs/config';
import { GenresModule } from '../genres/genres.module';

@Module({
    imports: [ConfigModule, UtilsModule, GenresModule],
    providers: [SeedersService],
    exports: [SeedersService],
})
export class SeedersModule {}

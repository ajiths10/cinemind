import { Module } from '@nestjs/common';
import { SeedersService } from './seeders.service';
import { UtilsModule } from '../utils/utils.module';
import { ConfigModule } from '@nestjs/config';

@Module({
    imports: [ConfigModule, UtilsModule],
    providers: [SeedersService],
    exports: [SeedersService],
})
export class SeedersModule {}

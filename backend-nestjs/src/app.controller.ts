import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
import { ApiExcludeEndpoint, ApiOperation } from '@nestjs/swagger';

@Controller()
export class AppController {
    constructor(private readonly appService: AppService) {}

    @ApiExcludeEndpoint()
    @Get()
    getHello(): string {
        return this.appService.getHello();
    }

    @Get('health')
    @ApiOperation({
        summary: 'Health check',
        description: 'Returns server status and current timestamp. Use this to verify the server is reachable and responsive.',
    })
    healthCheck() {
        return this.appService.healthCheck();
    }
}

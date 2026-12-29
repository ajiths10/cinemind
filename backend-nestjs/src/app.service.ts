import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppDeployServerType } from './common/types/common.types';

@Injectable()
export class AppService {
    private readonly ENVIRONMENT_NAME: AppDeployServerType;
    private readonly PROJECT_NAME: string;

    constructor(private readonly configService: ConfigService) {
        this.ENVIRONMENT_NAME = this.configService.get<AppDeployServerType>('ENVIRONMENT_NAME');
        this.PROJECT_NAME = this.configService.get<string>('PROJECT_NAME');
    }

    getHello(): string {
        return `All good, ${this.PROJECT_NAME} ${this.ENVIRONMENT_NAME} Server is up and running`;
    }

    healthCheck() {
        const data = { timestamp: new Date().toISOString() };
        return {
            status: true,
            message: `${this.PROJECT_NAME} ${this.ENVIRONMENT_NAME} Server - ok`,
            data,
        };
    }
}

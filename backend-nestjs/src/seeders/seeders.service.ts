import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppDeployServerType } from '../common/types/common.types';
import { UtilsService } from '../utils/utils.service';

@Injectable()
export class SeedersService implements OnApplicationBootstrap {
    private readonly ENVIRONMENT_NAME: AppDeployServerType;
    private readonly SERVER_PORT: number;
    private readonly PROJECT_NAME: string;
    private readonly SWAGGER_BASE_PATH: string;

    constructor(
        // Service Imports
        private readonly configService: ConfigService,
        private readonly utilsService: UtilsService,
    ) {
        this.ENVIRONMENT_NAME = this.configService.get<AppDeployServerType>('ENVIRONMENT_NAME');
        this.SERVER_PORT = this.configService.get<number>('SERVER_PORT');
        this.PROJECT_NAME = this.configService.get<string>('PROJECT_NAME');
        this.SWAGGER_BASE_PATH = this.configService.get<string>('SWAGGER_BASE_PATH');
    }

    // Function called at the start of the server
    private async _serverStart() {
        const host = this.utilsService._getLocalNetworkIP();
        const port = this.SERVER_PORT;

        console.log(`\n** All good, ${this.PROJECT_NAME} ${this.ENVIRONMENT_NAME} Server is up and running **`);
        console.log(`- Local:   http://localhost:${port}`);
        console.log(`- Network: http://${host}:${port}\n`);
        console.log(`- API Docs: http://localhost:${port}/${this.SWAGGER_BASE_PATH}\n`);
    }

    // Lifecycle hook that is called once the application has fully started and all modules are initialized.
    // For internal functions... prefix them with _
    async onApplicationBootstrap() {
        await this._serverStart(); // Server Running Flag
    }
}

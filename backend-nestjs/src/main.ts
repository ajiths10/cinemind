import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
    const app = await NestFactory.create<NestExpressApplication>(AppModule);
    const enableSwagger = process.env.SWAGGER_ENABLED === 'true';

    app.setGlobalPrefix('api/v1');

    // Swagger Documentation configs
    if (enableSwagger) {
        const config = new DocumentBuilder()
            .setTitle(process.env.SWAGGER_TITLE)
            .setDescription(process.env.SWAGGER_DESCRIPTION)
            .setVersion(process.env.SWAGGER_VERSION)
            .addBearerAuth(
                {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                    name: 'Authorization',
                    in: 'header',
                },
                'access-token',
            )
            .build();

        const document = SwaggerModule.createDocument(app, config);
        SwaggerModule.setup(process.env.SWAGGER_BASE_PATH, app, document, {
            swaggerOptions: {
                persistAuthorization: true, // keeps JWT token across page refreshes
                defaultModelsExpandDepth: -1,
                operationsSorter: 'alpha',
                tagsSorter: 'alpha',
                filter: true, // search bar
                deepLinking: true, // shareable URLs per endpoint
                docExpansion: 'none',
                showRequestDuration: true,
            },
            customSiteTitle: process.env.SWAGGER_TITLE,
        });
    }

    await app.listen(process.env.SERVER_PORT ?? 4000);
}
void bootstrap();

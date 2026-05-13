import path from 'node:path';
import AutoLoad from '@fastify/autoload';
import swagger from '@fastify/swagger';
import swaggerUI from '@fastify/swagger-ui';
import cors from '@fastify/cors';
import { errorHandler } from './lib/error-handler';
const app = async (fastify, opts) => {
    // Register error handler
    fastify.setErrorHandler(errorHandler);
    // Register CORS FIRST
    await fastify.register(cors, {
        origin: true,
        credentials: true,
    });
    // Register Swagger
    fastify.register(swagger, {
        openapi: {
            openapi: '3.0.0',
            info: {
                title: 'FSM Platform API',
                description: 'Field Service Management Platform - Backend API Documentation',
                version: '1.0.0',
                contact: {
                    name: 'DSGNLAB',
                    url: 'https://dsgnlab.us',
                },
            },
            servers: [
                {
                    url: 'http://localhost:3000',
                    description: 'Development server',
                },
            ],
            tags: [
                { name: 'jobs', description: 'Job/Task management endpoints' },
                { name: 'clients', description: 'Client management endpoints' },
                { name: 'health', description: 'Health check endpoints' },
            ],
            components: {
                schemas: {
                    Job: {
                        type: 'object',
                        properties: {
                            id: { type: 'string', example: 'clxxx123456789' },
                            title: { type: 'string', example: 'Plumbing Repair' },
                            description: { type: 'string', example: 'Fix leaking kitchen sink' },
                            status: {
                                type: 'string',
                                enum: ['SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'],
                                example: 'SCHEDULED',
                            },
                            scheduledAt: { type: 'string', format: 'date-time' },
                            completedAt: { type: 'string', format: 'date-time', nullable: true },
                            address: { type: 'string', example: '123 Main St, San Francisco, CA' },
                            latitude: { type: 'number', example: 37.7749, nullable: true },
                            longitude: { type: 'number', example: -122.4194, nullable: true },
                            estimatedPrice: { type: 'number', example: 150.0, nullable: true },
                            finalPrice: { type: 'number', example: 175.0, nullable: true },
                            companyId: { type: 'string' },
                            clientId: { type: 'string' },
                            assignedToId: { type: 'string', nullable: true },
                            createdAt: { type: 'string', format: 'date-time' },
                            updatedAt: { type: 'string', format: 'date-time' },
                        },
                    },
                    Client: {
                        type: 'object',
                        properties: {
                            id: { type: 'string', example: 'clxxx123456789' },
                            name: { type: 'string', example: 'John Doe' },
                            email: { type: 'string', format: 'email', example: 'john@example.com', nullable: true },
                            phone: { type: 'string', example: '+1-555-1234' },
                            address: { type: 'string', example: '123 Main St', nullable: true },
                            companyId: { type: 'string' },
                            createdAt: { type: 'string', format: 'date-time' },
                            updatedAt: { type: 'string', format: 'date-time' },
                        },
                    },
                    Error: {
                        type: 'object',
                        properties: {
                            error: { type: 'string', example: 'Error message' },
                        },
                    },
                },
            },
        },
    });
    fastify.register(swaggerUI, {
        routePrefix: '/docs',
        uiConfig: {
            docExpansion: 'list',
            deepLinking: true,
        },
        staticCSP: true,
        transformStaticCSP: (header) => header,
    });
    // This loads all plugins defined in plugins
    // those should be support plugins that are reused
    // through your application
    await fastify.register(AutoLoad, {
        dir: path.join(__dirname, 'plugins'),
        options: Object.assign({}, opts)
    });
    // This loads all plugins defined in routes
    // define your routes in one of these
    await fastify.register(AutoLoad, {
        dir: path.join(__dirname, 'routes'),
        options: Object.assign({}, opts)
    });
};
export default app;
export { app };

const root = async (fastify, opts) => {
    fastify.get('/', {
        schema: {
            tags: ['health'],
            description: 'API root endpoint',
            response: {
                200: {
                    type: 'object',
                    properties: {
                        message: { type: 'string' },
                        version: { type: 'string' },
                        docs: { type: 'string' },
                        endpoints: {
                            type: 'object',
                            properties: {
                                jobs: { type: 'string' },
                                clients: { type: 'string' },
                            },
                        },
                    },
                },
            },
        },
    }, async function (request, reply) {
        return {
            message: 'FSM Platform API',
            version: '1.0.0',
            docs: '/docs',
            endpoints: {
                jobs: '/jobs',
                clients: '/clients',
            }
        };
    });
    fastify.get('/health', {
        schema: {
            tags: ['health'],
            description: 'Health check endpoint',
            response: {
                200: {
                    type: 'object',
                    properties: {
                        status: { type: 'string', example: 'ok' },
                        timestamp: { type: 'string', format: 'date-time' },
                    },
                },
            },
        },
    }, async function (request, reply) {
        return { status: 'ok', timestamp: new Date().toISOString() };
    });
};
export default root;

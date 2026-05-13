const root = async (fastify, opts) => {
    fastify.get('/', async function (request, reply) {
        return {
            message: 'FSM Platform API',
            version: '1.0.0',
            endpoints: {
                jobs: '/jobs',
                clients: '/clients',
                users: '/users'
            }
        };
    });
    fastify.get('/health', async function (request, reply) {
        return { status: 'ok', timestamp: new Date().toISOString() };
    });
};
export default root;

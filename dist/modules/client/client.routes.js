import { createClientSchema, updateClientSchema, clientParamsSchema, } from './client.types';
import { clientService } from './client.service';
const clientRoutes = async (fastify) => {
    // GET /clients - List all clients
    fastify.get('/clients', {
        schema: {
            tags: ['clients'],
            description: 'Get list of all clients',
            response: {
                200: {
                    type: 'object',
                    properties: {
                        data: {
                            type: 'array',
                            items: {
                                type: 'object',
                                properties: {
                                    id: { type: 'string' },
                                    name: { type: 'string' },
                                    email: { type: ['string', 'null'] },
                                    phone: { type: 'string' },
                                    address: { type: ['string', 'null'] },
                                    companyId: { type: 'string' },
                                    createdAt: { type: 'string' },
                                    updatedAt: { type: 'string' },
                                },
                            },
                        },
                    },
                },
                400: {
                    type: 'object',
                    properties: {
                        error: { type: 'string' },
                    },
                },
            },
        },
    }, async function (request, reply) {
        const result = await clientService.findAll();
        return result;
    });
    // GET /clients/:id - Get single client
    fastify.get('/clients/:id', {
        schema: {
            tags: ['clients'],
            description: 'Get a single client by ID with job history',
            params: {
                type: 'object',
                required: ['id'],
                properties: {
                    id: { type: 'string', description: 'Client ID' },
                },
            },
            response: {
                200: {
                    type: 'object',
                    properties: {
                        id: { type: 'string' },
                        name: { type: 'string' },
                        email: { type: ['string', 'null'] },
                        phone: { type: 'string' },
                        address: { type: ['string', 'null'] },
                        companyId: { type: 'string' },
                        createdAt: { type: 'string' },
                        updatedAt: { type: 'string' },
                    },
                },
                404: {
                    type: 'object',
                    properties: {
                        error: { type: 'string' },
                    },
                },
            },
        },
    }, async function (request, reply) {
        const { id } = clientParamsSchema.parse(request.params);
        const client = await clientService.findById(id);
        return client;
    });
    // POST /clients - Create new client
    fastify.post('/clients', {
        schema: {
            tags: ['clients'],
            description: 'Create a new client',
            body: {
                type: 'object',
                required: ['name', 'phone', 'companyId'],
                properties: {
                    name: { type: 'string', description: 'Client name' },
                    email: { type: 'string', format: 'email', description: 'Client email' },
                    phone: { type: 'string', description: 'Client phone' },
                    address: { type: 'string', description: 'Client address' },
                    companyId: { type: 'string', description: 'Company ID' },
                },
            },
            response: {
                201: {
                    type: 'object',
                    properties: {
                        id: { type: 'string' },
                        name: { type: 'string' },
                        email: { type: ['string', 'null'] },
                        phone: { type: 'string' },
                        address: { type: ['string', 'null'] },
                        companyId: { type: 'string' },
                        createdAt: { type: 'string' },
                        updatedAt: { type: 'string' },
                    },
                },
            },
        },
    }, async function (request, reply) {
        const data = createClientSchema.parse(request.body);
        const client = await clientService.create(data);
        return reply.code(201).send(client);
    });
    // PATCH /clients/:id - Update client
    fastify.patch('/clients/:id', {
        schema: {
            tags: ['clients'],
            description: 'Update a client',
            params: {
                type: 'object',
                required: ['id'],
                properties: {
                    id: { type: 'string', description: 'Client ID' },
                },
            },
            body: {
                type: 'object',
                properties: {
                    name: { type: 'string', description: 'Client name' },
                    email: { type: 'string', format: 'email', description: 'Client email' },
                    phone: { type: 'string', description: 'Client phone' },
                    address: { type: 'string', description: 'Client address' },
                },
            },
            response: {
                200: {
                    type: 'object',
                    properties: {
                        id: { type: 'string' },
                        name: { type: 'string' },
                        email: { type: ['string', 'null'] },
                        phone: { type: 'string' },
                        address: { type: ['string', 'null'] },
                        companyId: { type: 'string' },
                        updatedAt: { type: 'string' },
                    },
                },
            },
        },
    }, async function (request, reply) {
        const { id } = clientParamsSchema.parse(request.params);
        const data = updateClientSchema.parse(request.body);
        const client = await clientService.update(id, data);
        return client;
    });
    // DELETE /clients/:id - Delete client
    fastify.delete('/clients/:id', {
        schema: {
            tags: ['clients'],
            description: 'Delete a client',
            params: {
                type: 'object',
                required: ['id'],
                properties: {
                    id: { type: 'string', description: 'Client ID' },
                },
            },
            response: {
                204: {
                    description: 'Successfully deleted',
                    type: 'null',
                },
            },
        },
    }, async function (request, reply) {
        const { id } = clientParamsSchema.parse(request.params);
        await clientService.delete(id);
        return reply.code(204).send();
    });
};
export default clientRoutes;

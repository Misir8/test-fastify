import { prisma } from '../lib/prisma';
import { createClientSchema, updateClientSchema, clientParamsSchema, } from '../schemas/client.schema';
const clients = async (fastify, opts) => {
    // GET /clients - List all clients
    fastify.get('/clients', async function (request, reply) {
        try {
            const clients = await prisma.client.findMany({
                include: {
                    company: { select: { id: true, name: true } },
                    _count: { select: { jobs: true } },
                },
                orderBy: { createdAt: 'desc' },
            });
            return { data: clients };
        }
        catch (error) {
            if (error instanceof Error) {
                reply.code(400).send({ error: error.message });
            }
            throw error;
        }
    });
    // GET /clients/:id - Get single client
    fastify.get('/clients/:id', {
        schema: {
            params: {
                type: 'object',
                required: ['id'],
                properties: {
                    id: { type: 'string' },
                },
            },
        },
    }, async function (request, reply) {
        try {
            const { id } = clientParamsSchema.parse(request.params);
            const client = await prisma.client.findUnique({
                where: { id },
                include: {
                    company: { select: { id: true, name: true } },
                    jobs: {
                        select: {
                            id: true,
                            title: true,
                            status: true,
                            scheduledAt: true,
                        },
                        orderBy: { scheduledAt: 'desc' },
                        take: 10,
                    },
                },
            });
            if (!client) {
                return reply.code(404).send({ error: 'Client not found' });
            }
            return client;
        }
        catch (error) {
            if (error instanceof Error) {
                reply.code(400).send({ error: error.message });
            }
            throw error;
        }
    });
    // POST /clients - Create new client
    fastify.post('/clients', {
        schema: {
            body: {
                type: 'object',
                required: ['name', 'phone', 'companyId'],
                properties: {
                    name: { type: 'string' },
                    email: { type: 'string', format: 'email' },
                    phone: { type: 'string' },
                    address: { type: 'string' },
                    companyId: { type: 'string' },
                },
            },
        },
    }, async function (request, reply) {
        try {
            const data = createClientSchema.parse(request.body);
            const client = await prisma.client.create({
                data,
                include: {
                    company: { select: { id: true, name: true } },
                },
            });
            return reply.code(201).send(client);
        }
        catch (error) {
            if (error instanceof Error) {
                reply.code(400).send({ error: error.message });
            }
            throw error;
        }
    });
    // PATCH /clients/:id - Update client
    fastify.patch('/clients/:id', {
        schema: {
            params: {
                type: 'object',
                required: ['id'],
                properties: {
                    id: { type: 'string' },
                },
            },
            body: {
                type: 'object',
                properties: {
                    name: { type: 'string' },
                    email: { type: 'string', format: 'email' },
                    phone: { type: 'string' },
                    address: { type: 'string' },
                },
            },
        },
    }, async function (request, reply) {
        try {
            const { id } = clientParamsSchema.parse(request.params);
            const data = updateClientSchema.parse(request.body);
            const client = await prisma.client.update({
                where: { id },
                data,
                include: {
                    company: { select: { id: true, name: true } },
                },
            });
            return client;
        }
        catch (error) {
            if (error instanceof Error) {
                reply.code(400).send({ error: error.message });
            }
            throw error;
        }
    });
    // DELETE /clients/:id - Delete client
    fastify.delete('/clients/:id', {
        schema: {
            params: {
                type: 'object',
                required: ['id'],
                properties: {
                    id: { type: 'string' },
                },
            },
        },
    }, async function (request, reply) {
        try {
            const { id } = clientParamsSchema.parse(request.params);
            await prisma.client.delete({
                where: { id },
            });
            return reply.code(204).send();
        }
        catch (error) {
            if (error instanceof Error) {
                reply.code(400).send({ error: error.message });
            }
            throw error;
        }
    });
};
export default clients;

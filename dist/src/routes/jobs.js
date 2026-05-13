import { prisma } from '../lib/prisma';
import { createJobSchema, updateJobSchema, jobParamsSchema, jobQuerySchema, } from '../schemas/job.schema';
const jobs = async (fastify, opts) => {
    // GET /jobs - List all jobs with filters
    fastify.get('/jobs', {
        schema: {
            querystring: {
                type: 'object',
                properties: {
                    status: { type: 'string', enum: ['SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'] },
                    assignedToId: { type: 'string' },
                    clientId: { type: 'string' },
                    limit: { type: 'string' },
                    offset: { type: 'string' },
                },
            },
        },
    }, async function (request, reply) {
        try {
            const query = jobQuerySchema.parse(request.query);
            const where = {};
            if (query.status)
                where.status = query.status;
            if (query.assignedToId)
                where.assignedToId = query.assignedToId;
            if (query.clientId)
                where.clientId = query.clientId;
            const [jobs, total] = await Promise.all([
                prisma.job.findMany({
                    where,
                    include: {
                        client: { select: { id: true, name: true, phone: true } },
                        assignedTo: { select: { id: true, name: true, email: true } },
                        company: { select: { id: true, name: true } },
                    },
                    take: query.limit || 20,
                    skip: query.offset || 0,
                    orderBy: { scheduledAt: 'asc' },
                }),
                prisma.job.count({ where }),
            ]);
            return {
                data: jobs,
                meta: {
                    total,
                    limit: query.limit || 20,
                    offset: query.offset || 0,
                },
            };
        }
        catch (error) {
            if (error instanceof Error) {
                reply.code(400).send({ error: error.message });
            }
            throw error;
        }
    });
    // GET /jobs/:id - Get single job
    fastify.get('/jobs/:id', {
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
            const { id } = jobParamsSchema.parse(request.params);
            const job = await prisma.job.findUnique({
                where: { id },
                include: {
                    client: true,
                    assignedTo: { select: { id: true, name: true, email: true, phone: true } },
                    company: { select: { id: true, name: true } },
                },
            });
            if (!job) {
                return reply.code(404).send({ error: 'Job not found' });
            }
            return job;
        }
        catch (error) {
            if (error instanceof Error) {
                reply.code(400).send({ error: error.message });
            }
            throw error;
        }
    });
    // POST /jobs - Create new job
    fastify.post('/jobs', {
        schema: {
            body: {
                type: 'object',
                required: ['title', 'scheduledAt', 'address', 'clientId'],
                properties: {
                    title: { type: 'string' },
                    description: { type: 'string' },
                    scheduledAt: { type: 'string', format: 'date-time' },
                    address: { type: 'string' },
                    latitude: { type: 'number' },
                    longitude: { type: 'number' },
                    estimatedPrice: { type: 'number' },
                    clientId: { type: 'string' },
                    assignedToId: { type: 'string' },
                },
            },
        },
    }, async function (request, reply) {
        try {
            const data = createJobSchema.parse(request.body);
            // In real app, get companyId from authenticated user context
            // For demo, we'll need to get it from the client
            const client = await prisma.client.findUnique({
                where: { id: data.clientId },
                select: { companyId: true },
            });
            if (!client) {
                return reply.code(404).send({ error: 'Client not found' });
            }
            const job = await prisma.job.create({
                data: {
                    ...data,
                    scheduledAt: new Date(data.scheduledAt),
                    companyId: client.companyId,
                },
                include: {
                    client: { select: { id: true, name: true, phone: true } },
                    assignedTo: { select: { id: true, name: true, email: true } },
                },
            });
            return reply.code(201).send(job);
        }
        catch (error) {
            if (error instanceof Error) {
                reply.code(400).send({ error: error.message });
            }
            throw error;
        }
    });
    // PATCH /jobs/:id - Update job
    fastify.patch('/jobs/:id', {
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
                    title: { type: 'string' },
                    description: { type: 'string' },
                    status: { type: 'string', enum: ['SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'] },
                    scheduledAt: { type: 'string', format: 'date-time' },
                    address: { type: 'string' },
                    latitude: { type: 'number' },
                    longitude: { type: 'number' },
                    estimatedPrice: { type: 'number' },
                    finalPrice: { type: 'number' },
                    assignedToId: { type: 'string' },
                    completedAt: { type: 'string', format: 'date-time' },
                },
            },
        },
    }, async function (request, reply) {
        try {
            const { id } = jobParamsSchema.parse(request.params);
            const data = updateJobSchema.parse(request.body);
            const updateData = { ...data };
            if (data.scheduledAt)
                updateData.scheduledAt = new Date(data.scheduledAt);
            if (data.completedAt)
                updateData.completedAt = new Date(data.completedAt);
            const job = await prisma.job.update({
                where: { id },
                data: updateData,
                include: {
                    client: { select: { id: true, name: true, phone: true } },
                    assignedTo: { select: { id: true, name: true, email: true } },
                },
            });
            return job;
        }
        catch (error) {
            if (error instanceof Error) {
                reply.code(400).send({ error: error.message });
            }
            throw error;
        }
    });
    // DELETE /jobs/:id - Delete job
    fastify.delete('/jobs/:id', {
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
            const { id } = jobParamsSchema.parse(request.params);
            await prisma.job.delete({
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
export default jobs;

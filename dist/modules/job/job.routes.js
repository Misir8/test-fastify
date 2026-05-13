import { error404Schema, validationErrorResponseSchema } from '../../lib/schemas/error.schema';
import { createJobSchema, updateJobSchema, jobParamsSchema, jobQuerySchema, } from './job.types';
import { jobService } from './job.service';
const jobRoutes = async (fastify) => {
    // GET /jobs - List all jobs with filters
    fastify.get('/jobs', {
        schema: {
            tags: ['jobs'],
            description: 'Get list of jobs with optional filters',
            querystring: {
                type: 'object',
                properties: {
                    status: {
                        type: 'string',
                        enum: ['SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'],
                        description: 'Filter by job status',
                    },
                    assignedToId: { type: 'string', description: 'Filter by assigned worker ID' },
                    clientId: { type: 'string', description: 'Filter by client ID' },
                    limit: { type: 'string', description: 'Number of records to return (max 100)', default: '20' },
                    offset: { type: 'string', description: 'Number of records to skip', default: '0' },
                },
            },
            response: {
                200: {
                    description: 'Successful response',
                    type: 'object',
                    properties: {
                        data: {
                            type: 'array',
                            items: {
                                type: 'object',
                                properties: {
                                    id: { type: 'string' },
                                    title: { type: 'string' },
                                    description: { type: ['string', 'null'] },
                                    status: { type: 'string', enum: ['SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'] },
                                    scheduledAt: { type: 'string', format: 'date-time' },
                                    completedAt: { type: ['string', 'null'], format: 'date-time' },
                                    address: { type: 'string' },
                                    latitude: { type: ['number', 'null'] },
                                    longitude: { type: ['number', 'null'] },
                                    estimatedPrice: { type: ['number', 'null'] },
                                    finalPrice: { type: ['number', 'null'] },
                                    companyId: { type: 'string' },
                                    clientId: { type: 'string' },
                                    assignedToId: { type: ['string', 'null'] },
                                    createdAt: { type: 'string', format: 'date-time' },
                                    updatedAt: { type: 'string', format: 'date-time' },
                                },
                            },
                        },
                        meta: {
                            type: 'object',
                            properties: {
                                total: { type: 'number' },
                                limit: { type: 'number' },
                                offset: { type: 'number' },
                            },
                        },
                    },
                },
            },
        },
    }, async function (request, reply) {
        const query = jobQuerySchema.parse(request.query);
        const result = await jobService.findAll(query);
        return result;
    });
    // GET /jobs/:id - Get single job
    fastify.get('/jobs/:id', {
        schema: {
            tags: ['jobs'],
            description: 'Get a single job by ID',
            params: {
                type: 'object',
                required: ['id'],
                properties: {
                    id: { type: 'string', description: 'Job ID' },
                },
            },
            response: {
                200: {
                    type: 'object',
                    properties: {
                        id: { type: 'string' },
                        title: { type: 'string' },
                        description: { type: ['string', 'null'] },
                        status: { type: 'string' },
                        scheduledAt: { type: 'string' },
                        completedAt: { type: ['string', 'null'] },
                        address: { type: 'string' },
                        latitude: { type: ['number', 'null'] },
                        longitude: { type: ['number', 'null'] },
                        estimatedPrice: { type: ['number', 'null'] },
                        finalPrice: { type: ['number', 'null'] },
                        companyId: { type: 'string' },
                        clientId: { type: 'string' },
                        assignedToId: { type: ['string', 'null'] },
                        createdAt: { type: 'string' },
                        updatedAt: { type: 'string' },
                    },
                },
                404: error404Schema,
            },
        },
    }, async function (request, reply) {
        const { id } = jobParamsSchema.parse(request.params);
        const job = await jobService.findById(id);
        return job;
    });
    // POST /jobs - Create new job
    fastify.post('/jobs', {
        schema: {
            tags: ['jobs'],
            description: 'Create a new job',
            body: {
                type: 'object',
                required: ['title', 'scheduledAt', 'address', 'clientId'],
                properties: {
                    title: { type: 'string', description: 'Job title' },
                    description: { type: 'string', description: 'Job description' },
                    scheduledAt: { type: 'string', format: 'date-time', description: 'Scheduled date and time' },
                    address: { type: 'string', description: 'Job address' },
                    latitude: { type: 'number', description: 'Latitude coordinate' },
                    longitude: { type: 'number', description: 'Longitude coordinate' },
                    estimatedPrice: { type: 'number', description: 'Estimated price' },
                    clientId: { type: 'string', description: 'Client ID' },
                    assignedToId: { type: 'string', description: 'Assigned worker ID' },
                },
            },
            response: {
                201: {
                    type: 'object',
                    properties: {
                        id: { type: 'string' },
                        title: { type: 'string' },
                        description: { type: ['string', 'null'] },
                        status: { type: 'string' },
                        scheduledAt: { type: 'string' },
                        address: { type: 'string' },
                        companyId: { type: 'string' },
                        clientId: { type: 'string' },
                        createdAt: { type: 'string' },
                        updatedAt: { type: 'string' },
                    },
                },
                404: error404Schema,
                400: validationErrorResponseSchema,
            },
        },
    }, async function (request, reply) {
        const data = createJobSchema.parse(request.body);
        const job = await jobService.create(data);
        return reply.code(201).send(job);
    });
    // PATCH /jobs/:id - Update job
    fastify.patch('/jobs/:id', {
        schema: {
            tags: ['jobs'],
            description: 'Update a job',
            params: {
                type: 'object',
                required: ['id'],
                properties: {
                    id: { type: 'string', description: 'Job ID' },
                },
            },
            body: {
                type: 'object',
                properties: {
                    title: { type: 'string', description: 'Job title' },
                    description: { type: 'string', description: 'Job description' },
                    status: {
                        type: 'string',
                        enum: ['SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'],
                        description: 'Job status',
                    },
                    scheduledAt: { type: 'string', format: 'date-time', description: 'Scheduled date and time' },
                    address: { type: 'string', description: 'Job address' },
                    latitude: { type: 'number', description: 'Latitude coordinate' },
                    longitude: { type: 'number', description: 'Longitude coordinate' },
                    estimatedPrice: { type: 'number', description: 'Estimated price' },
                    finalPrice: { type: 'number', description: 'Final price' },
                    assignedToId: { type: 'string', description: 'Assigned worker ID' },
                    completedAt: { type: 'string', format: 'date-time', description: 'Completion date and time' },
                },
            },
            response: {
                200: {
                    type: 'object',
                    properties: {
                        id: { type: 'string' },
                        title: { type: 'string' },
                        status: { type: 'string' },
                        scheduledAt: { type: 'string' },
                        updatedAt: { type: 'string' },
                    },
                },
            },
        },
    }, async function (request, reply) {
        const { id } = jobParamsSchema.parse(request.params);
        const data = updateJobSchema.parse(request.body);
        const job = await jobService.update(id, data);
        return job;
    });
    // DELETE /jobs/:id - Delete job
    fastify.delete('/jobs/:id', {
        schema: {
            tags: ['jobs'],
            description: 'Delete a job',
            params: {
                type: 'object',
                required: ['id'],
                properties: {
                    id: { type: 'string', description: 'Job ID' },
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
        const { id } = jobParamsSchema.parse(request.params);
        await jobService.delete(id);
        return reply.code(204).send();
    });
};
export default jobRoutes;

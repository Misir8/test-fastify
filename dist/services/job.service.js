import { prisma } from '../lib/prisma';
import { toJobResponseDto, } from '../dtos/job.dto';
export class JobService {
    async findAll(query) {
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
            data: jobs.map(toJobResponseDto),
            meta: {
                total,
                limit: query.limit || 20,
                offset: query.offset || 0,
            },
        };
    }
    async findById(id) {
        const job = await prisma.job.findUnique({
            where: { id },
            include: {
                client: true,
                assignedTo: { select: { id: true, name: true, email: true, phone: true } },
                company: { select: { id: true, name: true } },
            },
        });
        if (!job)
            return null;
        return toJobResponseDto(job);
    }
    async create(data) {
        // Get company ID from client
        const client = await prisma.client.findUnique({
            where: { id: data.clientId },
            select: { companyId: true },
        });
        if (!client) {
            throw new Error('Client not found');
        }
        const job = await prisma.job.create({
            data: {
                title: data.title,
                description: data.description,
                scheduledAt: new Date(data.scheduledAt),
                address: data.address,
                latitude: data.latitude,
                longitude: data.longitude,
                estimatedPrice: data.estimatedPrice,
                companyId: client.companyId,
                clientId: data.clientId,
                assignedToId: data.assignedToId,
            },
            include: {
                client: { select: { id: true, name: true, phone: true } },
                assignedTo: { select: { id: true, name: true, email: true } },
                company: { select: { id: true, name: true } },
            },
        });
        return toJobResponseDto(job);
    }
    async update(id, data) {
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
                company: { select: { id: true, name: true } },
            },
        });
        return toJobResponseDto(job);
    }
    async delete(id) {
        await prisma.job.delete({
            where: { id },
        });
    }
}
// Singleton instance
export const jobService = new JobService();

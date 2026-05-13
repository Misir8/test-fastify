import { z } from 'zod';
// ============================================
// Validation Schemas (Zod)
// ============================================
export const JobStatus = z.enum(['SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED']);
export const createJobSchema = z.object({
    title: z.string().min(1, 'Title is required'),
    description: z.string().optional(),
    scheduledAt: z.string().datetime(),
    address: z.string().min(1, 'Address is required'),
    latitude: z.number().optional(),
    longitude: z.number().optional(),
    estimatedPrice: z.number().positive().optional(),
    clientId: z.string().min(1, 'Client ID is required'),
    assignedToId: z.string().min(1).optional(),
});
export const updateJobSchema = z.object({
    title: z.string().min(1).optional(),
    description: z.string().optional(),
    status: JobStatus.optional(),
    scheduledAt: z.string().datetime().optional(),
    address: z.string().min(1).optional(),
    latitude: z.number().optional(),
    longitude: z.number().optional(),
    estimatedPrice: z.number().positive().optional(),
    finalPrice: z.number().positive().optional(),
    assignedToId: z.string().min(1).optional(),
    completedAt: z.string().datetime().optional(),
});
export const jobParamsSchema = z.object({
    id: z.string().min(1),
});
export const jobQuerySchema = z.object({
    status: JobStatus.optional(),
    assignedToId: z.string().min(1).optional(),
    clientId: z.string().min(1).optional(),
    limit: z.string().transform(Number).pipe(z.number().positive().max(100)).optional(),
    offset: z.string().transform(Number).pipe(z.number().nonnegative()).optional(),
});
// ============================================
// Mappers
// ============================================
export function toJobResponseDto(job) {
    return {
        id: job.id,
        title: job.title,
        description: job.description,
        status: job.status,
        scheduledAt: job.scheduledAt,
        completedAt: job.completedAt,
        address: job.address,
        latitude: job.latitude,
        longitude: job.longitude,
        estimatedPrice: job.estimatedPrice,
        finalPrice: job.finalPrice,
        companyId: job.companyId,
        clientId: job.clientId,
        assignedToId: job.assignedToId,
        createdAt: job.createdAt,
        updatedAt: job.updatedAt,
        client: job.client,
        assignedTo: job.assignedTo,
        company: job.company,
    };
}

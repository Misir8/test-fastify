import { z } from 'zod';
export const JobStatus = z.enum(['SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED']);
export const createJobSchema = z.object({
    title: z.string().min(1, 'Title is required'),
    description: z.string().optional(),
    scheduledAt: z.string().datetime(),
    address: z.string().min(1, 'Address is required'),
    latitude: z.number().optional(),
    longitude: z.number().optional(),
    estimatedPrice: z.number().positive().optional(),
    clientId: z.string().cuid(),
    assignedToId: z.string().cuid().optional(),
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
    assignedToId: z.string().cuid().optional(),
    completedAt: z.string().datetime().optional(),
});
export const jobParamsSchema = z.object({
    id: z.string().cuid(),
});
export const jobQuerySchema = z.object({
    status: JobStatus.optional(),
    assignedToId: z.string().cuid().optional(),
    clientId: z.string().cuid().optional(),
    limit: z.string().transform(Number).pipe(z.number().positive().max(100)).optional(),
    offset: z.string().transform(Number).pipe(z.number().nonnegative()).optional(),
});

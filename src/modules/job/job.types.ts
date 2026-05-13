import { z } from 'zod';
import { Job, Client, User, Company } from '@prisma/client';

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
// DTOs (Generated from Zod)
// ============================================

export type CreateJobDto = z.infer<typeof createJobSchema>;
export type UpdateJobDto = z.infer<typeof updateJobSchema>;
export type JobParams = z.infer<typeof jobParamsSchema>;
export type JobQuery = z.infer<typeof jobQuerySchema>;

// ============================================
// Response DTOs (Custom)
// ============================================

export interface JobResponseDto {
  id: string;
  title: string;
  description: string | null;
  status: string;
  scheduledAt: Date;
  completedAt: Date | null;
  address: string;
  latitude: number | null;
  longitude: number | null;
  estimatedPrice: number | null;
  finalPrice: number | null;
  companyId: string;
  clientId: string;
  assignedToId: string | null;
  createdAt: Date;
  updatedAt: Date;
  client?: {
    id: string;
    name: string;
    phone: string;
  };
  assignedTo?: {
    id: string;
    name: string;
    email: string;
  } | null;
  company?: {
    id: string;
    name: string;
  };
}

export interface JobListResponseDto {
  data: JobResponseDto[];
  meta: {
    total: number;
    limit: number;
    offset: number;
  };
}

// ============================================
// Mappers
// ============================================

export function toJobResponseDto(
  job: Job & {
    client?: Pick<Client, 'id' | 'name' | 'phone'>;
    assignedTo?: Pick<User, 'id' | 'name' | 'email'> | null;
    company?: Pick<Company, 'id' | 'name'>;
  }
): JobResponseDto {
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

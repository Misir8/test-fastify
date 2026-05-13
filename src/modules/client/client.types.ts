import { z } from 'zod';
import { Client, Company } from '@prisma/client';

// ============================================
// Validation Schemas (Zod)
// ============================================

export const createClientSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email().optional(),
  phone: z.string().min(1, 'Phone is required'),
  address: z.string().optional(),
  companyId: z.string().min(1, 'Company ID is required'),
});

export const updateClientSchema = z.object({
  name: z.string().min(1).optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
});

export const clientParamsSchema = z.object({
  id: z.string().min(1),
});

// ============================================
// DTOs (Generated from Zod)
// ============================================

export type CreateClientDto = z.infer<typeof createClientSchema>;
export type UpdateClientDto = z.infer<typeof updateClientSchema>;
export type ClientParams = z.infer<typeof clientParamsSchema>;

// ============================================
// Response DTOs (Custom)
// ============================================

export interface ClientResponseDto {
  id: string;
  name: string;
  email: string | null;
  phone: string;
  address: string | null;
  companyId: string;
  createdAt: Date;
  updatedAt: Date;
  company?: {
    id: string;
    name: string;
  };
  jobs?: Array<{
    id: string;
    title: string;
    status: string;
    scheduledAt: Date;
  }>;
  _count?: {
    jobs: number;
  };
}

export interface ClientListResponseDto {
  data: ClientResponseDto[];
}

// ============================================
// Mappers
// ============================================

export function toClientResponseDto(
  client: Client & {
    company?: Pick<Company, 'id' | 'name'>;
    jobs?: Array<{
      id: string;
      title: string;
      status: string;
      scheduledAt: Date;
    }>;
    _count?: {
      jobs: number;
    };
  }
): ClientResponseDto {
  return {
    id: client.id,
    name: client.name,
    email: client.email,
    phone: client.phone,
    address: client.address,
    companyId: client.companyId,
    createdAt: client.createdAt,
    updatedAt: client.updatedAt,
    company: client.company,
    jobs: client.jobs,
    _count: client._count,
  };
}

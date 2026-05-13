import { z } from 'zod';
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
// Mappers
// ============================================
export function toClientResponseDto(client) {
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

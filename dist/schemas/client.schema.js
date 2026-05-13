import { z } from 'zod';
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

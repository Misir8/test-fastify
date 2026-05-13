import { prisma } from '../../lib/prisma';
import { NotFoundException } from '../../lib/http-exceptions';
import { CLIENT_ERRORS } from '../../lib/constants/errors';
import { toClientResponseDto, } from './client.types';
export class ClientService {
    async findAll() {
        const clients = await prisma.client.findMany({
            include: {
                company: { select: { id: true, name: true } },
                _count: { select: { jobs: true } },
            },
            orderBy: { createdAt: 'desc' },
        });
        return {
            data: clients.map(toClientResponseDto),
        };
    }
    async findById(id) {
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
            throw new NotFoundException(CLIENT_ERRORS.CLIENT_NOT_FOUND, { id });
        }
        return toClientResponseDto(client);
    }
    async create(data) {
        // Validate company exists
        const company = await prisma.company.findUnique({
            where: { id: data.companyId },
        });
        if (!company) {
            throw new NotFoundException(CLIENT_ERRORS.CLIENT_COMPANY_NOT_FOUND, { companyId: data.companyId });
        }
        const client = await prisma.client.create({
            data,
            include: {
                company: { select: { id: true, name: true } },
            },
        });
        return toClientResponseDto(client);
    }
    async update(id, data) {
        // Check if client exists
        const existingClient = await prisma.client.findUnique({ where: { id } });
        if (!existingClient) {
            throw new NotFoundException(CLIENT_ERRORS.CLIENT_NOT_FOUND, { id });
        }
        const client = await prisma.client.update({
            where: { id },
            data,
            include: {
                company: { select: { id: true, name: true } },
            },
        });
        return toClientResponseDto(client);
    }
    async delete(id) {
        // Check if client exists
        const existingClient = await prisma.client.findUnique({ where: { id } });
        if (!existingClient) {
            throw new NotFoundException(CLIENT_ERRORS.CLIENT_NOT_FOUND, { id });
        }
        await prisma.client.delete({
            where: { id },
        });
    }
}
// Singleton instance
export const clientService = new ClientService();

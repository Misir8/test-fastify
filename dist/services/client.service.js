import { prisma } from '../lib/prisma';
import { toClientResponseDto, } from '../dtos/client.dto';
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
        if (!client)
            return null;
        return toClientResponseDto(client);
    }
    async create(data) {
        const client = await prisma.client.create({
            data,
            include: {
                company: { select: { id: true, name: true } },
            },
        });
        return toClientResponseDto(client);
    }
    async update(id, data) {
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
        await prisma.client.delete({
            where: { id },
        });
    }
}
// Singleton instance
export const clientService = new ClientService();

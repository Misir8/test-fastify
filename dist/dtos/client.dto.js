// Mappers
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

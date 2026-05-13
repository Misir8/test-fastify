// Mappers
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

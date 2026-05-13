/**
 * Common error response schemas for Swagger/OpenAPI
 */
export const errorResponseSchema = {
    type: 'object',
    properties: {
        error: { type: 'string', description: 'Error type (e.g., "Not Found", "Bad Request")' },
        message: { type: 'string', description: 'Error code constant (e.g., "JOB_NOT_FOUND")' },
        statusCode: { type: 'number', description: 'HTTP status code' },
        details: {
            type: 'object',
            description: 'Additional error context',
            additionalProperties: true,
        },
    },
    required: ['error', 'message', 'statusCode'],
};
export const validationErrorResponseSchema = {
    type: 'object',
    properties: {
        error: { type: 'string', example: 'Validation Error' },
        message: { type: 'string', example: 'Request validation failed' },
        statusCode: { type: 'number', example: 400 },
        details: {
            type: 'array',
            items: {
                type: 'object',
                properties: {
                    field: { type: 'string', description: 'Field name' },
                    message: { type: 'string', description: 'Validation error message' },
                    code: { type: 'string', description: 'Error code' },
                },
            },
        },
    },
    required: ['error', 'message', 'statusCode', 'details'],
};
// Convenience schemas for common status codes
export const error400Schema = {
    ...errorResponseSchema,
    example: {
        error: 'Bad Request',
        message: 'VALIDATION_FAILED',
        statusCode: 400,
        details: {},
    },
};
export const error404Schema = {
    ...errorResponseSchema,
    example: {
        error: 'Not Found',
        message: 'RESOURCE_NOT_FOUND',
        statusCode: 404,
        details: { id: 'example-id' },
    },
};
export const error409Schema = {
    ...errorResponseSchema,
    example: {
        error: 'Conflict',
        message: 'RESOURCE_ALREADY_EXISTS',
        statusCode: 409,
        details: {},
    },
};
export const error500Schema = {
    ...errorResponseSchema,
    example: {
        error: 'Internal Server Error',
        message: 'INTERNAL_SERVER_ERROR',
        statusCode: 500,
    },
};

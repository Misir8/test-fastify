import { ZodError } from 'zod';
import chalk from 'chalk';
import { HttpException } from './http-exceptions';
export async function errorHandler(error, request, reply) {
    const method = chalk.bold(request.method);
    const url = chalk.gray(request.url);
    // Handle custom HTTP exceptions
    if (error instanceof HttpException || (error.error && error.statusCode && error.details !== undefined)) {
        const emoji = error.statusCode >= 500 ? '💥' : '⚠️';
        const logMessage = `${emoji} ${method} ${url} - ${chalk.yellow(error.message)}`;
        if (error.statusCode >= 500) {
            request.log.error(logMessage);
        }
        else {
            request.log.warn(logMessage);
        }
        const response = {
            error: error.error,
            message: error.message,
            statusCode: error.statusCode,
            ...(error.details && { details: error.details }),
        };
        // Remove any response schema validation for error responses
        reply.removeHeader('content-type');
        reply.type('application/json');
        return reply.status(error.statusCode).send(response);
    }
    // Handle Zod validation errors
    if (error instanceof ZodError) {
        const formattedErrors = error.issues.map((err) => ({
            field: err.path.join('.'),
            message: err.message,
            code: err.code,
        }));
        request.log.warn(`⚠️  ${method} ${url} - ${chalk.yellow('Validation failed')}`);
        return reply.status(400).send({
            error: 'Validation Error',
            message: 'Request validation failed',
            statusCode: 400,
            details: formattedErrors,
        });
    }
    // Handle Prisma errors
    if (error.name === 'PrismaClientKnownRequestError') {
        const prismaError = error;
        // Unique constraint violation
        if (prismaError.code === 'P2002') {
            request.log.warn(`⚠️  ${method} ${url} - ${chalk.yellow('Duplicate record')}`);
            return reply.status(409).send({
                error: 'Conflict',
                message: 'A record with this value already exists',
                statusCode: 409,
                details: {
                    fields: prismaError.meta?.target,
                },
            });
        }
        // Record not found
        if (prismaError.code === 'P2025') {
            request.log.warn(`⚠️  ${method} ${url} - ${chalk.yellow('Record not found')}`);
            return reply.status(404).send({
                error: 'Not Found',
                message: 'The requested record was not found',
                statusCode: 404,
            });
        }
        // Foreign key constraint violation
        if (prismaError.code === 'P2003') {
            request.log.warn(`⚠️  ${method} ${url} - ${chalk.yellow('Invalid reference')}`);
            return reply.status(400).send({
                error: 'Bad Request',
                message: 'Invalid reference to related record',
                statusCode: 400,
                details: {
                    field: prismaError.meta?.field_name,
                },
            });
        }
        // Other Prisma errors
        request.log.error(`💥 ${method} ${url} - ${chalk.red(`Database error: ${prismaError.code}`)}`);
    }
    // Handle Fastify validation errors
    if (error.validation) {
        request.log.warn(`⚠️  ${method} ${url} - ${chalk.yellow('Validation failed')}`);
        return reply.status(400).send({
            error: 'Validation Error',
            message: error.message,
            statusCode: 400,
            details: error.validation,
        });
    }
    // Handle 404 Not Found
    if (error.statusCode === 404) {
        request.log.warn(`⚠️  ${method} ${url} - ${chalk.yellow('Not found')}`);
        return reply.status(404).send({
            error: 'Not Found',
            message: 'The requested resource was not found',
            statusCode: 404,
        });
    }
    // Default error response
    const statusCode = error.statusCode || 500;
    const message = statusCode === 500
        ? 'Internal Server Error'
        : error.message;
    if (statusCode === 500) {
        request.log.error(`💥 ${method} ${url} - ${chalk.red(error.message)}`);
    }
    else {
        request.log.warn(`⚠️  ${method} ${url} - ${chalk.yellow(error.message)}`);
    }
    return reply.status(statusCode).send({
        error: error.name || 'Error',
        message,
        statusCode,
    });
}

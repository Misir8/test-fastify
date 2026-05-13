/**
 * Custom HTTP Exceptions (NestJS-style)
 *
 * Usage:
 * throw new NotFoundException(JOB_ERRORS.JOB_NOT_FOUND, { id: '123' });
 *
 * Response:
 * {
 *   "error": "Not Found",
 *   "message": "JOB_NOT_FOUND",
 *   "statusCode": 404,
 *   "details": { "id": "123" }
 * }
 */
export class HttpException extends Error {
    message;
    statusCode;
    error;
    details;
    constructor(message, // Error code (e.g., "JOB_NOT_FOUND")
    statusCode, // HTTP status code
    error, // Human-readable error type
    details // Additional context
    ) {
        super(message);
        this.message = message;
        this.statusCode = statusCode;
        this.error = error;
        this.details = details;
        this.name = this.constructor.name;
        Error.captureStackTrace(this, this.constructor);
    }
    toJSON() {
        return {
            error: this.error,
            message: this.message,
            statusCode: this.statusCode,
            ...(this.details && { details: this.details }),
        };
    }
}
// 4xx Client Errors
export class BadRequestException extends HttpException {
    constructor(message = 'Bad Request', details) {
        super(message, 400, 'Bad Request', details);
    }
}
export class UnauthorizedException extends HttpException {
    constructor(message = 'Unauthorized', details) {
        super(message, 401, 'Unauthorized', details);
    }
}
export class ForbiddenException extends HttpException {
    constructor(message = 'Forbidden', details) {
        super(message, 403, 'Forbidden', details);
    }
}
export class NotFoundException extends HttpException {
    constructor(message = 'Not Found', details) {
        super(message, 404, 'Not Found', details);
    }
}
export class ConflictException extends HttpException {
    constructor(message = 'Conflict', details) {
        super(message, 409, 'Conflict', details);
    }
}
export class UnprocessableEntityException extends HttpException {
    constructor(message = 'Unprocessable Entity', details) {
        super(message, 422, 'Unprocessable Entity', details);
    }
}
export class TooManyRequestsException extends HttpException {
    constructor(message = 'Too Many Requests', details) {
        super(message, 429, 'Too Many Requests', details);
    }
}
// 5xx Server Errors
export class InternalServerErrorException extends HttpException {
    constructor(message = 'Internal Server Error', details) {
        super(message, 500, 'Internal Server Error', details);
    }
}
export class NotImplementedException extends HttpException {
    constructor(message = 'Not Implemented', details) {
        super(message, 501, 'Not Implemented', details);
    }
}
export class BadGatewayException extends HttpException {
    constructor(message = 'Bad Gateway', details) {
        super(message, 502, 'Bad Gateway', details);
    }
}
export class ServiceUnavailableException extends HttpException {
    constructor(message = 'Service Unavailable', details) {
        super(message, 503, 'Service Unavailable', details);
    }
}
export class GatewayTimeoutException extends HttpException {
    constructor(message = 'Gateway Timeout', details) {
        super(message, 504, 'Gateway Timeout', details);
    }
}
export class ValidationException extends HttpException {
    constructor(message = 'Validation failed', details) {
        super(message, 400, 'Validation Error', details);
    }
}

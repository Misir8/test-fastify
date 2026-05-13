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
  constructor(
    public readonly message: string,      // Error code (e.g., "JOB_NOT_FOUND")
    public readonly statusCode: number,   // HTTP status code
    public readonly error: string,        // Human-readable error type
    public readonly details?: any         // Additional context
  ) {
    super(message);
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
  constructor(message = 'Bad Request', details?: any) {
    super(message, 400, 'Bad Request', details);
  }
}

export class UnauthorizedException extends HttpException {
  constructor(message = 'Unauthorized', details?: any) {
    super(message, 401, 'Unauthorized', details);
  }
}

export class ForbiddenException extends HttpException {
  constructor(message = 'Forbidden', details?: any) {
    super(message, 403, 'Forbidden', details);
  }
}

export class NotFoundException extends HttpException {
  constructor(message = 'Not Found', details?: any) {
    super(message, 404, 'Not Found', details);
  }
}

export class ConflictException extends HttpException {
  constructor(message = 'Conflict', details?: any) {
    super(message, 409, 'Conflict', details);
  }
}

export class UnprocessableEntityException extends HttpException {
  constructor(message = 'Unprocessable Entity', details?: any) {
    super(message, 422, 'Unprocessable Entity', details);
  }
}

export class TooManyRequestsException extends HttpException {
  constructor(message = 'Too Many Requests', details?: any) {
    super(message, 429, 'Too Many Requests', details);
  }
}

// 5xx Server Errors

export class InternalServerErrorException extends HttpException {
  constructor(message = 'Internal Server Error', details?: any) {
    super(message, 500, 'Internal Server Error', details);
  }
}

export class NotImplementedException extends HttpException {
  constructor(message = 'Not Implemented', details?: any) {
    super(message, 501, 'Not Implemented', details);
  }
}

export class BadGatewayException extends HttpException {
  constructor(message = 'Bad Gateway', details?: any) {
    super(message, 502, 'Bad Gateway', details);
  }
}

export class ServiceUnavailableException extends HttpException {
  constructor(message = 'Service Unavailable', details?: any) {
    super(message, 503, 'Service Unavailable', details);
  }
}

export class GatewayTimeoutException extends HttpException {
  constructor(message = 'Gateway Timeout', details?: any) {
    super(message, 504, 'Gateway Timeout', details);
  }
}


export class ValidationException extends HttpException {
  constructor(message = 'Validation failed', details?: any) {
    super(message, 400, 'Validation Error', details);
  }
}

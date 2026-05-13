/**
 * Centralized error constants
 * 
 * Usage:
 * import { JOB_ERRORS, CLIENT_ERRORS, COMMON_ERRORS } from '@/lib/constants/errors';
 * throw new NotFoundException(JOB_ERRORS.JOB_NOT_FOUND, { id: '123' });
 */

export * from './job.errors';
export * from './client.errors';
export * from './common.errors';

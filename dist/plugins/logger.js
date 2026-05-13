import fp from 'fastify-plugin';
import chalk from 'chalk';
/**
 * Custom logger plugin for beautiful request/response logging
 */
const loggerPlugin = async (fastify) => {
    // Log requests
    fastify.addHook('onRequest', async (request) => {
        request.startTime = Date.now();
        const method = chalk.bold(request.method.padEnd(7));
        const url = chalk.gray(request.url);
        request.log.info(`${chalk.blue('→')} ${method} ${url}`);
    });
    // Log responses with status colors
    fastify.addHook('onResponse', async (request, reply) => {
        const startTime = request.startTime || Date.now();
        const responseTime = Date.now() - startTime;
        const statusCode = reply.statusCode;
        // Color and emoji based on status code
        let statusDisplay;
        let emoji;
        if (statusCode >= 500) {
            emoji = '❌';
            statusDisplay = chalk.red.bold(statusCode.toString());
        }
        else if (statusCode >= 400) {
            emoji = '⚠️';
            statusDisplay = chalk.yellow.bold(statusCode.toString());
        }
        else if (statusCode >= 300) {
            emoji = '↪️';
            statusDisplay = chalk.cyan(statusCode.toString());
        }
        else {
            emoji = '✅';
            statusDisplay = chalk.green(statusCode.toString());
        }
        const method = chalk.bold(request.method.padEnd(7));
        const url = chalk.gray(request.url);
        const time = responseTime < 100
            ? chalk.green(`${responseTime}ms`)
            : responseTime < 500
                ? chalk.yellow(`${responseTime}ms`)
                : chalk.red(`${responseTime}ms`);
        request.log.info(`${emoji} ${method} ${url} ${statusDisplay} ${time}`);
    });
    // Note: onError hook removed - error logging handled by error-handler.ts
};
export default fp(loggerPlugin);

import Fastify from 'fastify';
import app from './app';
import chalk from 'chalk';
const isDevelopment = process.env.NODE_ENV !== 'production';
const server = Fastify({
    logger: isDevelopment ? {
        level: process.env.LOG_LEVEL || 'info',
        transport: {
            target: 'pino-pretty',
            options: {
                translateTime: 'HH:MM:ss.l',
                ignore: 'pid,hostname,reqId',
                colorize: true,
                singleLine: true,
                messageFormat: '{msg}',
            },
        },
    } : {
        level: process.env.LOG_LEVEL || 'info',
    },
    disableRequestLogging: true,
    requestIdLogLabel: 'reqId',
});
server.register(app);
const start = async () => {
    try {
        const port = Number(process.env.PORT) || 3000;
        const host = process.env.HOST || '0.0.0.0';
        await server.listen({ port, host });
        const localUrl = `http://localhost:${port}`;
        const networkUrl = `http://${host}:${port}`;
        // Красивый startup banner
        console.log('\n');
        console.log(chalk.cyan('╔═══════════════════════════════════════════════════════════╗'));
        console.log(chalk.cyan('║') + '                                                           ' + chalk.cyan('║'));
        console.log(chalk.cyan('║') + '   ' + chalk.bold.green('🚀  FSM Platform API') + '                                  ' + chalk.cyan('║'));
        console.log(chalk.cyan('║') + '                                                           ' + chalk.cyan('║'));
        console.log(chalk.cyan('║') + '   ' + chalk.gray('Local:   ') + chalk.blue(localUrl.padEnd(43)) + chalk.cyan('║'));
        console.log(chalk.cyan('║') + '   ' + chalk.gray('Network: ') + chalk.blue(networkUrl.padEnd(43)) + chalk.cyan('║'));
        console.log(chalk.cyan('║') + '                                                           ' + chalk.cyan('║'));
        console.log(chalk.cyan('║') + '   ' + chalk.gray('📚 Docs:   ') + chalk.blue(`${localUrl}/docs`.padEnd(41)) + chalk.cyan('║'));
        console.log(chalk.cyan('║') + '   ' + chalk.gray('🏥 Health: ') + chalk.blue(`${localUrl}/health`.padEnd(41)) + chalk.cyan('║'));
        console.log(chalk.cyan('║') + '                                                           ' + chalk.cyan('║'));
        console.log(chalk.cyan('║') + '   ' + chalk.gray('Environment: ') + (isDevelopment ? chalk.yellow('Development 🛠️ ') : chalk.green('Production 🏭')) + '                       ' + chalk.cyan('║'));
        console.log(chalk.cyan('║') + '                                                           ' + chalk.cyan('║'));
        console.log(chalk.cyan('╚═══════════════════════════════════════════════════════════╝'));
        console.log('\n');
    }
    catch (err) {
        server.log.error(err);
        process.exit(1);
    }
};
start();

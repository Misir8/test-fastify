import fp from 'fastify-plugin';

// Use TypeScript module augmentation to declare the type of server.someSupport()
declare module 'fastify' {
  export interface FastifyInstance {
    someSupport(): string;
  }
}

// the use of fastify-plugin is required to be able
// to export the decorators to the outer scope
export default fp(async function (fastify, opts) {
  fastify.decorate('someSupport', function () {
    return 'hugs';
  });
});

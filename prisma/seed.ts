import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';
import 'dotenv/config';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('🌱 Seeding database...');

  // Create company
  const company = await prisma.company.upsert({
    where: { email: 'demo@fsm.com' },
    update: {},
    create: {
      name: 'Demo Service Company',
      email: 'demo@fsm.com',
      phone: '+1-555-0100',
    },
  });

  console.log('✅ Created company:', company.name);

  // Create users
  const owner = await prisma.user.upsert({
    where: { email: 'owner@fsm.com' },
    update: {},
    create: {
      email: 'owner@fsm.com',
      name: 'John Owner',
      role: 'OWNER',
      phone: '+1-555-0101',
      companyId: company.id,
    },
  });

  const dispatcher = await prisma.user.upsert({
    where: { email: 'dispatcher@fsm.com' },
    update: {},
    create: {
      email: 'dispatcher@fsm.com',
      name: 'Sarah Dispatcher',
      role: 'DISPATCHER',
      phone: '+1-555-0102',
      companyId: company.id,
    },
  });

  const worker = await prisma.user.upsert({
    where: { email: 'worker@fsm.com' },
    update: {},
    create: {
      email: 'worker@fsm.com',
      name: 'Mike Worker',
      role: 'FIELD_WORKER',
      phone: '+1-555-0103',
      companyId: company.id,
    },
  });

  console.log('✅ Created users:', [owner.name, dispatcher.name, worker.name].join(', '));

  // Create clients
  const client1 = await prisma.client.upsert({
    where: { id: 'seed-client-1' },
    update: {},
    create: {
      id: 'seed-client-1',
      name: 'Alice Johnson',
      email: 'alice@example.com',
      phone: '+1-555-1001',
      address: '123 Main St, San Francisco, CA 94102',
      companyId: company.id,
    },
  });

  const client2 = await prisma.client.upsert({
    where: { id: 'seed-client-2' },
    update: {},
    create: {
      id: 'seed-client-2',
      name: 'Bob Smith',
      email: 'bob@example.com',
      phone: '+1-555-1002',
      address: '456 Oak Ave, Los Angeles, CA 90001',
      companyId: company.id,
    },
  });

  console.log('✅ Created clients:', [client1.name, client2.name].join(', '));

  // Create jobs
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const job1 = await prisma.job.create({
    data: {
      title: 'Plumbing Repair',
      description: 'Fix leaking kitchen sink',
      status: 'SCHEDULED',
      scheduledAt: tomorrow,
      address: client1.address!,
      latitude: 37.7749,
      longitude: -122.4194,
      estimatedPrice: 150.0,
      companyId: company.id,
      clientId: client1.id,
      assignedToId: worker.id,
    },
  });

  const job2 = await prisma.job.create({
    data: {
      title: 'HVAC Maintenance',
      description: 'Annual AC checkup',
      status: 'IN_PROGRESS',
      scheduledAt: now,
      address: client2.address!,
      latitude: 34.0522,
      longitude: -118.2437,
      estimatedPrice: 200.0,
      companyId: company.id,
      clientId: client2.id,
      assignedToId: worker.id,
    },
  });

  console.log('✅ Created jobs:', [job1.title, job2.title].join(', '));

  console.log('🎉 Seeding completed!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

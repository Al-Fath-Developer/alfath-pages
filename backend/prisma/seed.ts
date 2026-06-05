import { PrismaClient, UserRoleEnum, ScopeType, KaderStatus, KaderJabatan } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import * as bcrypt from 'bcrypt';
import { config } from 'dotenv';
import path from 'path';

// Load .env eksplisit — ts-node tidak otomatis baca .env
config({ path: path.join(__dirname, '..', '.env') });

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('🌱 Seeding database...');

  // ===========================================================================
  // FACULTY
  // ===========================================================================

  const fakultasInformatika = await prisma.faculty.upsert({
    where: { slug: 'informatika' },
    update: {},
    create: {
      name: 'Fakultas Informatika',
      slug: 'informatika',
      description: 'LDK ALFATH Fakultas Informatika',
      primaryColor: '#fffb00',
    },
  });

  console.log('✅ Faculty seeded');

  // ===========================================================================
  // BIDANG — Informatika
  // ===========================================================================

  const bidangNames = ['Kaderisasi', 'Syiar', 'Akademik', 'Media', 'Inti'];

  const bidangs = await Promise.all(
    bidangNames.map((name) =>
      prisma.bidang.upsert({
        where: {
          name_facultyId: {
            name,
            facultyId: fakultasInformatika.id,
          },
        },
        update: {},
        create: {
          name,
          facultyId: fakultasInformatika.id,
        },
      }),
    ),
  );

  console.log('✅ Bidang seeded');

  // ===========================================================================
  // USERS
  // ===========================================================================

  const saltRounds = 10;

  // SUPER_ADMIN (Pengurus Pusat)
  const superAdmin = await prisma.user.upsert({
    where: { email: 'superadmin@ldk-alfath.id' },
    update: {},
    create: {
      name: 'Super Admin Pusat',
      email: 'superadmin@ldk-alfath.id',
      passwordHash: await bcrypt.hash('Admin@1234', saltRounds),
      status: KaderStatus.ACTIVE,
      jabatan: KaderJabatan.KETUA,
    },
  });

  const existingSuperAdminRole = await prisma.userRole.findFirst({
  where: {
    userId: superAdmin.id,
    role: UserRoleEnum.SUPER_ADMIN,
    scopeType: ScopeType.GLOBAL,
    scopeId: null,
  },
});

if (!existingSuperAdminRole) {
  await prisma.userRole.create({
    data: {
      userId: superAdmin.id,
      role: UserRoleEnum.SUPER_ADMIN,
      scopeType: ScopeType.GLOBAL,
      scopeId: null,
    },
  });
}

  // FACULTY_ADMIN — Informatika (akun Ketua)
  const facultyAdmin = await prisma.user.upsert({
    where: { email: 'ketua.informatika@ldk-alfath.id' },
    update: {},
    create: {
      name: 'Asep Kopling',
      email: 'ketua.informatika@ldk-alfath.id',
      passwordHash: await bcrypt.hash('Admin@1234', saltRounds),
      status: KaderStatus.ACTIVE,
      jabatan: KaderJabatan.KETUA,
    },
  });

  await prisma.userRole.upsert({
    where: {
      userId_role_scopeType_scopeId: {
        userId: facultyAdmin.id,
        role: UserRoleEnum.FACULTY_ADMIN,
        scopeType: ScopeType.FACULTY,
        scopeId: fakultasInformatika.id,
      },
    },
    update: {},
    create: {
      userId: facultyAdmin.id,
      role: UserRoleEnum.FACULTY_ADMIN,
      scopeType: ScopeType.FACULTY,
      scopeId: fakultasInformatika.id,
    },
  });

  // Assign ketua ke bidang Kaderisasi
  await prisma.kaderBidang.upsert({
    where: {
      userId_bidangId: {
        userId: facultyAdmin.id,
        bidangId: bidangs[0].id, // Kaderisasi
      },
    },
    update: {},
    create: {
      userId: facultyAdmin.id,
      bidangId: bidangs[0].id,
    },
  });

  // KADER contoh — Informatika
  const kaderContoh = await prisma.user.upsert({
    where: { email: 'kader.contoh@ldk-alfath.id' },
    update: {},
    create: {
      name: 'Kader Contoh',
      email: 'kader.contoh@ldk-alfath.id',
      passwordHash: await bcrypt.hash('Kader@1234', saltRounds),
      status: KaderStatus.ACTIVE,
      jabatan: KaderJabatan.ANGGOTA,
      angkatan: 2023,
    },
  });

  await prisma.userRole.upsert({
    where: {
      userId_role_scopeType_scopeId: {
        userId: kaderContoh.id,
        role: UserRoleEnum.KADER,
        scopeType: ScopeType.FACULTY,
        scopeId: fakultasInformatika.id,
      },
    },
    update: {},
    create: {
      userId: kaderContoh.id,
      role: UserRoleEnum.KADER,
      scopeType: ScopeType.FACULTY,
      scopeId: fakultasInformatika.id,
    },
  });

  await prisma.kaderBidang.upsert({
    where: {
      userId_bidangId: {
        userId: kaderContoh.id,
        bidangId: bidangs[1].id, // Syiar
      },
    },
    update: {},
    create: {
      userId: kaderContoh.id,
      bidangId: bidangs[1].id,
    },
  });

  console.log('✅ Users seeded');

  // ===========================================================================
  // MUTABAAH TEMPLATE — item amalan baku
  // ===========================================================================

  const mutabaahItems = [
    { id: 'seed-mutabaah-1', name: 'Shalat Fardhu', maxScore: 7, order: 1 },
    { id: 'seed-mutabaah-2', name: 'Shalat Berjamaah', maxScore: 7, order: 2 },
    { id: 'seed-mutabaah-3', name: 'Tilawah Al-Quran', maxScore: 7, order: 3 },
    { id: 'seed-mutabaah-4', name: 'Shalat Tahajud', maxScore: 7, order: 4 },
    { id: 'seed-mutabaah-5', name: 'Shalat Dhuha', maxScore: 7, order: 5 },
    { id: 'seed-mutabaah-6', name: 'Puasa Sunnah', maxScore: 2, order: 6 },
    { id: 'seed-mutabaah-7', name: 'Al-Matsurat', maxScore: 7, order: 7 },
    { id: 'seed-mutabaah-8', name: 'Al-Kahfi / Yasin', maxScore: 7, order: 8 },
    { id: 'seed-mutabaah-9', name: 'Sedekah', maxScore: 7, order: 9 },
  ];

  await Promise.all(
    mutabaahItems.map((item) =>
      prisma.mutabaahTemplate.upsert({
        where: { id: item.id },
        update: { name: item.name, maxScore: item.maxScore, order: item.order },
        create: {
          id: item.id,
          name: item.name,
          maxScore: item.maxScore,
          order: item.order,
          isActive: true,
        },
      }),
    ),
  );

  console.log('✅ MutabaahTemplate seeded');

  // ===========================================================================
  // SUMMARY
  // ===========================================================================

  console.log('\n🎉 Seeding selesai!');
  console.log('─────────────────────────────────────');
  console.log('Akun yang tersedia:');
  console.log('  SUPER_ADMIN  : superadmin@ldk-alfath.id / Admin@1234');
  console.log('  FACULTY_ADMIN: ketua.informatika@ldk-alfath.id / Admin@1234');
  console.log('  KADER        : kader.contoh@ldk-alfath.id / Kader@1234');
  console.log('─────────────────────────────────────');
  console.log(`Fakultas : ${fakultasInformatika.name}`);
  console.log(`Bidang   : ${bidangNames.join(', ')}`);
  console.log('─────────────────────────────────────');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

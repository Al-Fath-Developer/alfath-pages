-- 1. Buat enum baru dulu (sebelum update data)
ALTER TYPE "KaderJabatan" RENAME TO "KaderJabatan_old";
CREATE TYPE "KaderJabatan" AS ENUM ('KETUA', 'WAKIL_KETUA', 'SEKBEND', 'KEPALA_BIDANG', 'WAKIL_KEPALA_BIDANG', 'SEKBEND_BIDANG', 'ANGGOTA');

-- 2. Convert column to new enum + update existing data
ALTER TABLE "users" ALTER COLUMN "jabatan" DROP DEFAULT;
ALTER TABLE "users" ALTER COLUMN "jabatan" TYPE "KaderJabatan" USING (
  CASE "jabatan"::text
    WHEN 'INTI' THEN 'KETUA'::text::"KaderJabatan"
    WHEN 'PIC_PROKER' THEN 'ANGGOTA'::text::"KaderJabatan"
    ELSE "jabatan"::text::"KaderJabatan"
  END
);
ALTER TABLE "users" ALTER COLUMN "jabatan" SET DEFAULT 'ANGGOTA';

-- 3. Drop old enum
DROP TYPE "KaderJabatan_old";

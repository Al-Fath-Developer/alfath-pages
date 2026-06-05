-- CreateTable
CREATE TABLE "penilaians" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "period_month" TEXT NOT NULL,
    "faculty_id" TEXT NOT NULL,
    "kehadiran" JSONB NOT NULL DEFAULT '[]',
    "kontribusi" JSONB NOT NULL DEFAULT '{}',
    "kas" BOOLEAN NOT NULL DEFAULT false,
    "hadir_score" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "kontribusi_score" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "kas_score" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "total_score" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "peringkat" INTEGER,
    "is_complete" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "penilaians_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "penilaians_user_id_period_month_key" ON "penilaians"("user_id", "period_month");

-- AddForeignKey
ALTER TABLE "penilaians" ADD CONSTRAINT "penilaians_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "penilaians" ADD CONSTRAINT "penilaians_faculty_id_fkey" FOREIGN KEY ("faculty_id") REFERENCES "faculties"("id") ON DELETE CASCADE ON UPDATE CASCADE;

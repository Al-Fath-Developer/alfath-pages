-- AlterTable
ALTER TABLE "attendance_events" ADD COLUMN     "bidang_id" TEXT;

-- AddForeignKey
ALTER TABLE "attendance_events" ADD CONSTRAINT "attendance_events_bidang_id_fkey" FOREIGN KEY ("bidang_id") REFERENCES "bidangs"("id") ON DELETE SET NULL ON UPDATE CASCADE;

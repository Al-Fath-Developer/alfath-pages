-- AlterTable
ALTER TABLE "calendar_events" ADD COLUMN     "bidang_id" TEXT;

-- AddForeignKey
ALTER TABLE "calendar_events" ADD CONSTRAINT "calendar_events_bidang_id_fkey" FOREIGN KEY ("bidang_id") REFERENCES "bidangs"("id") ON DELETE SET NULL ON UPDATE CASCADE;

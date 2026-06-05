-- AlterTable
ALTER TABLE "finance_entries" ADD COLUMN     "bidang_id" TEXT;

-- AddForeignKey
ALTER TABLE "finance_entries" ADD CONSTRAINT "finance_entries_bidang_id_fkey" FOREIGN KEY ("bidang_id") REFERENCES "bidangs"("id") ON DELETE SET NULL ON UPDATE CASCADE;

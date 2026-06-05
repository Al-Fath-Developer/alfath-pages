-- DropForeignKey
ALTER TABLE "calendar_events" DROP CONSTRAINT "calendar_events_attendance_event_id_fkey";

-- DropForeignKey
ALTER TABLE "calendar_events" DROP CONSTRAINT "calendar_events_proker_id_fkey";

-- DropForeignKey
ALTER TABLE "calendar_events" DROP CONSTRAINT "calendar_events_task_id_fkey";

-- AddForeignKey
ALTER TABLE "calendar_events" ADD CONSTRAINT "calendar_events_task_id_fkey" FOREIGN KEY ("task_id") REFERENCES "tasks"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "calendar_events" ADD CONSTRAINT "calendar_events_proker_id_fkey" FOREIGN KEY ("proker_id") REFERENCES "prokers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "calendar_events" ADD CONSTRAINT "calendar_events_attendance_event_id_fkey" FOREIGN KEY ("attendance_event_id") REFERENCES "attendance_events"("id") ON DELETE CASCADE ON UPDATE CASCADE;

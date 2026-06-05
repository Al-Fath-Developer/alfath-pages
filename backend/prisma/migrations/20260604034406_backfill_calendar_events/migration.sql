-- Backfill existing Proker into CalendarEvent
INSERT INTO calendar_events (id, title, event_type, scope_type, scope_id, bidang_id, created_by, event_date, event_end_date, proker_id, created_at, updated_at)
SELECT 
  gen_random_uuid(), p.title, 'PROKER'::"CalendarEventType", 'FACULTY'::"CalendarScopeType", p.faculty_id, p.bidang_id, p.created_by,
  p.start_date, p.end_date, p.id, NOW(), NOW()
FROM prokers p
WHERE NOT EXISTS (SELECT 1 FROM calendar_events ce WHERE ce.proker_id = p.id);

-- Backfill existing Task (with deadline) into CalendarEvent
INSERT INTO calendar_events (id, title, event_type, scope_type, scope_id, created_by, event_date, task_id, created_at, updated_at)
SELECT 
  gen_random_uuid(), t.title, 'TASK_DEADLINE'::"CalendarEventType", 'FACULTY'::"CalendarScopeType", p.faculty_id, t.created_by,
  t.deadline, t.id, NOW(), NOW()
FROM tasks t JOIN prokers p ON t.proker_id = p.id
WHERE t.deadline IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM calendar_events ce WHERE ce.task_id = t.id);

-- Backfill existing AttendanceEvent into CalendarEvent  
INSERT INTO calendar_events (id, title, event_type, scope_type, scope_id, created_by, event_date, event_end_date, attendance_event_id, created_at, updated_at)
SELECT
  gen_random_uuid(), ae.title, 'ATTENDANCE_EVENT'::"CalendarEventType", 'FACULTY'::"CalendarScopeType", ae.faculty_id, ae.created_by,
  ae.event_date, ae.event_end_date, ae.id, NOW(), NOW()
FROM attendance_events ae
WHERE NOT EXISTS (SELECT 1 FROM calendar_events ce WHERE ce.attendance_event_id = ae.id);

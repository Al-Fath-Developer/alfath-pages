export type CalendarEventType = 'absensi' | 'task' | 'proker' | 'manual';

export interface CalendarEvent {
  id: string;
  title: string;
  type: CalendarEventType;
  daysOffset: number;
  time?: string;
  description?: string;
  isMandatory?: boolean;
  isOverdue?: boolean;
}

export const calendarEvents: CalendarEvent[] = [];

export function getEventsInRange(_lookAhead?: number, _lookBehind?: number): CalendarEvent[] {
  return [];
}

export function getDaysWithEvents(_events: CalendarEvent[]): Set<number> {
  return new Set();
}

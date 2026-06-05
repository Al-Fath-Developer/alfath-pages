export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE' | 'REJECTED';
export type TaskKind = 'task_own' | 'deadline_proker' | 'event_absensi';

export interface TimelineItem {
  id: string;
  kind: TaskKind;
  title: string;
  description?: string;
  proker?: string;
  bidang?: string;
  assignedTo?: string;
  daysOffset: number;
  time?: string;
  status?: TaskStatus;
  isMandatory?: boolean;
  isApprovalPending?: boolean;
}

export const timelineItems: TimelineItem[] = [];
export const adminTimelineItems: TimelineItem[] = [];

export function getUpcomingItems(_daysAhead = 14, _daysBehind = 1): TimelineItem[] {
  return [];
}

export function getAdminUpcomingItems(_daysAhead = 14, _daysBehind = 1): TimelineItem[] {
  return [];
}

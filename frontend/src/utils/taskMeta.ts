import type { Task, TaskPriority, TaskStatus } from '../types';

export interface StatusColumnMeta {
  id: TaskStatus;
  label: string;
  dotClass: string;
}

export const STATUS_COLUMNS: StatusColumnMeta[] = [
  { id: 'todo', label: 'To Do', dotClass: 'bg-[#78716C]' },
  { id: 'in_progress', label: 'In Progress', dotClass: 'bg-[#1D4ED8]' },
  { id: 'review', label: 'In Review', dotClass: 'bg-[#B45309]' },
  { id: 'done', label: 'Done', dotClass: 'bg-[#15803D]' },
];

export const STATUS_STYLES: Record<TaskStatus, { label: string; badge: string }> = {
  todo: {
    label: 'To Do',
    badge: 'bg-[#F5F5F4] text-[#44403C] border-[#E7E5E4]',
  },
  in_progress: {
    label: 'In Progress',
    badge: 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]',
  },
  review: {
    label: 'In Review',
    badge: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
  },
  done: {
    label: 'Done',
    badge: 'bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0]',
  },
};

export const PRIORITY_STYLES: Record<TaskPriority, { label: string; badge: string }> = {
  low: {
    label: 'Low',
    badge: 'bg-[#F5F5F4] text-[#57534E] border-[#E7E5E4]',
  },
  medium: {
    label: 'Medium',
    badge: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
  },
  high: {
    label: 'High',
    badge: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]',
  },
};

export function formatDate(value: string | null | undefined): string {
  if (!value) return 'No deadline';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'No deadline';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function toDateInputValue(value: string | null | undefined): string {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
}

export function isOverdue(task: Pick<Task, 'dueDate' | 'status'> | null | undefined): boolean {
  if (!task?.dueDate || task.status === 'done') return false;
  return new Date(task.dueDate) < new Date();
}

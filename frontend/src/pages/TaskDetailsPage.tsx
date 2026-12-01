import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Clock, Pencil, Tag, Trash2 } from 'lucide-react';
import { tasksApi } from '../api/client';
import type { Task, TaskStatus } from '../types';
import {
  formatDate,
  isOverdue,
  PRIORITY_STYLES,
  STATUS_COLUMNS,
  STATUS_STYLES,
} from '../utils/taskMeta';

export default function TaskDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!id) return;
    tasksApi
      .get(id)
      .then((data) => setTask(data.task))
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load task'))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleStatusChange(nextStatus: TaskStatus): Promise<void> {
    if (!id || !task || task.status === nextStatus) return;
    setUpdatingStatus(true);
    try {
      const data = await tasksApi.update(id, { status: nextStatus });
      setTask(data.task);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update status');
    } finally {
      setUpdatingStatus(false);
    }
  }

  async function handleDelete(): Promise<void> {
    if (!id || !window.confirm('Delete this task permanently?')) return;
    setDeleting(true);
    try {
      await tasksApi.remove(id);
      navigate('/board');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete task');
      setDeleting(false);
    }
  }

  if (loading) {
    return <div className="text-sm text-[#78716C] py-12 text-center">Loading task details...</div>;
  }

  if (error || !task) {
    return (
      <div className="max-w-2xl mx-auto p-6 bg-white border border-[#E2DFD7] rounded-xl text-center space-y-3">
        <p className="text-sm text-[#B91C1C]">{error || 'Task not found'}</p>
        <Link to="/board" className="text-sm text-[#14532D] font-medium hover:underline">
          Return to Kanban Board
        </Link>
      </div>
    );
  }

  const statusMeta = STATUS_STYLES[task.status] || STATUS_STYLES.todo;
  const priorityMeta = PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.medium;
  const overdue = isOverdue(task);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Link
          to="/board"
          className="inline-flex items-center gap-1.5 text-sm text-[#57534E] hover:text-[#1C1917]"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Kanban Board
        </Link>

        <div className="flex items-center gap-2">
          <Link
            to={`/tasks/${task._id}/edit`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-[#D6D3CD] bg-white hover:bg-[#FAF9F6] text-sm font-medium text-[#1C1917]"
          >
            <Pencil className="w-4 h-4" />
            Edit
          </Link>
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-[#FECACA] bg-[#FEF2F2] hover:bg-[#FEE2E2] text-sm font-medium text-[#B91C1C] cursor-pointer disabled:opacity-60"
          >
            <Trash2 className="w-4 h-4" />
            {deleting ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>

      <div className="bg-white border border-[#E2DFD7] rounded-xl p-6 sm:p-8 space-y-6">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`text-xs font-medium px-2.5 py-0.5 rounded-full border ${statusMeta.badge}`}
            >
              {statusMeta.label}
            </span>
            <span
              className={`text-xs font-medium px-2.5 py-0.5 rounded-full border ${priorityMeta.badge}`}
            >
              {priorityMeta.label} Priority
            </span>
            {overdue && (
              <span className="text-xs font-medium px-2.5 py-0.5 rounded-full border bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]">
                Overdue
              </span>
            )}
          </div>

          <h1 className="text-2xl font-semibold text-[#1C1917]">{task.title}</h1>
        </div>

        <div className="border-t border-b border-[#E2DFD7] py-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
          <div className="flex items-center gap-2 text-[#57534E]">
            <Calendar className="w-4 h-4 text-[#78716C]" />
            <div>
              <p className="text-xs text-[#78716C]">Deadline</p>
              <p className={overdue ? 'text-[#B91C1C] font-medium' : 'text-[#1C1917] font-medium'}>
                {formatDate(task.dueDate)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-[#57534E]">
            <Clock className="w-4 h-4 text-[#78716C]" />
            <div>
              <p className="text-xs text-[#78716C]">Created</p>
              <p className="text-[#1C1917] font-medium">{formatDate(task.createdAt)}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-[#57534E]">
            <Clock className="w-4 h-4 text-[#78716C]" />
            <div>
              <p className="text-xs text-[#78716C]">Last Updated</p>
              <p className="text-[#1C1917] font-medium">{formatDate(task.updatedAt)}</p>
            </div>
          </div>
        </div>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#78716C] mb-2">
            Description
          </h2>
          {task.description ? (
            <p className="text-sm text-[#1C1917] whitespace-pre-wrap leading-relaxed">
              {task.description}
            </p>
          ) : (
            <p className="text-sm text-[#78716C] italic">No description provided.</p>
          )}
        </div>

        {Array.isArray(task.tags) && task.tags.length > 0 && (
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#78716C] mb-2">
              Tags
            </h2>
            <div className="flex flex-wrap gap-2">
              {task.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#F2F0EB] text-[#44403C] text-xs font-medium"
                >
                  <Tag className="w-3 h-3" />
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="pt-4 border-t border-[#E2DFD7]">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#78716C] mb-2.5">
            Move Status
          </h2>
          <div className="flex flex-wrap gap-2">
            {STATUS_COLUMNS.map((col) => {
              const active = task.status === col.id;
              return (
                <button
                  key={col.id}
                  type="button"
                  disabled={updatingStatus}
                  onClick={() => handleStatusChange(col.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#14532D] text-white border-[#14532D]'
                      : 'bg-white text-[#57534E] border-[#D6D3CD] hover:bg-[#FAF9F6]'
                  }`}
                >
                  {col.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

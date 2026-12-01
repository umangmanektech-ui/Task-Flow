import { useState, type FormEvent } from 'react';
import type { TaskPayload, TaskPriority, TaskStatus } from '../types';
import { STATUS_COLUMNS } from '../utils/taskMeta';

interface TaskFormProps {
  initialValues: Partial<TaskPayload>;
  submitLabel: string;
  onSubmit: (payload: TaskPayload) => Promise<void>;
  onCancel: () => void;
  submitting: boolean;
}

export default function TaskForm({
  initialValues,
  submitLabel,
  onSubmit,
  onCancel,
  submitting,
}: TaskFormProps) {
  const [title, setTitle] = useState(initialValues.title || '');
  const [description, setDescription] = useState(initialValues.description || '');
  const [status, setStatus] = useState<TaskStatus>(initialValues.status || 'todo');
  const [priority, setPriority] = useState<TaskPriority>(initialValues.priority || 'medium');
  const [dueDate, setDueDate] = useState(initialValues.dueDate || '');
  const [tagsInput, setTagsInput] = useState(
    Array.isArray(initialValues.tags) ? initialValues.tags.join(', ') : ''
  );
  const [error, setError] = useState('');

  async function handleSubmit(e: FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    if (!title.trim()) {
      setError('Task title is required');
      return;
    }

    setError('');
    const tags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        status,
        priority,
        dueDate: dueDate || null,
        tags,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save task');
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div className="p-3 rounded-md bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-sm">
          {error}
        </div>
      )}

      <div>
        <label htmlFor="task-title" className="block text-sm font-medium text-[#1C1917] mb-1.5">
          Title <span className="text-[#B91C1C]">*</span>
        </label>
        <input
          id="task-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g., Prepare sprint review slides"
          maxLength={160}
          className="w-full px-3.5 py-2.5 rounded-md border border-[#D6D3CD] bg-white text-[#1C1917] placeholder:text-[#A8A29E] focus:outline-none focus:ring-2 focus:ring-[#14532D]/20 focus:border-[#14532D]"
        />
      </div>

      <div>
        <label htmlFor="task-description" className="block text-sm font-medium text-[#1C1917] mb-1.5">
          Description
        </label>
        <textarea
          id="task-description"
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Add context, acceptance criteria, or notes..."
          className="w-full px-3.5 py-2.5 rounded-md border border-[#D6D3CD] bg-white text-[#1C1917] placeholder:text-[#A8A29E] focus:outline-none focus:ring-2 focus:ring-[#14532D]/20 focus:border-[#14532D]"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label htmlFor="task-status" className="block text-sm font-medium text-[#1C1917] mb-1.5">
            Status
          </label>
          <select
            id="task-status"
            value={status}
            onChange={(e) => setStatus(e.target.value as TaskStatus)}
            className="w-full px-3 py-2.5 rounded-md border border-[#D6D3CD] bg-white text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#14532D]/20 focus:border-[#14532D]"
          >
            {STATUS_COLUMNS.map((col) => (
              <option key={col.id} value={col.id}>
                {col.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="task-priority" className="block text-sm font-medium text-[#1C1917] mb-1.5">
            Priority
          </label>
          <select
            id="task-priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value as TaskPriority)}
            className="w-full px-3 py-2.5 rounded-md border border-[#D6D3CD] bg-white text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#14532D]/20 focus:border-[#14532D]"
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>

        <div>
          <label htmlFor="task-due" className="block text-sm font-medium text-[#1C1917] mb-1.5">
            Deadline
          </label>
          <input
            id="task-due"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="w-full px-3 py-2.5 rounded-md border border-[#D6D3CD] bg-white text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#14532D]/20 focus:border-[#14532D]"
          />
        </div>
      </div>

      <div>
        <label htmlFor="task-tags" className="block text-sm font-medium text-[#1C1917] mb-1.5">
          Tags <span className="text-[#78716C] font-normal">(comma-separated)</span>
        </label>
        <input
          id="task-tags"
          type="text"
          value={tagsInput}
          onChange={(e) => setTagsInput(e.target.value)}
          placeholder="e.g., frontend, urgent, design"
          className="w-full px-3.5 py-2.5 rounded-md border border-[#D6D3CD] bg-white text-[#1C1917] placeholder:text-[#A8A29E] focus:outline-none focus:ring-2 focus:ring-[#14532D]/20 focus:border-[#14532D]"
        />
      </div>

      <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#E2DFD7]">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 rounded-md border border-[#D6D3CD] bg-white text-[#57534E] hover:bg-[#FAF9F6] text-sm font-medium cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="px-4 py-2 rounded-md bg-[#14532D] hover:bg-[#166534] disabled:opacity-60 text-white text-sm font-medium cursor-pointer"
        >
          {submitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
}

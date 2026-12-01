import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { tasksApi } from '../api/client';
import TaskForm from '../components/TaskForm';
import type { TaskPayload, TaskStatus } from '../types';

const VALID_STATUSES: TaskStatus[] = ['todo', 'in_progress', 'review', 'done'];

export default function CreateTaskPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const statusParam = searchParams.get('status') as TaskStatus | null;
  const initialStatus: TaskStatus =
    statusParam && VALID_STATUSES.includes(statusParam) ? statusParam : 'todo';
  const [submitting, setSubmitting] = useState(false);

  async function handleCreate(payload: TaskPayload): Promise<void> {
    setSubmitting(true);
    try {
      const data = await tasksApi.create(payload);
      navigate(`/tasks/${data.task._id}`);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <Link
          to="/board"
          className="inline-flex items-center gap-1.5 text-sm text-[#57534E] hover:text-[#1C1917] mb-3"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Kanban Board
        </Link>
        <h1 className="text-2xl font-semibold text-[#1C1917]">Create New Task</h1>
        <p className="text-sm text-[#57534E] mt-1">
          Add details, set a priority and deadline, and place it on your board.
        </p>
      </div>

      <div className="bg-white border border-[#E2DFD7] rounded-xl p-6">
        <TaskForm
          initialValues={{ status: initialStatus, priority: 'medium' }}
          submitLabel="Create Task"
          onSubmit={handleCreate}
          onCancel={() => navigate(-1)}
          submitting={submitting}
        />
      </div>
    </div>
  );
}

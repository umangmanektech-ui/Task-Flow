import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { tasksApi } from '../api/client';
import TaskForm from '../components/TaskForm';
import type { Task, TaskPayload } from '../types';
import { toDateInputValue } from '../utils/taskMeta';

export default function EditTaskPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!id) return;
    tasksApi
      .get(id)
      .then((data) => setTask(data.task))
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load task'))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleUpdate(payload: TaskPayload): Promise<void> {
    if (!id) return;
    setSubmitting(true);
    try {
      await tasksApi.update(id, payload);
      navigate(`/tasks/${id}`);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <div className="text-sm text-[#78716C] py-12 text-center">Loading task...</div>;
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

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <Link
          to={`/tasks/${id}`}
          className="inline-flex items-center gap-1.5 text-sm text-[#57534E] hover:text-[#1C1917] mb-3"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Task Details
        </Link>
        <h1 className="text-2xl font-semibold text-[#1C1917]">Edit Task</h1>
        <p className="text-sm text-[#57534E] mt-1">Update task details, status, or deadline.</p>
      </div>

      <div className="bg-white border border-[#E2DFD7] rounded-xl p-6">
        <TaskForm
          initialValues={{
            title: task.title,
            description: task.description,
            status: task.status,
            priority: task.priority,
            dueDate: toDateInputValue(task.dueDate),
            tags: task.tags || [],
          }}
          submitLabel="Save Changes"
          onSubmit={handleUpdate}
          onCancel={() => navigate(`/tasks/${id}`)}
          submitting={submitting}
        />
      </div>
    </div>
  );
}

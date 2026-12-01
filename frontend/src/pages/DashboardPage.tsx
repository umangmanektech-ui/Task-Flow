import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Kanban,
  ListTodo,
  Plus,
} from 'lucide-react';
import { tasksApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import type { Task, TaskStats } from '../types';
import { formatDate, isOverdue, PRIORITY_STYLES, STATUS_STYLES } from '../utils/taskMeta';

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<TaskStats | null>(null);
  const [recentTasks, setRecentTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    tasksApi
      .stats()
      .then((data) => {
        setStats(data.stats);
        setRecentTasks(data.recentTasks || []);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="text-sm text-[#78716C] py-12 text-center">Loading dashboard...</div>;
  }

  if (error) {
    return (
      <div className="p-4 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-sm">
        {error}
      </div>
    );
  }

  const total = stats?.total || 0;
  const done = stats?.done || 0;
  const completionRate = total > 0 ? Math.round((done / total) * 100) : 0;

  const cards = [
    {
      label: 'Total Tasks',
      value: total,
      icon: ListTodo,
      accent: 'text-[#1C1917] bg-[#EFECE6]',
    },
    {
      label: 'In Progress',
      value: stats?.in_progress || 0,
      icon: Clock,
      accent: 'text-[#1D4ED8] bg-[#EFF6FF]',
    },
    {
      label: 'Completed',
      value: done,
      icon: CheckCircle2,
      accent: 'text-[#15803D] bg-[#F0FDF4]',
    },
    {
      label: 'Overdue',
      value: stats?.overdue || 0,
      icon: AlertCircle,
      accent: 'text-[#B91C1C] bg-[#FEF2F2]',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#1C1917]">
            Welcome back, {user?.name?.split(' ')[0] || 'there'}
          </h1>
          <p className="text-sm text-[#57534E] mt-1">
            Here is an overview of your tasks and current progress.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            to="/board"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md border border-[#D6D3CD] bg-white hover:bg-[#FAF9F6] text-sm font-medium text-[#1C1917]"
          >
            <Kanban className="w-4 h-4" />
            Open Kanban Board
          </Link>
          <Link
            to="/tasks/new"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md bg-[#14532D] hover:bg-[#166534] text-white text-sm font-medium"
          >
            <Plus className="w-4 h-4" />
            Create Task
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white border border-[#E2DFD7] rounded-xl p-5 flex items-center justify-between"
            >
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-[#78716C]">
                  {card.label}
                </p>
                <p className="text-3xl font-semibold text-[#1C1917] mt-1.5">{card.value}</p>
              </div>
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${card.accent}`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-white border border-[#E2DFD7] rounded-xl p-5">
        <div className="flex items-center justify-between mb-2.5">
          <div className="text-sm font-medium text-[#1C1917]">Overall Completion</div>
          <div className="text-sm font-semibold text-[#14532D]">{completionRate}%</div>
        </div>
        <div className="w-full h-2.5 rounded-full bg-[#EFECE6] overflow-hidden">
          <div
            className="h-full bg-[#14532D] transition-all duration-300"
            style={{ width: `${completionRate}%` }}
          />
        </div>
        <div className="mt-3 flex flex-wrap gap-4 text-xs text-[#57534E]">
          <span>To Do: {stats?.todo || 0}</span>
          <span>In Progress: {stats?.in_progress || 0}</span>
          <span>In Review: {stats?.review || 0}</span>
          <span>Done: {done}</span>
          <span>High Priority Active: {stats?.highPriority || 0}</span>
        </div>
      </div>

      <div className="bg-white border border-[#E2DFD7] rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E2DFD7] flex items-center justify-between">
          <h2 className="text-base font-semibold text-[#1C1917]">Recent Tasks</h2>
          <Link
            to="/board"
            className="inline-flex items-center gap-1 text-sm font-medium text-[#14532D] hover:underline"
          >
            View all on board
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {recentTasks.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm text-[#57534E] mb-4">
              You have no tasks yet. Create your first task to get started.
            </p>
            <Link
              to="/tasks/new"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#14532D] hover:bg-[#166534] text-white text-sm font-medium"
            >
              <Plus className="w-4 h-4" />
              Add First Task
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-[#E2DFD7]">
            {recentTasks.map((task) => {
              const statusMeta = STATUS_STYLES[task.status] || STATUS_STYLES.todo;
              const priorityMeta = PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.medium;
              const overdue = isOverdue(task);

              return (
                <li key={task._id} className="hover:bg-[#FAF9F6] transition-colors">
                  <Link
                    to={`/tasks/${task._id}`}
                    className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#1C1917] truncate">{task.title}</p>
                      {task.description && (
                        <p className="text-xs text-[#78716C] truncate mt-0.5">{task.description}</p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <span
                        className={`text-xs font-medium px-2.5 py-0.5 rounded-full border ${statusMeta.badge}`}
                      >
                        {statusMeta.label}
                      </span>
                      <span
                        className={`text-xs font-medium px-2.5 py-0.5 rounded-full border ${priorityMeta.badge}`}
                      >
                        {priorityMeta.label}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 text-xs ${
                          overdue ? 'text-[#B91C1C] font-medium' : 'text-[#78716C]'
                        }`}
                      >
                        <Calendar className="w-3.5 h-3.5" />
                        {formatDate(task.dueDate)}
                      </span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

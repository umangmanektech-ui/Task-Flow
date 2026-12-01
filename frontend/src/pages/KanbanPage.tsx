import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  closestCorners,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Calendar, GripVertical, Plus, Search } from 'lucide-react';
import { tasksApi } from '../api/client';
import type { ReorderUpdate, Task, TaskPriority, TaskStatus } from '../types';
import {
  formatDate,
  isOverdue,
  PRIORITY_STYLES,
  STATUS_COLUMNS,
  type StatusColumnMeta,
} from '../utils/taskMeta';

function TaskCard({ task, isDraggingOverlay = false }: { task: Task; isDraggingOverlay?: boolean }) {
  const priorityMeta = PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.medium;
  const overdue = isOverdue(task);

  return (
    <div
      className={`bg-white border border-[#E2DFD7] rounded-lg p-3.5 space-y-2.5 select-none ${
        isDraggingOverlay ? 'shadow-lg ring-2 ring-[#14532D]/20 rotate-1' : 'hover:border-[#C7C2B8]'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <Link
          to={`/tasks/${task._id}`}
          className="text-sm font-medium text-[#1C1917] hover:text-[#14532D] leading-snug line-clamp-2 flex-1"
        >
          {task.title}
        </Link>
        <GripVertical className="w-4 h-4 text-[#A8A29E] shrink-0 mt-0.5" />
      </div>

      {task.description && (
        <p className="text-xs text-[#78716C] line-clamp-2 leading-relaxed">{task.description}</p>
      )}

      <div className="flex items-center justify-between gap-2 pt-1">
        <span
          className={`text-[11px] font-medium px-2 py-0.5 rounded-full border ${priorityMeta.badge}`}
        >
          {priorityMeta.label}
        </span>

        {task.dueDate && (
          <span
            className={`inline-flex items-center gap-1 text-[11px] ${
              overdue ? 'text-[#B91C1C] font-medium' : 'text-[#78716C]'
            }`}
          >
            <Calendar className="w-3 h-3" />
            {formatDate(task.dueDate)}
          </span>
        )}
      </div>
    </div>
  );
}

function SortableTaskCard({ task }: { task: Task }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task._id,
    data: { type: 'task', task },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.35 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="cursor-grab active:cursor-grabbing"
    >
      <TaskCard task={task} />
    </div>
  );
}

function KanbanColumn({ column, tasks }: { column: StatusColumnMeta; tasks: Task[] }) {
  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
    data: { type: 'column', status: column.id },
  });

  return (
    <div
      ref={setNodeRef}
      className={`flex flex-col rounded-xl border transition-colors min-h-[460px] ${
        isOver
          ? 'bg-[#EAE7DF] border-[#14532D]/40'
          : 'bg-[#EFECE6]/80 border-[#E2DFD7]'
      }`}
    >
      <div className="px-3.5 py-3 border-b border-[#E2DFD7] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className={`w-2.5 h-2.5 rounded-full ${column.dotClass}`} />
          <h2 className="text-sm font-semibold text-[#1C1917]">{column.label}</h2>
          <span className="text-xs font-medium text-[#57534E] bg-white border border-[#E2DFD7] px-2 py-0.5 rounded-full">
            {tasks.length}
          </span>
        </div>

        <Link
          to={`/tasks/new?status=${column.id}`}
          className="p-1 rounded-md text-[#57534E] hover:text-[#1C1917] hover:bg-white transition-colors"
          title={`Add task to ${column.label}`}
        >
          <Plus className="w-4 h-4" />
        </Link>
      </div>

      <SortableContext items={tasks.map((t) => t._id)} strategy={verticalListSortingStrategy}>
        <div className="p-3 space-y-2.5 flex-1">
          {tasks.map((task) => (
            <SortableTaskCard key={task._id} task={task} />
          ))}
          {tasks.length === 0 && (
            <div className="h-24 rounded-lg border border-dashed border-[#D6D3CD] flex items-center justify-center text-xs text-[#78716C]">
              Drop task here
            </div>
          )}
        </div>
      </SortableContext>
    </div>
  );
}

export default function KanbanPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<'all' | TaskPriority>('all');
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    })
  );

  useEffect(() => {
    tasksApi
      .list()
      .then((data) => setTasks(data.tasks || []))
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load tasks'))
      .finally(() => setLoading(false));
  }, []);

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tasks.filter((t) => {
      if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;
      if (q) {
        const matchTitle = t.title.toLowerCase().includes(q);
        const matchDesc = (t.description || '').toLowerCase().includes(q);
        if (!matchTitle && !matchDesc) return false;
      }
      return true;
    });
  }, [tasks, search, priorityFilter]);

  const tasksByStatus = useMemo(() => {
    const map: Record<TaskStatus, Task[]> = {
      todo: [],
      in_progress: [],
      review: [],
      done: [],
    };
    for (const task of filteredTasks) {
      if (map[task.status]) {
        map[task.status].push(task);
      }
    }
    return map;
  }, [filteredTasks]);

  function findColumnStatus(id: string): TaskStatus | null {
    const col = STATUS_COLUMNS.find((c) => c.id === id);
    if (col) return col.id;
    const found = tasks.find((t) => t._id === id);
    return found ? found.status : null;
  }

  function handleDragStart(event: DragStartEvent): void {
    const dragged = tasks.find((t) => t._id === String(event.active.id));
    setActiveTask(dragged || null);
  }

  async function handleDragEnd(event: DragEndEvent): Promise<void> {
    const { active, over } = event;
    setActiveTask(null);

    if (!over) return;

    const activeId = String(active.id);
    const overId = String(over.id);
    if (activeId === overId) return;

    const sourceStatus = findColumnStatus(activeId);
    const targetStatus = findColumnStatus(overId);
    if (!sourceStatus || !targetStatus) return;

    const nextTasks = [...tasks];
    const activeIndex = nextTasks.findIndex((t) => t._id === activeId);
    if (activeIndex === -1) return;

    const updatedItem: Task = { ...nextTasks[activeIndex], status: targetStatus };
    nextTasks[activeIndex] = updatedItem;

    let reordered = nextTasks;
    if (sourceStatus === targetStatus && overId !== targetStatus) {
      const colTasks = nextTasks.filter((t) => t.status === targetStatus);
      const oldIdx = colTasks.findIndex((t) => t._id === activeId);
      const newIdx = colTasks.findIndex((t) => t._id === overId);
      if (oldIdx !== -1 && newIdx !== -1) {
        const movedCol = arrayMove(colTasks, oldIdx, newIdx);
        const others = nextTasks.filter((t) => t.status !== targetStatus);
        reordered = [...others, ...movedCol];
      }
    }

    const updates: ReorderUpdate[] = [];
    for (const col of STATUS_COLUMNS) {
      const colItems = reordered.filter((t) => t.status === col.id);
      colItems.forEach((item, index) => {
        item.position = index;
        updates.push({ id: item._id, status: col.id, position: index });
      });
    }

    setTasks(reordered);

    try {
      await tasksApi.reorder(updates);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save board order');
    }
  }

  if (loading) {
    return <div className="text-sm text-[#78716C] py-12 text-center">Loading Kanban board...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#1C1917]">Kanban Board</h1>
          <p className="text-sm text-[#57534E] mt-1">
            Drag and drop tasks across columns to update their progress.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-[#78716C] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tasks..."
              className="pl-9 pr-3 py-2 rounded-md border border-[#D6D3CD] bg-white text-sm text-[#1C1917] placeholder:text-[#A8A29E] focus:outline-none focus:ring-2 focus:ring-[#14532D]/20 focus:border-[#14532D]"
            />
          </div>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as 'all' | TaskPriority)}
            className="px-3 py-2 rounded-md border border-[#D6D3CD] bg-white text-sm text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#14532D]/20 focus:border-[#14532D]"
          >
            <option value="all">All Priorities</option>
            <option value="high">High Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="low">Low Priority</option>
          </select>

          <Link
            to="/tasks/new"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#14532D] hover:bg-[#166534] text-white text-sm font-medium"
          >
            <Plus className="w-4 h-4" />
            Add Task
          </Link>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-md bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-sm">
          {error}
        </div>
      )}

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {STATUS_COLUMNS.map((col) => (
            <KanbanColumn key={col.id} column={col} tasks={tasksByStatus[col.id] || []} />
          ))}
        </div>

        <DragOverlay>{activeTask ? <TaskCard task={activeTask} isDraggingOverlay /> : null}</DragOverlay>
      </DndContext>
    </div>
  );
}

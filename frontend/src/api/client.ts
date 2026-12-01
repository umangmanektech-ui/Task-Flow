import type {
  ReorderUpdate,
  Task,
  TaskPayload,
  TaskPriority,
  TaskStats,
  TaskStatus,
  User,
} from '../types';

const TOKEN_KEY = 'taskflow_token';

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

interface RequestError extends Error {
  status?: number;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers as Record<string, string> | undefined),
  };

  const res = await fetch(`/api${path}`, {
    ...options,
    headers,
  });

  const data = (await res.json().catch(() => ({}))) as { message?: string };
  if (!res.ok) {
    const error: RequestError = new Error(data.message || 'Request failed');
    error.status = res.status;
    throw error;
  }
  return data as T;
}

interface AuthResponse {
  token: string;
  user: User;
}

export const authApi = {
  register: (payload: { name: string; email: string; password: string }) =>
    request<AuthResponse>('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload: { email: string; password: string }) =>
    request<AuthResponse>('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  me: () => request<{ user: User }>('/auth/me'),
};

interface TaskListParams {
  status?: TaskStatus;
  priority?: TaskPriority;
  search?: string;
}

export const tasksApi = {
  list: (params: TaskListParams = {}) => {
    const query = new URLSearchParams();
    if (params.status) query.set('status', params.status);
    if (params.priority) query.set('priority', params.priority);
    if (params.search) query.set('search', params.search);
    const qs = query.toString();
    return request<{ tasks: Task[] }>(`/tasks${qs ? `?${qs}` : ''}`);
  },
  stats: () => request<{ stats: TaskStats; recentTasks: Task[] }>('/tasks/stats'),
  get: (id: string) => request<{ task: Task }>(`/tasks/${id}`),
  create: (payload: TaskPayload) =>
    request<{ task: Task }>('/tasks', { method: 'POST', body: JSON.stringify(payload) }),
  update: (id: string, payload: Partial<TaskPayload & { position: number }>) =>
    request<{ task: Task }>(`/tasks/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  reorder: (updates: ReorderUpdate[]) =>
    request<{ tasks: Task[] }>('/tasks/reorder', {
      method: 'PATCH',
      body: JSON.stringify({ updates }),
    }),
  remove: (id: string) => request<{ message: string; id: string }>(`/tasks/${id}`, { method: 'DELETE' }),
};

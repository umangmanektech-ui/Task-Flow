import type { ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Layout from '../components/Layout';
import ProtectedRoute from '../components/ProtectedRoute';
import CreateTaskPage from '../pages/CreateTaskPage';
import DashboardPage from '../pages/DashboardPage';
import EditTaskPage from '../pages/EditTaskPage';
import KanbanPage from '../pages/KanbanPage';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import TaskDetailsPage from '../pages/TaskDetailsPage';

function ProtectedPage({ children }: { children: ReactNode }) {
  return (
    <ProtectedRoute>
      <Layout>{children}</Layout>
    </ProtectedRoute>
  );
}

const protectedRoutes: { path: string; element: ReactNode }[] = [
  { path: '/dashboard', element: <DashboardPage /> },
  { path: '/board', element: <KanbanPage /> },
  { path: '/tasks/new', element: <CreateTaskPage /> },
  { path: '/tasks/:id', element: <TaskDetailsPage /> },
  { path: '/tasks/:id/edit', element: <EditTaskPage /> },
];

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login" element={<LoginPage />} />
        {protectedRoutes.map(({ path, element }) => (
          <Route key={path} path={path} element={<ProtectedPage>{element}</ProtectedPage>} />
        ))}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

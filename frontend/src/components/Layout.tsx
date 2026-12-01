import type { ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { CheckSquare, Kanban, LayoutDashboard, LogOut, Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Layout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout(): void {
    logout();
    navigate('/login');
  }

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
      isActive
        ? 'bg-[#14532D] text-white'
        : 'text-[#57534E] hover:text-[#1C1917] hover:bg-[#EFECE6]'
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F5F1]">
      <header className="bg-white border-b border-[#E2DFD7] sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <Link to="/dashboard" className="flex items-center gap-2.5 text-[#1C1917] font-semibold tracking-tight">
              <span className="w-8 h-8 rounded-md bg-[#14532D] text-white flex items-center justify-center">
                <CheckSquare className="w-4 h-4" />
              </span>
              <span className="text-lg">TaskFlow</span>
            </Link>

            <nav className="hidden sm:flex items-center gap-1.5">
              <NavLink to="/dashboard" className={navLinkClass}>
                <LayoutDashboard className="w-4 h-4" />
                Dashboard
              </NavLink>
              <NavLink to="/board" className={navLinkClass}>
                <Kanban className="w-4 h-4" />
                Kanban Board
              </NavLink>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/tasks/new"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#14532D] hover:bg-[#166534] text-white text-sm font-medium transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>New Task</span>
            </Link>

            <div className="hidden md:flex items-center gap-2 pl-3 border-l border-[#E2DFD7]">
              <div className="w-8 h-8 rounded-full bg-[#EFECE6] border border-[#E2DFD7] flex items-center justify-center text-xs font-semibold text-[#1C1917]">
                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              <div className="text-sm leading-tight">
                <p className="font-medium text-[#1C1917]">{user?.name}</p>
                <p className="text-xs text-[#78716C]">{user?.email}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-md text-sm text-[#57534E] hover:text-[#B91C1C] hover:bg-[#FEF2F2] transition-colors cursor-pointer"
              title="Sign out"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>

        <div className="sm:hidden border-t border-[#E2DFD7] px-4 py-2 flex items-center gap-2 bg-[#FAF9F6]">
          <NavLink to="/dashboard" className={navLinkClass}>
            <LayoutDashboard className="w-4 h-4" />
            Dashboard
          </NavLink>
          <NavLink to="/board" className={navLinkClass}>
            <Kanban className="w-4 h-4" />
            Kanban Board
          </NavLink>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {children}
      </main>
    </div>
  );
}

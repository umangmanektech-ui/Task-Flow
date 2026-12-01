import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckSquare } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Email and password are required');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      await login({ email: email.trim(), password });
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid credentials');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F6F5F1] px-4 py-12">
      <div className="w-full max-w-md bg-white border border-[#E2DFD7] rounded-xl shadow-xs p-8">
        <div className="flex items-center gap-2.5 mb-6">
          <span className="w-9 h-9 rounded-md bg-[#14532D] text-white flex items-center justify-center">
            <CheckSquare className="w-5 h-5" />
          </span>
          <div>
            <h1 className="text-xl font-semibold text-[#1C1917]">Sign in to TaskFlow</h1>
            <p className="text-xs text-[#78716C]">Manage your daily tasks and Kanban board</p>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-md bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-sm font-medium text-[#1C1917] mb-1">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="alex@example.com"
              className="w-full px-3.5 py-2.5 rounded-md border border-[#D6D3CD] bg-white text-[#1C1917] placeholder:text-[#A8A29E] focus:outline-none focus:ring-2 focus:ring-[#14532D]/20 focus:border-[#14532D]"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="block text-sm font-medium text-[#1C1917] mb-1">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full px-3.5 py-2.5 rounded-md border border-[#D6D3CD] bg-white text-[#1C1917] placeholder:text-[#A8A29E] focus:outline-none focus:ring-2 focus:ring-[#14532D]/20 focus:border-[#14532D]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 rounded-md bg-[#14532D] hover:bg-[#166534] disabled:opacity-60 text-white font-medium text-sm transition-colors cursor-pointer"
          >
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#57534E]">
          Don&apos;t have an account?{' '}
          <Link to="/register" className="text-[#14532D] font-medium hover:underline">
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}

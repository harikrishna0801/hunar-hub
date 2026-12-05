import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { login as loginApi } from '../../api/auth';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await loginApi(form);
      const { user, token } = res.data.data;
      login(user, token);
      toast.success(`Welcome back, ${user.name.split(' ')[0]}`);
      if (user.role === 'admin') navigate('/admin');
      else if (user.role === 'entrepreneur') navigate('/entrepreneur/dashboard');
      else navigate('/customer/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--color-paper)' }}>
      {/* Left panel — decorative */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-14" style={{ background: 'var(--color-rice)' }}>
        <Link to="/" className="text-2xl font-bold tracking-tight" style={{ color: 'var(--color-ink)' }}>
          <span style={{ color: 'var(--color-amber)' }}>Hunar</span>Hub
        </Link>
        <div>
          <p className="font-serif italic text-4xl leading-snug mb-6" style={{ color: 'var(--color-charcoal)' }}>
            "Every craft tells<br />a story of hands<br />and heritage."
          </p>
          <p className="text-sm" style={{ color: 'var(--color-muted)' }}>
            Supporting local artisans across India
          </p>
        </div>
        <p className="text-xs" style={{ color: 'var(--color-muted)' }}>© 2026 HunarHub</p>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          {/* Mobile logo */}
          <Link to="/" className="lg:hidden block text-xl font-bold mb-8" style={{ color: 'var(--color-ink)' }}>
            <span style={{ color: 'var(--color-amber)' }}>Hunar</span>Hub
          </Link>

          <h1 className="text-2xl font-semibold mb-1" style={{ color: 'var(--color-ink)' }}>Sign in</h1>
          <p className="text-sm mb-8" style={{ color: 'var(--color-muted)' }}>
            Don't have an account?{' '}
            <Link to="/register" className="font-medium" style={{ color: 'var(--color-amber)' }}>Create one</Link>
          </p>

          {error && (
            <div className="mb-5 px-4 py-3 text-sm border border-red-200 bg-red-50 text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--color-stone)' }}>
                Email address
              </label>
              <input
                type="email"
                required
                autoComplete="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                className="w-full px-4 py-3 text-sm border border-stone-300 bg-white focus:outline-none focus:border-stone-500 transition-colors"
                style={{ color: 'var(--color-ink)' }}
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--color-stone)' }}>
                Password
              </label>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="••••••••"
                className="w-full px-4 py-3 text-sm border border-stone-300 bg-white focus:outline-none focus:border-stone-500 transition-colors"
                style={{ color: 'var(--color-ink)' }}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 text-sm font-medium text-white transition-colors disabled:opacity-60"
              style={{ background: loading ? 'var(--color-muted)' : 'var(--color-ink)' }}
            >
              {loading ? 'Signing in…' : 'Sign In'}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-stone-200">
            <p className="text-xs text-center" style={{ color: 'var(--color-muted)' }}>
              Use any email and password to try the demo. Admin: <strong>admin@hunarhub.com</strong> / any password.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;

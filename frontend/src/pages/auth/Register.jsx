import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { register as registerApi } from '../../api/auth';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const Register = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'customer', phone: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 6) { setError('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      const res = await registerApi(form);
      const { user, token } = res.data.data;
      login(user, token);
      toast.success('Account created!');
      if (user.role === 'entrepreneur') navigate('/entrepreneur/dashboard');
      else navigate('/customer/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--color-paper)' }}>
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-14" style={{ background: 'var(--color-rice)' }}>
        <Link to="/" className="text-2xl font-bold tracking-tight">
          <span style={{ color: 'var(--color-amber)' }}>Hunar</span>
          <span style={{ color: 'var(--color-ink)' }}>Hub</span>
        </Link>
        <div>
          <p className="font-serif italic text-4xl leading-snug mb-6" style={{ color: 'var(--color-charcoal)' }}>
            "Join a community<br />celebrating India's<br />local talent."
          </p>
          <p className="text-sm" style={{ color: 'var(--color-muted)' }}>
            Whether you're a customer or an artisan, there's a place for you here.
          </p>
        </div>
        <p className="text-xs" style={{ color: 'var(--color-muted)' }}>© 2026 HunarHub</p>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <Link to="/" className="lg:hidden block text-xl font-bold mb-8">
            <span style={{ color: 'var(--color-amber)' }}>Hunar</span>
            <span style={{ color: 'var(--color-ink)' }}>Hub</span>
          </Link>

          <h1 className="text-2xl font-semibold mb-1" style={{ color: 'var(--color-ink)' }}>Create account</h1>
          <p className="text-sm mb-6" style={{ color: 'var(--color-muted)' }}>
            Already have one?{' '}
            <Link to="/login" className="font-medium" style={{ color: 'var(--color-amber)' }}>Sign in</Link>
          </p>

          {/* Role selector */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            {[
              { role: 'customer', label: 'I\'m a Customer', desc: 'Find and buy local services & products', icon: '🛍️' },
              { role: 'entrepreneur', label: 'I\'m an Entrepreneur', desc: 'Sell my skills, services & products', icon: '🔨' },
            ].map((r) => (
              <button key={r.role} type="button" onClick={() => setForm({ ...form, role: r.role })}
                className={`p-4 text-left border-2 transition-all ${form.role === r.role ? 'border-amber-600 bg-amber-50' : 'border-stone-200 hover:border-stone-400'}`}>
                <span className="text-2xl block mb-2">{r.icon}</span>
                <p className="text-xs font-semibold" style={{ color: form.role === r.role ? 'var(--color-amber)' : 'var(--color-ink)' }}>{r.label}</p>
                <p className="text-xs mt-0.5" style={{ color: 'var(--color-muted)' }}>{r.desc}</p>
              </button>
            ))}
          </div>

          {error && (
            <div className="mb-4 px-4 py-3 text-sm border border-red-200 bg-red-50 text-red-700">{error}</div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3">
            {[
              { label: 'Full Name', field: 'name', type: 'text', required: true, placeholder: 'Your full name' },
              { label: 'Email address', field: 'email', type: 'email', required: true, placeholder: 'you@example.com' },
              { label: 'Phone number', field: 'phone', type: 'tel', required: false, placeholder: '+91 XXXXX XXXXX' },
              { label: 'Password', field: 'password', type: 'password', required: true, placeholder: 'Min. 6 characters' },
            ].map(({ label, field, type, required, placeholder }) => (
              <div key={field}>
                <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--color-stone)' }}>
                  {label} {required && <span className="text-red-400">*</span>}
                </label>
                <input
                  type={type}
                  required={required}
                  value={form[field]}
                  onChange={(e) => setForm({ ...form, [field]: e.target.value })}
                  placeholder={placeholder}
                  className="w-full px-4 py-2.5 text-sm border border-stone-300 bg-white focus:outline-none focus:border-stone-500 transition-colors"
                  style={{ color: 'var(--color-ink)' }}
                />
              </div>
            ))}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 text-sm font-medium text-white transition-colors disabled:opacity-60 mt-2"
              style={{ background: loading ? 'var(--color-muted)' : 'var(--color-ink)' }}
            >
              {loading ? 'Creating account…' : 'Create Account'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Register;

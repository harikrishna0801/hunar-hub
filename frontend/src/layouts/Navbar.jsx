import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getCart } from '../api/cart';
import { ShoppingCart, Menu, X, User, LogOut, LayoutDashboard } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (user?.role === 'customer') {
      getCart().then((r) => setCartCount(r.data.data.items?.length || 0)).catch(() => {});
    } else {
      setCartCount(0);
    }
  }, [user]);

  const handleLogout = () => {
    logout(); setCartCount(0); navigate('/'); setMenuOpen(false);
  };

  const dashboardLink =
    user?.role === 'admin' ? '/admin' :
    user?.role === 'entrepreneur' ? '/entrepreneur/dashboard' :
    '/customer/dashboard';

  const navLinks = [
    { to: '/explore', label: 'Products' },
    { to: '/entrepreneurs', label: 'Entrepreneurs' },
    { to: '/categories', label: 'Categories' },
    { to: '/about', label: 'About' },
  ];

  return (
    <nav
      className="sticky top-0 z-50 transition-shadow duration-300"
      style={{
        background: 'var(--color-paper)',
        borderBottom: `1px solid ${scrolled ? 'var(--color-border)' : 'transparent'}`,
        boxShadow: scrolled ? '0 1px 8px rgba(0,0,0,0.04)' : 'none',
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-0 text-xl font-bold tracking-tight select-none">
            <span style={{ color: 'var(--color-amber)' }}>Hunar</span>
            <span style={{ color: 'var(--color-ink)' }}>Hub</span>
          </Link>

          {/* Desktop links */}
          <div className="hidden md:flex items-center gap-7">
            {navLinks.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `text-sm transition-colors ${isActive ? 'font-medium' : 'hover:opacity-70'}`
                }
                style={({ isActive }) => ({
                  color: isActive ? 'var(--color-ink)' : 'var(--color-stone)',
                })}
              >
                {label}
              </NavLink>
            ))}
          </div>

          {/* Right side */}
          <div className="hidden md:flex items-center gap-2">
            {user ? (
              <>
                {user.role === 'customer' && (
                  <Link to="/customer/cart"
                    className="relative p-2 transition-colors hover:opacity-70"
                    style={{ color: 'var(--color-stone)' }}>
                    <ShoppingCart size={19} />
                    {cartCount > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 w-4 h-4 text-white text-xs font-bold rounded-full flex items-center justify-center"
                        style={{ background: 'var(--color-vermilion)', fontSize: '10px' }}>
                        {cartCount > 9 ? '9+' : cartCount}
                      </span>
                    )}
                  </Link>
                )}
                <Link to={dashboardLink}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-sm transition-colors hover:opacity-70"
                  style={{ color: 'var(--color-stone)' }}>
                  <LayoutDashboard size={15} /> Dashboard
                </Link>
                <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold select-none"
                  style={{ background: 'var(--color-rice)', color: 'var(--color-amber)' }}>
                  {user.name?.[0]?.toUpperCase()}
                </div>
                <button onClick={handleLogout}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-sm transition-colors hover:text-red-600"
                  style={{ color: 'var(--color-muted)' }}>
                  <LogOut size={14} /> Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login"
                  className="px-4 py-1.5 text-sm border transition-colors hover:border-stone-400"
                  style={{ borderColor: 'var(--color-border)', color: 'var(--color-stone)', background: 'transparent' }}>
                  Sign in
                </Link>
                <Link to="/register"
                  className="px-4 py-1.5 text-sm font-medium text-white transition-colors hover:opacity-90"
                  style={{ background: 'var(--color-ink)' }}>
                  Get Started
                </Link>
              </>
            )}
          </div>

          {/* Mobile: cart + hamburger */}
          <div className="md:hidden flex items-center gap-1">
            {user?.role === 'customer' && (
              <Link to="/customer/cart" className="relative p-2" style={{ color: 'var(--color-stone)' }}>
                <ShoppingCart size={19} />
                {cartCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 text-white text-xs font-bold rounded-full flex items-center justify-center"
                    style={{ background: 'var(--color-vermilion)', fontSize: '10px' }}>
                    {cartCount > 9 ? '9+' : cartCount}
                  </span>
                )}
              </Link>
            )}
            <button onClick={() => setMenuOpen(!menuOpen)} className="p-2" style={{ color: 'var(--color-stone)' }}>
              {menuOpen ? <X size={21} /> : <Menu size={21} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden border-t" style={{ borderColor: 'var(--color-border)', background: 'var(--color-paper)' }}>
          <div className="px-4 py-4 space-y-1">
            {navLinks.map(({ to, label }) => (
              <Link key={to} to={to} onClick={() => setMenuOpen(false)}
                className="block py-2.5 text-sm border-b" style={{ color: 'var(--color-stone)', borderColor: 'var(--color-rice)' }}>
                {label}
              </Link>
            ))}
            <div className="pt-3 space-y-2">
              {user ? (
                <>
                  <Link to={dashboardLink} onClick={() => setMenuOpen(false)}
                    className="block py-2.5 text-sm font-medium" style={{ color: 'var(--color-ink)' }}>
                    Dashboard
                  </Link>
                  <button onClick={handleLogout} className="block py-2.5 text-sm text-red-600">Logout</button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setMenuOpen(false)} className="block py-2.5 text-sm" style={{ color: 'var(--color-stone)' }}>Sign in</Link>
                  <Link to="/register" onClick={() => setMenuOpen(false)} className="block py-2.5 text-sm font-medium" style={{ color: 'var(--color-amber)' }}>Get Started</Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;

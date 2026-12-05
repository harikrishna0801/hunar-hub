import { NavLink, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, Package, Wrench, ShoppingBag,
  Star, FileText, LogOut, User, Users, ShieldCheck,
  Tag, AlertCircle, BarChart2, ShoppingCart, Menu, X,
  MessageSquare, Settings,
} from 'lucide-react';

const customerLinks = [
  { to: '/customer/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/customer/orders', icon: ShoppingBag, label: 'My Orders' },
  { to: '/customer/requests', icon: FileText, label: 'Service Requests' },
  { to: '/customer/cart', icon: ShoppingCart, label: 'Cart' },
  { to: '/customer/reviews', icon: Star, label: 'My Reviews' },
  { to: '/customer/complaints', icon: AlertCircle, label: 'Complaints' },
  { to: '/customer/settings', icon: Settings, label: 'Settings' },
];

const entrepreneurLinks = [
  { to: '/entrepreneur/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/entrepreneur/services', icon: Wrench, label: 'My Services' },
  { to: '/entrepreneur/products', icon: Package, label: 'My Products' },
  { to: '/entrepreneur/requests', icon: FileText, label: 'Service Requests' },
  { to: '/entrepreneur/orders', icon: ShoppingBag, label: 'Orders' },
  { to: '/entrepreneur/profile', icon: User, label: 'Profile' },
  { to: '/entrepreneur/settings', icon: Settings, label: 'Settings' },
];

const adminLinks = [
  { to: '/admin', icon: BarChart2, label: 'Analytics' },
  { to: '/admin/users', icon: Users, label: 'Users' },
  { to: '/admin/entrepreneurs', icon: ShieldCheck, label: 'Entrepreneurs' },
  { to: '/admin/products', icon: Package, label: 'Products' },
  { to: '/admin/categories', icon: Tag, label: 'Categories' },
  { to: '/admin/orders', icon: ShoppingBag, label: 'Orders' },
  { to: '/admin/service-requests', icon: FileText, label: 'Service Requests' },
  { to: '/admin/reviews', icon: Star, label: 'Reviews' },
  { to: '/admin/complaints', icon: AlertCircle, label: 'Complaints' },
];

const SidebarContent = ({ links, user, onLogout, onClose }) => (
  <div className="flex flex-col h-full bg-white border-r border-stone-200">
    {/* Logo + close on mobile */}
    <div className="h-14 flex items-center justify-between px-5 border-b border-stone-100">
      <NavLink to="/" className="text-lg font-bold tracking-tight" onClick={onClose}>
        <span className="text-amber-600">Hunar</span><span className="text-stone-800">Hub</span>
      </NavLink>
      {onClose && (
        <button onClick={onClose} className="md:hidden p-1 text-stone-400 hover:text-stone-600">
          <X size={18} />
        </button>
      )}
    </div>

    {/* User info */}
    <div className="px-4 py-3 border-b border-stone-100">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center text-amber-700 font-semibold text-sm flex-shrink-0">
          {user?.name?.[0]?.toUpperCase()}
        </div>
        <div className="overflow-hidden">
          <p className="text-sm font-medium text-stone-800 truncate">{user?.name}</p>
          <p className="text-xs text-stone-400 capitalize">{user?.role}</p>
        </div>
      </div>
    </div>

    {/* Nav links */}
    <nav className="flex-1 px-3 py-3 space-y-0.5 overflow-y-auto">
      {links.map(({ to, icon: Icon, label }) => (
        <NavLink
          key={to}
          to={to}
          end={to.endsWith('dashboard') || to === '/admin'}
          onClick={onClose}
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2 text-sm transition-colors ${
              isActive
                ? 'bg-amber-50 text-amber-700 font-medium'
                : 'text-stone-600 hover:bg-stone-50 hover:text-stone-800'
            }`
          }
        >
          <Icon size={16} />
          {label}
        </NavLink>
      ))}
    </nav>

    {/* Logout */}
    <div className="px-3 pb-5 pt-2 border-t border-stone-100 mt-1">
      <button
        onClick={onLogout}
        className="w-full flex items-center gap-3 px-3 py-2 text-sm text-stone-600 hover:text-rose-600 hover:bg-rose-50 transition-colors"
      >
        <LogOut size={16} />
        Logout
      </button>
    </div>
  </div>
);

const DashboardLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const links =
    user?.role === 'admin' ? adminLinks :
    user?.role === 'entrepreneur' ? entrepreneurLinks :
    customerLinks;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen flex bg-stone-50">
      {/* Desktop sidebar — fixed */}
      <aside className="hidden md:flex flex-col w-56 fixed h-full z-30">
        <SidebarContent links={links} user={user} onLogout={handleLogout} onClose={null} />
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile drawer */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 md:hidden transition-transform duration-300 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <SidebarContent links={links} user={user} onLogout={handleLogout} onClose={() => setMobileOpen(false)} />
      </aside>

      {/* Main content */}
      <div className="flex-1 md:ml-56 flex flex-col min-h-screen">
        {/* Mobile top bar */}
        <div className="md:hidden sticky top-0 z-20 bg-white border-b border-stone-200 px-4 h-12 flex items-center justify-between">
          <button onClick={() => setMobileOpen(true)} className="p-1 text-stone-600">
            <Menu size={20} />
          </button>
          <span className="text-sm font-bold">
            <span className="text-amber-600">Hunar</span><span className="text-stone-800">Hub</span>
          </span>
          <div className="w-7 h-7 rounded-full bg-amber-100 flex items-center justify-center text-amber-700 font-semibold text-xs">
            {user?.name?.[0]?.toUpperCase()}
          </div>
        </div>

        {/* Page content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;

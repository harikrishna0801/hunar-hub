import Navbar from './Navbar';
import { Link } from 'react-router-dom';

const Footer = () => (
  <footer style={{ borderTop: '1px solid var(--color-border)', background: 'var(--color-rice)' }} className="mt-20">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <div className="grid sm:grid-cols-3 gap-10 mb-10">
        <div>
          <p className="text-xl font-bold mb-3">
            <span style={{ color: 'var(--color-amber)' }}>Hunar</span>
            <span style={{ color: 'var(--color-ink)' }}>Hub</span>
          </p>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--color-muted)' }}>
            A digital marketplace connecting skilled local micro-entrepreneurs with customers across India.
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest mb-4" style={{ color: 'var(--color-stone)' }}>Explore</p>
          <div className="space-y-2.5">
            {[['Find Entrepreneurs', '/entrepreneurs'], ['Browse Products', '/explore'], ['Categories', '/categories'], ['About', '/about']].map(([label, to]) => (
              <Link key={to} to={to} className="block text-sm transition-opacity hover:opacity-70" style={{ color: 'var(--color-muted)' }}>
                {label}
              </Link>
            ))}
          </div>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest mb-4" style={{ color: 'var(--color-stone)' }}>Join</p>
          <div className="space-y-2.5">
            {[['Register as Customer', '/register'], ['Become an Entrepreneur', '/register'], ['Sign In', '/login']].map(([label, to]) => (
              <Link key={to} to={to} className="block text-sm transition-opacity hover:opacity-70" style={{ color: 'var(--color-muted)' }}>
                {label}
              </Link>
            ))}
          </div>
        </div>
      </div>
      <div className="pt-6 border-t flex items-center justify-between" style={{ borderColor: 'var(--color-border)' }}>
        <p className="text-xs" style={{ color: 'var(--color-muted)' }}>© 2026 HunarHub. Empowering local craft.</p>
        <p className="text-xs" style={{ color: 'var(--color-muted)' }}>React · Node.js · PostgreSQL</p>
      </div>
    </div>
  </footer>
);

const PublicLayout = ({ children }) => (
  <div className="min-h-screen flex flex-col" style={{ background: 'var(--color-paper)' }}>
    <Navbar />
    <main className="flex-1">{children}</main>
    <Footer />
  </div>
);

export default PublicLayout;

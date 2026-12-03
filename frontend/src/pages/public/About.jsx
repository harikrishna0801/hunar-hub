import { Link } from 'react-router-dom';
import { Heart, ShieldCheck, Users, Lightbulb, TrendingUp, Globe } from 'lucide-react';

const About = () => (
  <div>
    {/* Hero */}
    <section style={{ background: 'var(--color-rice)', borderBottom: '1px solid var(--color-border)' }} className="py-20 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto text-center">
        <p className="text-xs font-semibold uppercase tracking-widest mb-4" style={{ color: 'var(--color-muted)' }}>About Us</p>
        <h1 className="font-serif text-4xl sm:text-5xl" style={{ color: 'var(--color-ink)', fontStyle: 'italic' }}>
          About <span style={{ color: 'var(--color-amber)' }}>HunarHub</span>
        </h1>
        <p className="mt-5 text-lg leading-relaxed" style={{ color: 'var(--color-stone)' }}>
          HunarHub is a digital marketplace that connects skilled local micro-entrepreneurs —
          tailors, potters, cobblers, artisans, and small vendors — with customers who want
          to discover, support, and buy from local talent.
        </p>
      </div>
    </section>

    {/* Problem we solve */}
    <section className="max-w-5xl mx-auto px-4 sm:px-6 py-16">
      <div className="grid md:grid-cols-2 gap-12 items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: 'var(--color-muted)' }}>The Challenge</p>
          <h2 className="text-2xl font-semibold mb-4" style={{ color: 'var(--color-ink)' }}>The Problem We Solve</h2>
          <p className="text-sm leading-relaxed mb-4" style={{ color: 'var(--color-stone)' }}>
            Millions of micro-entrepreneurs across India possess valuable skills but lack digital
            visibility. Most rely on foot traffic or word-of-mouth, which severely limits their
            income and reach.
          </p>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--color-stone)' }}>
            They have no structured way to accept service requests or orders online, no way
            to showcase their work, and no platform to build a customer base beyond their
            immediate neighborhood.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {[
            { icon: Globe, label: 'No Digital Presence' },
            { icon: Users, label: 'Limited Customer Reach' },
            { icon: TrendingUp, label: 'Restricted Income Growth' },
            { icon: ShieldCheck, label: 'No Price Transparency' },
          ].map(({ icon: Icon, label }) => (
            <div key={label} className="border p-4 flex flex-col items-center text-center gap-2" style={{ borderColor: 'var(--color-border)', background: 'var(--color-rice)' }}>
              <Icon size={24} style={{ color: 'var(--color-amber)' }} aria-hidden="true" />
              <p className="text-xs font-medium" style={{ color: 'var(--color-stone)' }}>{label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* What we do */}
    <section style={{ background: 'var(--color-rice)', borderTop: '1px solid var(--color-border)', borderBottom: '1px solid var(--color-border)' }} className="py-16 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: 'var(--color-muted)' }}>The Platform</p>
          <h2 className="text-2xl font-semibold" style={{ color: 'var(--color-ink)' }}>What HunarHub Does</h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              emoji: '🪡',
              title: 'Services Marketplace',
              desc: 'Customers can browse local tailors, cobblers, and other skilled entrepreneurs and request services directly.',
            },
            {
              emoji: '🏺',
              title: 'Handmade Products',
              desc: 'Entrepreneurs list their handmade products — pottery, crafts, artisan goods — and customers buy directly from the maker.',
            },
            {
              emoji: '⭐',
              title: 'Ratings & Reviews',
              desc: 'After every completed service or order, customers leave reviews. This builds trust and helps great entrepreneurs stand out.',
            },
            {
              emoji: '📊',
              title: 'Earnings Dashboard',
              desc: 'Entrepreneurs see their orders, service requests, and revenue in one clean dashboard.',
            },
            {
              emoji: '✅',
              title: 'Admin Verification',
              desc: 'Admins review and verify entrepreneur profiles, ensuring quality and trust on the platform.',
            },
            {
              emoji: '🔍',
              title: 'Search & Filter',
              desc: 'Customers can filter by category, location, and price to find exactly the right local expert.',
            },
          ].map((item) => (
            <div key={item.title} className="border bg-white p-5" style={{ borderColor: 'var(--color-border)' }}>
              <span className="text-3xl" aria-hidden="true">{item.emoji}</span>
              <h3 className="font-semibold mt-3 mb-2" style={{ color: 'var(--color-ink)' }}>{item.title}</h3>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--color-muted)' }}>{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* Mission */}
    <section style={{ background: 'var(--color-ink)', color: 'white' }} className="py-16 px-4 sm:px-6 text-center">
      <div className="max-w-2xl mx-auto">
        <Heart size={40} className="mx-auto mb-4 opacity-80" aria-hidden="true" />
        <p className="text-xs font-semibold uppercase tracking-widest mb-4" style={{ color: 'rgba(255,255,255,0.5)' }}>Our Mission</p>
        <h2 className="font-serif italic text-3xl mb-4" style={{ color: 'white' }}>Empowering local talent</h2>
        <p className="text-lg leading-relaxed" style={{ color: 'rgba(255,255,255,0.8)' }}>
          To digitally empower every local micro-entrepreneur in India — preserving traditional
          skills, increasing incomes, and building stronger local economies one transaction at a time.
        </p>
      </div>
    </section>

    {/* Tech stack (good for placement showcase) */}
    <section className="max-w-4xl mx-auto px-4 sm:px-6 py-16">
      <div className="text-center mb-10">
        <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: 'var(--color-muted)' }}>Under the Hood</p>
        <h2 className="text-2xl font-semibold mb-3" style={{ color: 'var(--color-ink)' }}>Built With</h2>
        <p className="text-sm" style={{ color: 'var(--color-stone)' }}>A modern, production-ready full-stack architecture</p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
        {[
          { name: 'React + Vite', role: 'Frontend' },
          { name: 'Tailwind CSS', role: 'UI' },
          { name: 'Node.js + Express', role: 'Backend' },
          { name: 'PostgreSQL', role: 'Database' },
          { name: 'JWT', role: 'Authentication' },
          { name: 'REST API', role: 'Communication' },
          { name: 'bcrypt', role: 'Security' },
          { name: 'Vercel / Render', role: 'Deployment' },
        ].map((t) => (
          <div key={t.name} className="bg-white border p-4" style={{ borderColor: 'var(--color-border)' }}>
            <p className="font-semibold text-sm" style={{ color: 'var(--color-ink)' }}>{t.name}</p>
            <p className="text-xs mt-1" style={{ color: 'var(--color-muted)' }}>{t.role}</p>
          </div>
        ))}
      </div>
    </section>

    {/* CTA */}
    <section style={{ background: 'var(--color-rice)', borderTop: '1px solid var(--color-border)' }} className="py-16 px-4 sm:px-6 text-center">
      <h2 className="text-2xl font-semibold mb-3" style={{ color: 'var(--color-ink)' }}>Ready to get started?</h2>
      <p className="text-sm mb-6" style={{ color: 'var(--color-stone)' }}>Join HunarHub as a customer or entrepreneur today.</p>
      <div className="flex justify-center gap-3 flex-wrap">
        <Link to="/register" className="px-6 py-3 text-sm font-medium text-white transition-opacity hover:opacity-90" style={{ background: 'var(--color-ink)' }}>
          Create Account
        </Link>
        <Link to="/entrepreneurs" className="px-6 py-3 text-sm font-medium border transition-colors hover:border-stone-500" style={{ borderColor: 'var(--color-border)', color: 'var(--color-stone)', background: 'white' }}>
          Explore Entrepreneurs
        </Link>
      </div>
    </section>
  </div>
);

export default About;

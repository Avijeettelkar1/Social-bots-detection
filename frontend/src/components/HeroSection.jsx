import { motion } from 'framer-motion';

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] },
});

export default function HeroSection() {
  return (
    <section className="dot-grid" style={{ position: 'relative', padding: '100px 24px 80px', overflow: 'hidden' }}>
      {/* Glow orbs */}
      <div className="orb" style={{ width: 600, height: 400, top: -100, left: '50%', transform: 'translateX(-50%)', background: 'radial-gradient(ellipse, rgba(59,130,246,0.06) 0%, transparent 70%)' }} />
      <div className="orb" style={{ width: 400, height: 300, top: 50, left: '20%', background: 'radial-gradient(ellipse, rgba(124,58,237,0.05) 0%, transparent 70%)' }} />

      <div style={{ maxWidth: 720, margin: '0 auto', textAlign: 'center', position: 'relative' }}>
        {/* Badge */}
        <motion.div {...fadeUp(0)} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 16px', borderRadius: 99, border: '1px solid rgba(59,130,246,0.2)', background: 'rgba(59,130,246,0.06)', marginBottom: 32 }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#3b82f6', display: 'inline-block' }} />
          <span style={{ fontSize: 12, fontWeight: 600, color: '#60a5fa', letterSpacing: '0.05em', textTransform: 'uppercase' }}>Deep Learning Research Project</span>
        </motion.div>

        {/* Headline */}
        <motion.h1 {...fadeUp(0.08)} style={{ fontSize: 'clamp(40px, 6vw, 72px)', fontWeight: 900, lineHeight: 1.06, letterSpacing: '-2px', color: '#f8fafc', marginBottom: 24 }}>
          Is this account{' '}
          <span className="text-gradient">a bot</span>
          <br />or a real person?
        </motion.h1>

        {/* Sub */}
        <motion.p {...fadeUp(0.14)} style={{ fontSize: 18, color: '#64748b', lineHeight: 1.7, marginBottom: 48, maxWidth: 520, margin: '0 auto 48px' }}>
          Paste any social media account's details and our{' '}
          <span style={{ color: '#94a3b8' }}>CNN + LightGBM ensemble</span> will analyze it
          using TF-IDF tweet features and account metadata.
        </motion.p>

        {/* CTAs */}
        <motion.div {...fadeUp(0.2)} style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <a href="#analyzer" style={{
            padding: '13px 28px', borderRadius: 12, background: '#2563eb',
            color: '#fff', fontWeight: 600, fontSize: 14, textDecoration: 'none',
            transition: 'background 0.15s, transform 0.1s',
            display: 'inline-flex', alignItems: 'center', gap: 8,
          }}
            onMouseEnter={e => e.currentTarget.style.background = '#1d4ed8'}
            onMouseLeave={e => e.currentTarget.style.background = '#2563eb'}
          >
            Analyze an Account
            <span style={{ opacity: 0.7 }}>↓</span>
          </a>
          <a href="#metrics" style={{
            padding: '13px 28px', borderRadius: 12,
            border: '1px solid rgba(255,255,255,0.08)',
            color: '#94a3b8', fontWeight: 500, fontSize: 14, textDecoration: 'none',
            transition: 'border-color 0.15s, color 0.15s',
          }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.16)'; e.currentTarget.style.color = '#e2e8f0'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'; e.currentTarget.style.color = '#94a3b8'; }}
          >
            View Model Results
          </a>
        </motion.div>

        {/* Stats strip */}
        <motion.div {...fadeUp(0.28)} style={{
          marginTop: 64,
          display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)',
          borderRadius: 16, overflow: 'hidden',
          border: '1px solid rgba(255,255,255,0.06)',
          background: 'rgba(255,255,255,0.02)',
        }}>
          {[
            { n: '4,000', label: 'Labeled samples' },
            { n: '517', label: 'Input features' },
            { n: '4', label: 'Models trained' },
            { n: 'F1', label: 'Primary metric' },
          ].map(({ n, label }, i) => (
            <div key={label} style={{
              padding: '20px 16px',
              borderRight: i < 3 ? '1px solid rgba(255,255,255,0.05)' : 'none',
            }}>
              <div style={{ fontSize: 24, fontWeight: 800, color: '#f8fafc', letterSpacing: '-0.5px' }}>{n}</div>
              <div style={{ fontSize: 12, color: '#475569', marginTop: 4 }}>{label}</div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

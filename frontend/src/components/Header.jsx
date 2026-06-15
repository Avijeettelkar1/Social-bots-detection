import { motion } from 'framer-motion';

export default function Header({ online }) {
  return (
    <motion.header
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      style={{
        position: 'sticky', top: 0, zIndex: 50,
        background: 'rgba(7,11,20,0.8)',
        backdropFilter: 'blur(16px)',
        borderBottom: '1px solid rgba(255,255,255,0.05)',
      }}
    >
      <div style={{ maxWidth: 1120, margin: '0 auto', padding: '0 24px', height: 60, display: 'flex', alignItems: 'center', gap: 32 }}>
        {/* Brand */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 32, height: 32, borderRadius: 8,
            background: 'linear-gradient(135deg, #1d4ed8, #7c3aed)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 15,
          }}>🛡️</div>
          <span style={{ fontWeight: 700, fontSize: 15, color: '#f8fafc', letterSpacing: '-0.3px' }}>BotGuard</span>
        </div>

        {/* Nav */}
        <nav style={{ display: 'flex', gap: 4, marginLeft: 8 }}>
          {[['Analyzer', '#analyzer'], ['Metrics', '#metrics'], ['How it Works', '#how-it-works']].map(([label, href]) => (
            <a key={label} href={href} style={{
              padding: '6px 12px', borderRadius: 8, fontSize: 13, fontWeight: 500,
              color: '#64748b', textDecoration: 'none', transition: 'color 0.15s',
            }}
              onMouseEnter={e => e.target.style.color = '#e2e8f0'}
              onMouseLeave={e => e.target.style.color = '#64748b'}
            >{label}</a>
          ))}
        </nav>

        {/* Status */}
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '5px 12px', borderRadius: 99,
            background: online ? 'rgba(34,197,94,0.08)' : 'rgba(239,68,68,0.08)',
            border: `1px solid ${online ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.2)'}`,
            fontSize: 12, fontWeight: 500,
            color: online ? '#4ade80' : '#f87171',
          }}>
            <span style={{
              width: 6, height: 6, borderRadius: '50%',
              background: online ? '#22c55e' : '#ef4444',
              display: 'inline-block',
            }} />
            {online ? 'Model Live' : 'Offline'}
          </div>
          <div style={{
            padding: '5px 12px', borderRadius: 99,
            background: 'rgba(59,130,246,0.08)',
            border: '1px solid rgba(59,130,246,0.15)',
            fontSize: 12, fontWeight: 500, color: '#60a5fa',
          }}>
            CNN + LightGBM
          </div>
        </div>
      </div>
    </motion.header>
  );
}

import { motion } from 'framer-motion';

const STEPS = [
  {
    num: '01', icon: '🧹', color: '#3b82f6',
    title: 'NLP Text Cleaning',
    what: 'Raw tweet text is cleaned: lowercased, URLs replaced with a "url" token, mentions stripped, and punctuation removed.',
    why: 'Reduces vocabulary noise so TF-IDF focuses on meaningful word patterns, not noise.',
  },
  {
    num: '02', icon: '📊', color: '#8b5cf6',
    title: 'TF-IDF Vectorization',
    what: '500 unigram + bigram TF-IDF features with sublinear TF scaling. Combined with 17 derived numerical features (followers ratio, statuses/day, bio length, URL density).',
    why: 'Gives the model a 517-dimensional view of both what the account says and how it behaves.',
  },
  {
    num: '03', icon: '🔬', color: '#ec4899',
    title: 'Train & Compare Models',
    what: 'Four models trained: Logistic Regression (baseline), Decision Tree, 1D-CNN, and LightGBM. All compared on F1-score for the bot class.',
    why: 'F1-score is used instead of accuracy because the dataset is class-imbalanced — accuracy can be misleading.',
  },
  {
    num: '04', icon: '⚡', color: '#10b981',
    title: 'CNN + GBM Ensemble',
    what: 'CNN and LightGBM predictions are combined via soft-voting (50/50 weight). The final score is the average of both model outputs.',
    why: 'The ensemble achieves better precision-recall balance than either model alone, outperforming the logistic regression baseline.',
  },
];

export default function AboutSection() {
  return (
    <section id="how-it-works" style={{ padding: '80px 0' }}>
      <div style={{ maxWidth: 1120, margin: '0 auto', padding: '0 24px' }}>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 56 }}>
          <motion.div
            initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '5px 14px', borderRadius: 99, border: '1px solid rgba(255,255,255,0.07)', background: 'rgba(255,255,255,0.03)', fontSize: 11, fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 18 }}
          >
            The Pipeline
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.06 }}
            style={{ fontSize: 36, fontWeight: 900, color: '#f8fafc', letterSpacing: '-1px', marginBottom: 14 }}
          >
            How Bot Detection Works
          </motion.h2>
          <motion.p
            initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.1 }}
            style={{ fontSize: 16, color: '#475569', maxWidth: 500, margin: '0 auto' }}
          >
            From raw tweet text to a final bot/human verdict — four stages explained.
          </motion.p>
        </div>

        {/* Steps */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          {STEPS.map(({ num, icon, color, title, what, why }, i) => (
            <motion.div
              key={num}
              initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ delay: i * 0.08 }}
              style={{
                padding: '28px', borderRadius: 18, position: 'relative', overflow: 'hidden',
                border: `1px solid ${color}20`,
                background: `${color}05`,
              }}
            >
              {/* Big number bg */}
              <span style={{ position: 'absolute', right: 20, top: 10, fontSize: 80, fontWeight: 900, color: `${color}10`, lineHeight: 1, userSelect: 'none', pointerEvents: 'none' }}>{num}</span>

              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16, position: 'relative' }}>
                <span style={{ fontSize: 22 }}>{icon}</span>
                <span style={{ fontSize: 11, fontWeight: 700, color, textTransform: 'uppercase', letterSpacing: '0.08em', background: `${color}15`, padding: '4px 10px', borderRadius: 99 }}>Step {num}</span>
              </div>

              <h3 style={{ fontSize: 17, fontWeight: 700, color: '#f1f5f9', marginBottom: 10, position: 'relative' }}>{title}</h3>
              <p style={{ fontSize: 13, color: '#64748b', lineHeight: 1.7, marginBottom: 12, position: 'relative' }}>{what}</p>
              <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start', position: 'relative' }}>
                <span style={{ fontSize: 11, color, fontWeight: 700, marginTop: 1, flexShrink: 0 }}>WHY</span>
                <p style={{ fontSize: 12, color: '#475569', lineHeight: 1.6 }}>{why}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Data flow strip */}
        <motion.div
          initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 }}
          style={{ marginTop: 24, padding: '20px 28px', borderRadius: 16, border: '1px solid rgba(255,255,255,0.06)', background: 'rgba(255,255,255,0.02)' }}
        >
          <p style={{ fontSize: 11, fontWeight: 700, color: '#334155', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 12 }}>Data Flow</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', fontFamily: 'monospace', fontSize: 12 }}>
            {[
              { text: 'Tweet Text', c: '#60a5fa' },
              { text: '→', c: '#1e293b' },
              { text: 'NLP Clean', c: '#60a5fa' },
              { text: '→', c: '#1e293b' },
              { text: 'TF-IDF (500d)', c: '#a78bfa' },
              { text: '+', c: '#1e293b' },
              { text: 'Meta Features (17d)', c: '#a78bfa' },
              { text: '→', c: '#1e293b' },
              { text: 'Vector (517d)', c: '#94a3b8' },
              { text: '→', c: '#1e293b' },
              { text: 'CNN', c: '#3b82f6' },
              { text: '╮', c: '#1e293b' },
              { text: 'GBM', c: '#10b981' },
              { text: '╯', c: '#1e293b' },
              { text: '→', c: '#1e293b' },
              { text: 'Soft Vote', c: '#ec4899' },
              { text: '→', c: '#1e293b' },
              { text: 'Bot / Human', c: '#f8fafc' },
            ].map(({ text, c }, i) => (
              <span key={i} style={{ color: c }}>{text}</span>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

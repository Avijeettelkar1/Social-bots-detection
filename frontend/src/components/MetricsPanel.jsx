import { motion } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell,
} from 'recharts';

const MODELS = {
  logistic_regression: { label: 'Logistic Reg.', color: '#6366f1', icon: '📐', note: 'Baseline' },
  decision_tree:       { label: 'Decision Tree', color: '#f59e0b', icon: '🌳', note: 'Interpretable' },
  cnn:                 { label: 'CNN',           color: '#3b82f6', icon: '🧠', note: 'Deep learning' },
  xgboost:             { label: 'LightGBM',      color: '#10b981', icon: '🌲', note: 'Gradient boosting' },
  ensemble:            { label: 'Ensemble',      color: '#ec4899', icon: '⚡', note: 'CNN + LightGBM' },
};

const Tooltip_ = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: '#0d1424', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, padding: '10px 14px', fontSize: 12 }}>
      <p style={{ color: '#94a3b8', fontWeight: 600, marginBottom: 6 }}>{label}</p>
      {payload.map(p => (
        <div key={p.dataKey} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
          <span style={{ width: 8, height: 8, borderRadius: 2, background: p.fill, display: 'inline-block' }} />
          <span style={{ color: '#64748b' }}>F1:</span>
          <span style={{ color: '#f1f5f9', fontWeight: 700 }}>{p.value.toFixed(1)}%</span>
        </div>
      ))}
    </div>
  );
};

function MetricCard({ label, value, color, icon, delay }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}
      style={{ padding: '24px 20px', borderRadius: 16, border: '1px solid rgba(255,255,255,0.06)', background: 'rgba(255,255,255,0.02)', textAlign: 'center' }}>
      <div style={{ fontSize: 20, marginBottom: 10 }}>{icon}</div>
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: delay + 0.3 }}
        style={{ fontSize: 32, fontWeight: 900, color, letterSpacing: '-1px', lineHeight: 1 }}
      >
        {(value * 100).toFixed(1)}%
      </motion.div>
      <div style={{ fontSize: 12, color: '#475569', marginTop: 6, textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600 }}>{label}</div>
    </motion.div>
  );
}

export default function MetricsPanel({ results }) {
  if (!results) return (
    <div style={{ textAlign: 'center', padding: '60px 0', color: '#475569' }}>
      <div style={{ fontSize: 40, marginBottom: 16 }}>📊</div>
      <p style={{ fontWeight: 600, color: '#64748b', marginBottom: 8 }}>No training results found</p>
      <p style={{ fontSize: 13 }}>Run <code style={{ background: 'rgba(255,255,255,0.05)', padding: '2px 8px', borderRadius: 6, color: '#94a3b8' }}>python model/train.py</code> first</p>
    </div>
  );

  const ens = results.ensemble;
  const cm = ens?.confusion_matrix;

  const barData = Object.entries(results)
    .filter(([k]) => k !== 'ensemble')
    .map(([key, val]) => ({
      name: MODELS[key]?.label || key,
      f1: +(val.f1 * 100).toFixed(1),
      color: MODELS[key]?.color || '#6366f1',
    }));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>

      {/* Ensemble headline */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
          <div style={{ fontSize: 20 }}>⚡</div>
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: '#f1f5f9', lineHeight: 1 }}>CNN + LightGBM Ensemble</h3>
            <p style={{ fontSize: 12, color: '#475569', marginTop: 3 }}>Evaluated on 800-sample held-out test set · F1 is the primary metric</p>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
          <MetricCard label="F1 Score" value={ens.f1} color="#ec4899" icon="🎯" delay={0.0} />
          <MetricCard label="Precision" value={ens.precision} color="#3b82f6" icon="🔬" delay={0.06} />
          <MetricCard label="Recall" value={ens.recall} color="#10b981" icon="📡" delay={0.12} />
          <MetricCard label="Accuracy" value={ens.accuracy} color="#f59e0b" icon="✓" delay={0.18} />
        </div>
        <p style={{ fontSize: 12, color: '#334155', marginTop: 12 }}>
          ★ <strong style={{ color: '#475569' }}>Why F1?</strong> — Accuracy is misleading on imbalanced datasets. F1-score balances precision (not crying wolf) and recall (not missing bots).
        </p>
      </div>

      {/* Model comparison + confusion matrix */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>

        {/* Bar chart */}
        <div style={{ padding: '24px', borderRadius: 16, border: '1px solid rgba(255,255,255,0.06)', background: 'rgba(255,255,255,0.02)' }}>
          <h3 style={{ fontSize: 13, fontWeight: 700, color: '#f1f5f9', marginBottom: 4 }}>F1 Score by Model</h3>
          <p style={{ fontSize: 12, color: '#475569', marginBottom: 20 }}>Baseline models vs deep learning</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={barData} barSize={28} margin={{ top: 0, right: 0, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="2 4" stroke="rgba(255,255,255,0.04)" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: '#475569', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 105]} tick={{ fill: '#475569', fontSize: 11 }} axisLine={false} tickLine={false} unit="%" />
              <Tooltip content={<Tooltip_ />} cursor={{ fill: 'rgba(255,255,255,0.02)' }} />
              <Bar dataKey="f1" radius={[6, 6, 0, 0]}>
                {barData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Right column: model cards + confusion matrix */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>

          {/* Confusion matrix */}
          {cm && (
            <div style={{ padding: '20px', borderRadius: 16, border: '1px solid rgba(255,255,255,0.06)', background: 'rgba(255,255,255,0.02)' }}>
              <h3 style={{ fontSize: 13, fontWeight: 700, color: '#f1f5f9', marginBottom: 4 }}>Confusion Matrix</h3>
              <p style={{ fontSize: 12, color: '#475569', marginBottom: 16 }}>Ensemble · rows = actual · cols = predicted</p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                {[
                  { label: 'True Human', value: cm[0][0], good: true },
                  { label: 'False Bot', value: cm[0][1], good: false },
                  { label: 'False Human', value: cm[1][0], good: false },
                  { label: 'True Bot', value: cm[1][1], good: true },
                ].map(cell => (
                  <div key={cell.label} style={{
                    padding: '14px', borderRadius: 12, textAlign: 'center',
                    background: cell.good ? 'rgba(34,197,94,0.06)' : 'rgba(239,68,68,0.04)',
                    border: `1px solid ${cell.good ? 'rgba(34,197,94,0.15)' : 'rgba(239,68,68,0.1)'}`,
                  }}>
                    <div style={{ fontSize: 24, fontWeight: 900, color: cell.good ? '#4ade80' : '#475569' }}>{cell.value}</div>
                    <div style={{ fontSize: 11, color: '#475569', marginTop: 4 }}>{cell.label}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* All models F1 list */}
          <div style={{ padding: '20px', borderRadius: 16, border: '1px solid rgba(255,255,255,0.06)', background: 'rgba(255,255,255,0.02)', flex: 1 }}>
            <h3 style={{ fontSize: 13, fontWeight: 700, color: '#f1f5f9', marginBottom: 14 }}>All Models — F1 Score</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {Object.entries(results).map(([key, val]) => {
                const m = MODELS[key];
                if (!m) return null;
                const pct = (val.f1 * 100).toFixed(1);
                const isEns = key === 'ensemble';
                return (
                  <div key={key} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: isEns ? '8px 10px' : '4px 0', borderRadius: isEns ? 8 : 0, background: isEns ? 'rgba(236,72,153,0.06)' : 'none', border: isEns ? '1px solid rgba(236,72,153,0.15)' : 'none' }}>
                    <span style={{ fontSize: 14 }}>{m.icon}</span>
                    <div style={{ flex: 1, height: 4, borderRadius: 99, background: 'rgba(255,255,255,0.05)', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${pct}%`, background: m.color, borderRadius: 99 }} />
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 700, color: m.color, minWidth: 40, textAlign: 'right' }}>{pct}%</span>
                    <span style={{ fontSize: 11, color: '#334155', minWidth: 90 }}>{m.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

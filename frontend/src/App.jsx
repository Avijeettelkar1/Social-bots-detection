import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Header from './components/Header';
import HeroSection from './components/HeroSection';
import AccountForm from './components/AccountForm';
import PredictionResult from './components/PredictionResult';
import MetricsPanel from './components/MetricsPanel';
import AboutSection from './components/AboutSection';
import { api } from './api';

const SECTION_LABEL = {
  display: 'flex', alignItems: 'center', gap: 16, marginBottom: 40,
};
const DIVIDER_LINE = { flex: 1, height: 1, background: 'rgba(255,255,255,0.05)' };
const SECTION_TAG = {
  fontSize: 11, fontWeight: 700, color: '#334155',
  textTransform: 'uppercase', letterSpacing: '0.1em', whiteSpace: 'nowrap',
};

export default function App() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [examples, setExamples] = useState(null);
  const [online, setOnline] = useState(null);

  useEffect(() => {
    api.health().then(() => setOnline(true)).catch(() => setOnline(false));
    api.results().then(r => setMetrics(r.data)).catch(() => {});
    api.examples().then(r => setExamples(r.data)).catch(() => {});
  }, []);

  async function handleSubmit(form) {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await api.predict(form);
      setResult(res.data);
    } catch (e) {
      setError(e.response?.data?.detail || 'Cannot connect to backend on port 8000.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: '#070b14' }}>
      <Header online={online === true} />

      <HeroSection />

      <div style={{ maxWidth: 1120, margin: '0 auto', padding: '0 24px' }}>

        {/* ── Offline banner ── */}
        <AnimatePresence>
          {online === false && (
            <motion.div
              initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              style={{
                display: 'flex', alignItems: 'flex-start', gap: 12,
                padding: '14px 18px', borderRadius: 12, marginBottom: 32,
                background: 'rgba(234,179,8,0.05)', border: '1px solid rgba(234,179,8,0.15)',
              }}
            >
              <span style={{ color: '#ca8a04', fontSize: 14, flexShrink: 0 }}>⚠</span>
              <p style={{ fontSize: 13, color: '#92400e' }}>
                <strong style={{ color: '#ca8a04' }}>Backend is offline. </strong>
                Start it:{' '}
                <code style={{ background: 'rgba(0,0,0,0.3)', padding: '2px 8px', borderRadius: 6, color: '#fde68a', fontSize: 12 }}>
                  cd backend && python -m uvicorn api.main:app --reload --port 8000
                </code>
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Analyzer ── */}
        <section id="analyzer" style={{ paddingTop: 32, paddingBottom: 80 }}>
          <div style={SECTION_LABEL}>
            <div style={DIVIDER_LINE} />
            <span style={SECTION_TAG}>Account Analyzer</span>
            <div style={DIVIDER_LINE} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, alignItems: 'start' }}>

            {/* Form card */}
            <div style={{
              borderRadius: 20, border: '1px solid rgba(255,255,255,0.07)',
              background: 'rgba(255,255,255,0.02)', padding: 28,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24, paddingBottom: 20, borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#3b82f6' }} />
                <span style={{ fontSize: 14, fontWeight: 700, color: '#f1f5f9' }}>Enter Account Details</span>
                <span style={{ marginLeft: 'auto', fontSize: 11, color: '#334155' }}>All fields optional</span>
              </div>
              <AccountForm onSubmit={handleSubmit} loading={loading} examples={examples} />
            </div>

            {/* Result panel */}
            <div>
              <AnimatePresence mode="wait">
                {error ? (
                  <motion.div key="error" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                    style={{ padding: '16px 20px', borderRadius: 14, border: '1px solid rgba(239,68,68,0.2)', background: 'rgba(239,68,68,0.05)', display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                    <span style={{ color: '#f87171', flexShrink: 0 }}>✕</span>
                    <p style={{ fontSize: 13, color: '#f87171', lineHeight: 1.6 }}>{error}</p>
                  </motion.div>
                ) : loading ? (
                  <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    style={{ borderRadius: 20, border: '1px solid rgba(59,130,246,0.15)', background: 'rgba(59,130,246,0.04)', padding: 32 }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, paddingTop: 20, paddingBottom: 20 }}>
                      <div className="spin" style={{ width: 40, height: 40, borderRadius: '50%', border: '3px solid rgba(59,130,246,0.2)', borderTopColor: '#3b82f6' }} />
                      <p style={{ color: '#475569', fontSize: 14 }}>Running CNN + LightGBM inference…</p>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 8 }}>
                      {['Extracting TF-IDF features', 'Running CNN forward pass', 'Running LightGBM inference', 'Computing ensemble vote'].map((s, i) => (
                        <div key={s} className="skeleton" style={{ height: 12, borderRadius: 99, opacity: 0.6 - i * 0.1 }} />
                      ))}
                    </div>
                  </motion.div>
                ) : result ? (
                  <motion.div key="result" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <PredictionResult result={result} />
                  </motion.div>
                ) : (
                  <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    style={{
                      minHeight: 420, borderRadius: 20, border: '1px dashed rgba(255,255,255,0.06)',
                      background: 'rgba(255,255,255,0.01)', display: 'flex', flexDirection: 'column',
                      alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 40,
                    }}>
                    <div style={{ fontSize: 44, marginBottom: 16 }}>🤖</div>
                    <p style={{ fontSize: 16, fontWeight: 600, color: '#334155', marginBottom: 8 }}>No analysis yet</p>
                    <p style={{ fontSize: 13, color: '#1e293b', lineHeight: 1.7, maxWidth: 260 }}>
                      Fill in the form on the left, or click one of the quick examples to instantly load a sample account.
                    </p>
                    <div style={{ marginTop: 28, display: 'flex', flexDirection: 'column', gap: 8, width: '100%', maxWidth: 260 }}>
                      {['🧠 CNN score', '🌲 LightGBM score', '⚡ Ensemble verdict'].map(s => (
                        <div key={s} className="skeleton" style={{ height: 36, borderRadius: 10, width: '100%' }} />
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </section>

        {/* ── Metrics ── */}
        <section id="metrics" style={{ paddingBottom: 80 }}>
          <div style={SECTION_LABEL}>
            <div style={DIVIDER_LINE} />
            <span style={SECTION_TAG}>Training Metrics</span>
            <div style={DIVIDER_LINE} />
          </div>
          <MetricsPanel results={metrics} />
        </section>
      </div>

      {/* ── How it works ── */}
      <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
        <AboutSection />
      </div>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid rgba(255,255,255,0.04)', padding: '36px 24px', textAlign: 'center' }}>
        <p style={{ fontSize: 13, color: '#1e293b' }}>BotGuard — CNN + LightGBM Ensemble · TF-IDF + Account Metadata · Deep Learning Project</p>
      </footer>
    </div>
  );
}

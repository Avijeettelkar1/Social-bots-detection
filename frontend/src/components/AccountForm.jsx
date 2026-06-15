import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const DEFAULT = {
  screen_name: '', name: '', description: '',
  followers_count: 500, friends_count: 400, statuses_count: 1200,
  favourites_count: 3000, listed_count: 8, account_age_days: 730,
  verified: 0, has_profile_image: 1, has_url: 0,
  default_profile: 0, geo_enabled: 0, tweet_text: '',
};

const NUM = new Set(['followers_count','friends_count','statuses_count','favourites_count',
  'listed_count','account_age_days','verified','has_profile_image','has_url','default_profile','geo_enabled']);

const LABEL_STYLE = { fontSize: 12, fontWeight: 600, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.07em', display: 'block', marginBottom: 7 };
const SECTION_STYLE = { marginBottom: 20 };

function SectionHeader({ children }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
      <span style={{ fontSize: 11, fontWeight: 700, color: '#334155', textTransform: 'uppercase', letterSpacing: '0.1em' }}>{children}</span>
      <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.04)' }} />
    </div>
  );
}

function Toggle({ label, name, value, onChange }) {
  const on = value === 1;
  return (
    <button type="button" onClick={() => onChange({ target: { name, value: on ? 0 : 1 } })}
      style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        width: '100%', background: 'none', border: 'none', cursor: 'pointer',
        padding: '10px 14px', borderRadius: 10,
        background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)',
        marginBottom: 6, transition: 'border-color 0.15s',
      }}
    >
      <span style={{ fontSize: 13, color: '#94a3b8', fontWeight: 500 }}>{label}</span>
      <div style={{
        width: 36, height: 20, borderRadius: 99, padding: '2px',
        background: on ? '#2563eb' : '#1e293b',
        transition: 'background 0.2s', flexShrink: 0,
        display: 'flex', alignItems: 'center',
      }}>
        <div style={{
          width: 16, height: 16, borderRadius: '50%', background: '#fff',
          transition: 'transform 0.2s',
          transform: on ? 'translateX(16px)' : 'translateX(0)',
          boxShadow: '0 1px 3px rgba(0,0,0,0.4)',
        }} />
      </div>
    </button>
  );
}

function NumInput({ label, name, value, onChange, unit }) {
  return (
    <div>
      <label style={LABEL_STYLE}>{label}{unit && <span style={{ textTransform: 'none', color: '#334155', marginLeft: 4 }}>({unit})</span>}</label>
      <input type="number" name={name} value={value} onChange={onChange} min={0} />
    </div>
  );
}

export default function AccountForm({ onSubmit, loading, examples }) {
  const [form, setForm] = useState(DEFAULT);
  const [showExamples, setShowExamples] = useState(true);

  function onChange(e) {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: NUM.has(name) ? Number(value) : value }));
  }

  function loadExample(ex) {
    const { label, ...rest } = ex;
    setForm({ ...DEFAULT, ...rest });
    setShowExamples(false);
  }

  const allExamples = examples ? [...(examples.bot_examples || []), ...(examples.human_examples || [])] : [];

  return (
    <form onSubmit={e => { e.preventDefault(); onSubmit(form); }} style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>

      {/* Quick examples */}
      {allExamples.length > 0 && (
        <div style={{ marginBottom: 24 }}>
          <button type="button" onClick={() => setShowExamples(v => !v)}
            style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 12, fontWeight: 600, color: '#475569', display: 'flex', alignItems: 'center', gap: 6, textTransform: 'uppercase', letterSpacing: '0.07em', padding: 0, marginBottom: 10 }}
          >
            ⚡ Quick examples
            <span style={{ fontSize: 10, opacity: 0.6 }}>{showExamples ? '▲' : '▼'}</span>
          </button>
          <AnimatePresence>
            {showExamples && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} style={{ overflow: 'hidden' }}>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', paddingBottom: 4 }}>
                  {allExamples.map(ex => {
                    const isBot = ex.label.toLowerCase().includes('bot');
                    return (
                      <button key={ex.label} type="button" onClick={() => loadExample(ex)} style={{
                        padding: '7px 14px', borderRadius: 99, fontSize: 12, fontWeight: 500, cursor: 'pointer',
                        border: `1px solid ${isBot ? 'rgba(239,68,68,0.25)' : 'rgba(34,197,94,0.25)'}`,
                        background: isBot ? 'rgba(239,68,68,0.06)' : 'rgba(34,197,94,0.06)',
                        color: isBot ? '#f87171' : '#4ade80',
                        transition: 'transform 0.1s',
                      }}
                        onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.03)'}
                        onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                      >
                        {isBot ? '🤖' : '👤'} {ex.label}
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Identity */}
      <div style={SECTION_STYLE}>
        <SectionHeader>Identity</SectionHeader>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 10 }}>
          <div>
            <label style={LABEL_STYLE}>Username</label>
            <input type="text" name="screen_name" value={form.screen_name} onChange={onChange} placeholder="handle" />
          </div>
          <div>
            <label style={LABEL_STYLE}>Display Name</label>
            <input type="text" name="name" value={form.name} onChange={onChange} placeholder="Full name" />
          </div>
        </div>
        <div>
          <label style={LABEL_STYLE}>Bio / Description</label>
          <input type="text" name="description" value={form.description} onChange={onChange} placeholder="What's in their bio?" />
        </div>
      </div>

      {/* Stats */}
      <div style={SECTION_STYLE}>
        <SectionHeader>Account Statistics</SectionHeader>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 10 }}>
          <NumInput label="Followers" name="followers_count" value={form.followers_count} onChange={onChange} />
          <NumInput label="Following" name="friends_count" value={form.friends_count} onChange={onChange} />
          <NumInput label="Total Posts" name="statuses_count" value={form.statuses_count} onChange={onChange} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
          <NumInput label="Total Likes" name="favourites_count" value={form.favourites_count} onChange={onChange} />
          <NumInput label="Listed In" name="listed_count" value={form.listed_count} onChange={onChange} />
          <NumInput label="Age" name="account_age_days" value={form.account_age_days} onChange={onChange} unit="days" />
        </div>
      </div>

      {/* Flags */}
      <div style={SECTION_STYLE}>
        <SectionHeader>Profile Flags</SectionHeader>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
          <Toggle label="Verified account" name="verified" value={form.verified} onChange={onChange} />
          <Toggle label="Has profile photo" name="has_profile_image" value={form.has_profile_image} onChange={onChange} />
          <Toggle label="Has website URL" name="has_url" value={form.has_url} onChange={onChange} />
          <Toggle label="Geo-location on" name="geo_enabled" value={form.geo_enabled} onChange={onChange} />
          <Toggle label="Default profile" name="default_profile" value={form.default_profile} onChange={onChange} />
        </div>
      </div>

      {/* Tweet text */}
      <div style={{ ...SECTION_STYLE, marginBottom: 28 }}>
        <SectionHeader>Recent Tweets</SectionHeader>
        <label style={LABEL_STYLE}>Paste 3–5 recent tweets <span style={{ textTransform: 'none', color: '#334155' }}>(this is the NLP feature)</span></label>
        <textarea name="tweet_text" value={form.tweet_text} onChange={onChange} rows={4} placeholder={"Paste some of their tweets here...\nThe more text, the better the TF-IDF analysis."} />
      </div>

      {/* Submit */}
      <button type="submit" disabled={loading} style={{
        width: '100%', padding: '14px', borderRadius: 12, border: 'none', cursor: loading ? 'not-allowed' : 'pointer',
        background: loading ? '#1e293b' : 'linear-gradient(135deg, #2563eb, #1d4ed8)',
        color: loading ? '#475569' : '#fff', fontWeight: 700, fontSize: 14,
        fontFamily: 'Inter, system-ui, sans-serif',
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
        transition: 'opacity 0.15s, transform 0.1s',
        boxShadow: loading ? 'none' : '0 4px 20px rgba(37,99,235,0.25)',
      }}
        onMouseEnter={e => { if (!loading) e.currentTarget.style.opacity = '0.9'; }}
        onMouseLeave={e => e.currentTarget.style.opacity = '1'}
      >
        {loading ? (
          <><span className="spin" style={{ display: 'inline-block', width: 16, height: 16, border: '2px solid #475569', borderTopColor: '#60a5fa', borderRadius: '50%' }} /> Analyzing…</>
        ) : (
          <>🔍 Analyze Account</>
        )}
      </button>
    </form>
  );
}

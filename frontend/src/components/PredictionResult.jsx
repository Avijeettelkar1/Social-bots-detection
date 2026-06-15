import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

function AnimatedRing({ probability, isBot }) {
  const size = 160;
  const stroke = 12;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const color = isBot ? '#ef4444' : '#22c55e';
  const glow = isBot ? 'rgba(239,68,68,0.3)' : 'rgba(34,197,94,0.3)';
  const pct = Math.round(probability * 100);

  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        {/* Track */}
        <circle cx={size/2} cy={size/2} r={r} fill="none"
          stroke="rgba(255,255,255,0.04)" strokeWidth={stroke} />
        {/* Progress */}
        <motion.circle cx={size/2} cy={size/2} r={r} fill="none"
          stroke={color} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={circ}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: circ * (1 - probability) }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
          style={{ filter: `drop-shadow(0 0 10px ${glow})` }}
        />
      </svg>
      {/* Center label */}
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <motion.span
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.6, duration: 0.4 }}
          style={{ fontSize: 34, fontWeight: 900, color, lineHeight: 1, letterSpacing: '-1px' }}
        >
          {pct}%
        </motion.span>
        <span style={{ fontSize: 11, color: '#475569', marginTop: 3 }}>bot score</span>
      </div>
    </div>
  );
}

function ScoreBar({ label, value, color, delay }) {
  const pct = Math.round(value * 100);
  return (
    <motion.div initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay, duration: 0.4 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 7 }}>
        <span style={{ fontSize: 12, fontWeight: 500, color: '#64748b' }}>{label}</span>
        <span style={{ fontSize: 13, fontWeight: 700, color }}>{pct}%</span>
      </div>
      <div style={{ height: 5, borderRadius: 99, background: 'rgba(255,255,255,0.04)', overflow: 'hidden' }}>
        <motion.div
          style={{ height: '100%', borderRadius: 99, background: color, boxShadow: `0 0 8px ${color}50` }}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ delay: delay + 0.1, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>
    </motion.div>
  );
}

export default function PredictionResult({ result }) {
  if (!result) return null;
  const { is_bot, bot_probability, cnn_probability, xgboost_probability, confidence } = result;

  const color = is_bot ? '#ef4444' : '#22c55e';
  const bgColor = is_bot ? 'rgba(239,68,68,0.04)' : 'rgba(34,197,94,0.04)';
  const borderColor = is_bot ? 'rgba(239,68,68,0.16)' : 'rgba(34,197,94,0.16)';
  const humanPct = Math.round((1 - bot_probability) * 100);
  const botPct = Math.round(bot_probability * 100);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      style={{ borderRadius: 20, border: `1px solid ${borderColor}`, background: bgColor, overflow: 'hidden' }}
    >
      {/* Top verdict */}
      <div style={{ padding: '32px 32px 24px', display: 'flex', alignItems: 'center', gap: 28 }}>
        <AnimatedRing probability={bot_probability} isBot={is_bot} />

        <div style={{ flex: 1 }}>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
            style={{ fontSize: 11, fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 10 }}>
            Verdict
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.35 }}
            style={{ fontSize: 36, fontWeight: 900, color, letterSpacing: '-1px', lineHeight: 1.1, marginBottom: 10 }}
          >
            {is_bot ? '🤖 Bot Detected' : '✅ Likely Human'}
          </motion.h2>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.45 }}
            style={{ fontSize: 14, color: '#64748b', lineHeight: 1.6, marginBottom: 14 }}>
            {is_bot
              ? 'This account shows automated behavioural patterns — high posting frequency, spam-like tweet content, and suspicious follower ratios.'
              : 'This account has natural engagement patterns consistent with genuine human activity.'}
          </motion.p>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '5px 14px', borderRadius: 99, border: `1px solid ${borderColor}`, background: `${color}10`, fontSize: 12, fontWeight: 600, color }}>
            ⚡ {Math.round(confidence * 100)}% confidence
          </motion.div>
        </div>
      </div>

      {/* Human vs Bot bar */}
      <div style={{ padding: '0 32px 20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#475569', marginBottom: 6, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
          <span>👤 Human {humanPct}%</span>
          <span>{botPct}% Bot 🤖</span>
        </div>
        <div style={{ height: 6, borderRadius: 99, overflow: 'hidden', background: 'rgba(255,255,255,0.04)', display: 'flex' }}>
          <motion.div style={{ background: '#22c55e', height: '100%' }} initial={{ width: 0 }} animate={{ width: `${humanPct}%` }} transition={{ duration: 1, ease: [0.16,1,0.3,1] }} />
          <motion.div style={{ background: '#ef4444', height: '100%' }} initial={{ width: 0 }} animate={{ width: `${botPct}%` }} transition={{ duration: 1, delay: 0.05, ease: [0.16,1,0.3,1] }} />
        </div>
      </div>

      {/* Divider */}
      <div style={{ height: 1, background: 'rgba(255,255,255,0.05)', margin: '0 32px' }} />

      {/* Score breakdown */}
      <div style={{ padding: '20px 32px 28px' }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: '#334155', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 16 }}>
          Model Breakdown
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <ScoreBar label="🧠 CNN (deep learning)" value={cnn_probability}
            color={cnn_probability > 0.5 ? '#f87171' : '#4ade80'} delay={0.5} />
          <ScoreBar label="🌲 LightGBM (gradient boosting)" value={xgboost_probability}
            color={xgboost_probability > 0.5 ? '#f87171' : '#4ade80'} delay={0.6} />
          <div style={{ height: 1, background: 'rgba(255,255,255,0.04)' }} />
          <ScoreBar label="⚡ Ensemble (final decision)" value={bot_probability}
            color={bot_probability > 0.5 ? '#ef4444' : '#22c55e'} delay={0.7} />
        </div>
        <p style={{ fontSize: 11, color: '#334155', marginTop: 14 }}>
          Ensemble = 50% CNN + 50% LightGBM soft-vote · threshold = 0.50
        </p>
      </div>
    </motion.div>
  );
}

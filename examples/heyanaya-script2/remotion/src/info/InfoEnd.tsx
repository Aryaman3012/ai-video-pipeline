import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {C, MONO, SANS} from '../theme';
import {useIn} from '../components/bits';
import {Network} from '../scenes/Network';

const CHECKS = [
  {k: 'Calls answered', v: 'per branch, per day'},
  {k: 'WhatsApp first reply', v: 'minutes, not hours'},
  {k: 'Enquiry → booking rate', v: 'side by side for every branch'},
];

// Takeaway card in place of a CTA: three numbers to check this week.
export const InfoEnd: React.FC = () => {
  const frame = useCurrentFrame();
  const dim = interpolate(frame, [0, 8], [0, 0.88], {extrapolateRight: 'clamp'});
  const head = useIn(0.15);
  const foot = useIn(2.4);
  return (
    <AbsoluteFill style={{fontFamily: SANS, color: '#fff'}}>
      <Network mode="connected" enter="none" />
      <AbsoluteFill style={{background: C.night, opacity: dim}} />
      <AbsoluteFill style={{justifyContent: 'center', padding: '0 90px', gap: 56}}>
        <div style={{opacity: head, transform: `translateY(${(1 - head) * 16}px)`, display: 'grid', gap: 16}}>
          <span style={{fontWeight: 600, fontSize: 26, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#7fe0b0'}}>Before your next ad budget</span>
          <span style={{fontWeight: 700, fontSize: 76, lineHeight: 1.05, letterSpacing: '-0.02em'}}>Check these 3 numbers this week</span>
        </div>
        <div style={{display: 'grid', gap: 26}}>
          {CHECKS.map((c, i) => (
            <Row key={c.k} n={i + 1} k={c.k} v={c.v} delay={0.6 + i * 0.45} />
          ))}
        </div>
        <div style={{opacity: foot, fontSize: 34, fontWeight: 500, color: 'rgba(255,255,255,0.72)'}}>Save this for your next branch review.</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Row: React.FC<{n: number; k: string; v: string; delay: number}> = ({n, k, v, delay}) => {
  const p = useIn(delay);
  return (
    <div
      style={{
        opacity: p,
        transform: `translateX(${(1 - p) * -24}px)`,
        display: 'grid',
        gridTemplateColumns: '84px 1fr',
        alignItems: 'center',
        gap: 24,
        background: 'rgba(255,255,255,0.06)',
        border: '1px solid rgba(255,255,255,0.12)',
        borderRadius: 18,
        padding: '26px 30px',
      }}
    >
      <span style={{fontFamily: MONO, fontSize: 52, color: '#3fbf85', fontWeight: 500}}>{n}</span>
      <div>
        <div style={{fontSize: 46, fontWeight: 700, lineHeight: 1.1}}>{k}</div>
        <div style={{fontSize: 30, color: 'rgba(255,255,255,0.65)', marginTop: 6}}>{v}</div>
      </div>
    </div>
  );
};

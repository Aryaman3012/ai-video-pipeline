import React from 'react';
import {Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {C} from '../theme';
import {at, Enter, Label, Paper, useLayout} from '../components/bits';

// Beat 13 · rel 0 = 4.0s. "converting" +0.38, "already generating" +1.9.
const ROWS = [
  {label: 'Enquiries you already get', v: 1, color: C.ink, d: 0.15},
  {label: 'Answered', v: 0.9, color: '#3f8f69', d: 0.45},
  {label: 'Booked', v: 0.72, color: C.money, d: 0.75},
];

export const Funnel: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {vertical, u, width} = useLayout();
  const w = vertical ? width - 160 * u : 1200 * u;
  const chip = at(frame, fps, 1.9, 0.3);
  return (
    <Enter frames={5}>
      <Paper style={{alignItems: 'center', justifyContent: vertical ? 'flex-start' : 'center', paddingTop: vertical ? 220 * u : 0}}>
        <div style={{display: 'grid', gap: 40 * u, width: w, marginTop: vertical ? 0 : -80 * u}}>
          <div style={{fontSize: (vertical ? 62 : 58) * u, fontWeight: 700, letterSpacing: '-0.02em', lineHeight: 1.1}}>Convert the demand you already have</div>
          <div style={{display: 'grid', gap: 22 * u}}>
            {ROWS.map((r) => {
              const p = interpolate(frame, [r.d * fps, (r.d + 0.6) * fps], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
              return (
                <div key={r.label} style={{display: 'grid', gap: 10 * u}}>
                  <Label size={22 * u}>{r.label}</Label>
                  <div style={{height: 54 * u, width: `${r.v * p * 100}%`, background: r.color, borderRadius: 10 * u}} />
                </div>
              );
            })}
          </div>
          <div style={{opacity: chip, transform: `translateY(${(1 - chip) * 12}px)`, justifySelf: 'start', fontSize: 28 * u, fontWeight: 600, color: C.money, background: C.moneyWash, padding: `${8 * u}px ${18 * u}px`, borderRadius: 10 * u}}>
            Same marketing spend
          </div>
        </div>
      </Paper>
    </Enter>
  );
};

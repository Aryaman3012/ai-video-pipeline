import React from 'react';
import {useCurrentFrame, useVideoConfig, interpolate, Easing} from 'remotion';
import {C} from '../theme';
import {at, Card, Enter, Label, Paper, useLayout} from '../components/bits';

const Bar: React.FC<{label: string; value: number; color: string; p: number; u: number; tag?: React.ReactNode}> = ({label, value, color, p, u, tag}) => (
  <div style={{display: 'grid', gap: 10 * u}}>
    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
      <Label size={20 * u}>{label}</Label>
      {tag}
    </div>
    <div style={{height: 26 * u, background: C.sunken, borderRadius: 7 * u, overflow: 'hidden'}}>
      <div style={{height: '100%', width: `${value * p * 100}%`, background: color, borderRadius: 7 * u}} />
    </div>
  </div>
);

// Beat 01 · 3.0–7.1s: two branch P&Ls. Revenue splits on "more money",
// spend bars land equal on "same marketing spend" (+3.06s).
export const PnL: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {vertical, u} = useLayout();
  const ease = (sec: number, d = 0.9) =>
    interpolate(frame, [sec * fps, (sec + d) * fps], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const rev = ease(0.25);
  const spend = ease(3.0, 0.6);
  const same = at(frame, fps, 3.2, 0.3);

  const card = (name: string, good: boolean, delay: number) => {
    const p = at(frame, fps, delay, 0.35);
    const color = good ? C.money : C.alert;
    return (
      <Card style={{width: vertical ? 860 * u : 640 * u, padding: 40 * u, display: 'grid', gap: 30 * u, opacity: p, transform: `translateY(${(1 - p) * 30 * u}px)`}}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
          <div style={{fontSize: 40 * u, fontWeight: 700}}>{name}</div>
          <Label size={18 * u}>Monthly P&amp;L</Label>
        </div>
        <Bar label="Revenue" value={good ? 0.88 : 0.42} color={color} p={rev} u={u} />
        <Bar label="Bookings" value={good ? 0.82 : 0.38} color={color} p={rev} u={u} />
        <Bar
          label="Marketing spend"
          value={0.62}
          color={C.ink}
          p={spend}
          u={u}
          tag={
            <span style={{opacity: same, fontSize: 18 * u, fontWeight: 600, color: C.ink, background: C.sunken, border: `1px solid ${C.lineStrong}`, borderRadius: 6 * u, padding: `${3 * u}px ${10 * u}px`}}>
              Same
            </span>
          }
        />
      </Card>
    );
  };

  return (
    <Enter>
      <Paper style={{alignItems: 'center', justifyContent: vertical ? 'flex-start' : 'center', paddingTop: vertical ? 170 * u : 0}}>
        <div style={{display: 'grid', gap: 44 * u, justifyItems: 'center'}}>
          <div style={{fontSize: (vertical ? 64 : 56) * u, fontWeight: 700, letterSpacing: '-0.02em', textAlign: 'center', maxWidth: 1400 * u}}>
            Why does one branch earn more?
          </div>
          <div style={{display: 'flex', flexDirection: vertical ? 'column' : 'row', gap: 36 * u}}>
            {card('Branch A', true, 0)}
            {card('Branch B', false, 0.1)}
          </div>
        </div>
      </Paper>
    </Enter>
  );
};

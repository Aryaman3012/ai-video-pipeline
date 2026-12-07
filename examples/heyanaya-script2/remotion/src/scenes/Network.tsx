import React, {useMemo} from 'react';
import {AbsoluteFill, Easing, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, SANS} from '../theme';
import {at, ChatIcon, Label, useLayout} from '../components/bits';

const NODES = [
  [0.18, 0.3], [0.38, 0.18], [0.62, 0.26], [0.82, 0.2], [0.28, 0.62], [0.52, 0.52], [0.74, 0.66], [0.46, 0.84],
];
const MISSED = [1, 4, 6];
const EDGES = [[0, 1], [1, 2], [2, 3], [0, 4], [1, 5], [2, 5], [3, 6], [4, 5], [5, 6], [4, 7], [5, 7], [6, 7]];

// Abstract night city with clinic branches.
// mode 'problem' (beat 10): branches light up, some go red, missed enquiries tally up, then flip to opportunity.
// mode 'connected' (beat 14 + end card): every branch green and linked.
export const Network: React.FC<{mode: 'problem' | 'connected'; panel?: boolean; enter?: 'zoom' | 'dissolve' | 'none'}> = ({mode, panel, enter = 'zoom'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {width, height, vertical, u} = useLayout();
  const t = frame / fps;

  const map = vertical
    ? {x: 0, y: panel ? height * 0.36 : 0, w: width, h: panel ? height * 0.64 : height}
    : {x: 0, y: 0, w: panel ? width * 0.6 : width, h: height};

  const streets = useMemo(
    () =>
      new Array(26).fill(0).map((_, i) => {
        const horiz = i % 2 === 0;
        const p = random(`s${i}`);
        return {horiz, p, w: 1 + Math.floor(random(`w${i}`) * 3)};
      }),
    [],
  );

  const enterP = enter === 'none' ? 1 : interpolate(frame, [0, enter === 'zoom' ? 10 : 12], [0, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const sceneScale = enter === 'zoom' ? 1.25 - 0.25 * enterP : enter === 'none' ? 1.0 - 0.04 * interpolate(frame, [0, 3 * fps], [0, 1], {extrapolateRight: 'clamp'}) : 1.12 - 0.12 * interpolate(frame, [0, 2 * fps], [0, 1], {extrapolateRight: 'clamp'});
  const blur = enter === 'zoom' ? (1 - enterP) * 16 : 0;

  const linkP = mode === 'connected' ? (enter === 'none' ? 1 : at(frame, fps, 0.2, 1.0)) : at(frame, fps, 4.9, 0.8);
  const redP = mode === 'problem' ? at(frame, fps, 1.2, 0.4) : 0;
  const greenAll = mode === 'connected' ? 1 : 0;

  const nodeXY = (n: number[]) => [map.x + n[0] * map.w, map.y + n[1] * map.h];

  return (
    <AbsoluteFill style={{background: C.night, opacity: enterP, fontFamily: SANS}}>
      <AbsoluteFill style={{transform: `scale(${sceneScale})`, filter: blur > 0.3 ? `blur(${blur}px)` : undefined}}>
        <svg width={width} height={height} style={{position: 'absolute', inset: 0}}>
          {streets.map((s, i) =>
            s.horiz ? (
              <line key={i} x1={map.x} x2={map.x + map.w} y1={map.y + s.p * map.h} y2={map.y + (s.p + 0.05) * map.h} stroke={C.nightLine} strokeWidth={s.w * u} />
            ) : (
              <line key={i} y1={map.y} y2={map.y + map.h} x1={map.x + s.p * map.w} x2={map.x + (s.p - 0.04) * map.w} stroke={C.nightLine} strokeWidth={s.w * u} />
            ),
          )}
          <path
            d={`M ${map.x} ${map.y + map.h * 0.72} C ${map.x + map.w * 0.3} ${map.y + map.h * 0.6}, ${map.x + map.w * 0.55} ${map.y + map.h * 0.98}, ${map.x + map.w} ${map.y + map.h * 0.86}`}
            stroke="#1c2a3d"
            strokeWidth={46 * u}
            fill="none"
          />
          {EDGES.map(([a, b], i) => {
            const [x1, y1] = nodeXY(NODES[a]);
            const [x2, y2] = nodeXY(NODES[b]);
            const p = Math.max(0, Math.min(1, linkP * EDGES.length - i * 0.5));
            return (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x1 + (x2 - x1) * p}
                y2={y1 + (y2 - y1) * p}
                stroke={mode === 'connected' ? '#3fbf85' : 'rgba(255,255,255,0.35)'}
                strokeWidth={3 * u}
                strokeDasharray={mode === 'connected' ? undefined : `${8 * u} ${8 * u}`}
              />
            );
          })}
        </svg>
        {NODES.map((n, i) => {
          const [x, y] = nodeXY(n);
          const appear = mode === 'connected' ? 1 : at(frame, fps, i * 0.12, 0.3);
          const missed = MISSED.includes(i) && redP > 0;
          const color = greenAll ? '#3fbf85' : missed ? '#ff6b5b' : '#ffffff';
          const pulse = ((frame + i * 7) % 30) / 30;
          return (
            <div key={i} style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${appear})`}}>
              <div
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  width: 40 * u + pulse * 70 * u,
                  height: 40 * u + pulse * 70 * u,
                  transform: 'translate(-50%,-50%)',
                  borderRadius: 999,
                  border: `${2 * u}px solid ${color}`,
                  opacity: 0.7 * (1 - pulse),
                }}
              />
              <div style={{width: 26 * u, height: 26 * u, borderRadius: 999, background: color, boxShadow: `0 0 ${30 * u}px ${color}`}} />
              {missed && (
                <div style={{position: 'absolute', left: 22 * u, top: -46 * u, opacity: redP, background: '#ff6b5b', borderRadius: 10 * u, padding: `${5 * u}px ${8 * u}px`, display: 'flex'}}>
                  <ChatIcon size={22 * u} color="#fff" />
                </div>
              )}
            </div>
          );
        })}
      </AbsoluteFill>
      {panel && <Tally />}
    </AbsoluteFill>
  );
};

// Missed-enquiry tally: fills red on "add up", flips green on "growth opportunity".
const Tally: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {width, height, vertical, u} = useLayout();
  const t = frame / fps;
  const slide = at(frame, fps, 2.6, 0.35);
  const N = 48;
  const filled = Math.floor(interpolate(t, [2.75, 3.7], [0, N], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.quad)}));
  const flip = interpolate(t, [3.75, 4.9], [0, N], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const cols = vertical ? 12 : 8;
  const box = vertical
    ? {left: 70 * u, top: height * 0.08, width: width - 140 * u}
    : {left: width * 0.62, top: height * 0.16, width: width * 0.33};
  const opp = flip > N * 0.5;
  return (
    <div style={{position: 'absolute', ...box, opacity: slide, transform: `translateY(${(1 - slide) * 30}px)`, display: 'grid', gap: 26 * u}}>
      <Label size={24 * u} color={opp ? '#7fe0b0' : '#ff9b8f'}>{opp ? 'A growth opportunity' : 'Missed enquiries add up'}</Label>
      <div style={{display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 14 * u}}>
        {new Array(N).fill(0).map((_, i) => {
          const on = i < filled;
          const green = i < flip;
          return (
            <div
              key={i}
              style={{
                aspectRatio: '1',
                borderRadius: 10 * u,
                display: 'grid',
                placeItems: 'center',
                background: green ? 'rgba(63,191,133,0.2)' : on ? 'rgba(255,107,91,0.22)' : 'rgba(255,255,255,0.05)',
                border: `${2 * u}px solid ${green ? '#3fbf85' : on ? '#ff6b5b' : 'rgba(255,255,255,0.1)'}`,
                transform: `scale(${on ? 1 : 0.85})`,
              }}
            >
              {on && <ChatIcon size={24 * u} color={green ? '#3fbf85' : '#ff6b5b'} />}
            </div>
          );
        })}
      </div>
    </div>
  );
};

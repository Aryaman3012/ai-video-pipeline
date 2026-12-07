import React from 'react';
import {AbsoluteFill, Img, interpolate, random, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, SANS} from '../theme';
import {useIn, useLayout} from './bits';

export const LowerThird: React.FC<{title: string; sub: string; vTop?: number}> = ({title, sub, vTop = 0.1}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {vertical, u, height} = useLayout();
  const inP = useIn(0.4);
  const out = interpolate(frame, [3.0 * fps, 3.4 * fps], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const p = Math.min(inP, out);
  return (
    <div
      style={{
        position: 'absolute',
        left: 64 * u,
        top: vertical ? height * vTop : undefined,
        bottom: vertical ? undefined : height * 0.24,
        opacity: p,
        transform: `translateX(${(1 - inP) * -30}px)`,
        display: 'flex',
        alignItems: 'center',
        gap: 16 * u,
        background: 'rgba(251,250,247,0.94)',
        borderRadius: 12 * u,
        padding: `${14 * u}px ${22 * u}px`,
        fontFamily: SANS,
      }}
    >
      <div style={{width: 10 * u, height: 10 * u, borderRadius: 99, background: C.money}} />
      <div>
        <div style={{fontWeight: 700, fontSize: 30 * u, color: C.ink, lineHeight: 1.1}}>{title}</div>
        <div style={{fontWeight: 500, fontSize: 22 * u, color: C.ink2}}>{sub}</div>
      </div>
    </div>
  );
};

// Logo bug on "HeyAnaya" in beat 12.
export const LogoBug: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {u, vertical, height} = useLayout();
  const p = useIn(0, 14);
  const out = interpolate(frame, [1.45 * fps, 1.6 * fps], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: vertical ? height * 0.12 : height * 0.1,
        display: 'flex',
        justifyContent: 'center',
        opacity: Math.min(p, out),
        transform: `scale(${0.9 + 0.1 * p})`,
      }}
    >
      <div style={{display: 'flex', alignItems: 'center', gap: 18 * u, background: C.black, padding: `${16 * u}px ${28 * u}px`, borderRadius: 16 * u}}>
        <Img src={staticFile('logo-white.png')} style={{width: 48 * u, height: 48 * u, objectFit: 'contain'}} />
        <span style={{fontFamily: SANS, fontWeight: 700, fontSize: 42 * u, color: '#fff', letterSpacing: '-0.01em'}}>HeyAnaya</span>
      </div>
    </div>
  );
};

// Short black dip, centred on a cut.
export const Dip: React.FC<{frames: number}> = ({frames}) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, frames / 2, frames], [0, 1, 0], {extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{background: C.black, opacity: o}} />;
};

// Fine film grain so AI footage and graphics sit together.
export const Grain: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const seed = Math.floor(random(`g${frame % 12}`) * 1000);
  return (
    <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'overlay', opacity: 0.22}}>
      <svg width={width} height={height}>
        <filter id={`grain${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={seed} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#grain${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};

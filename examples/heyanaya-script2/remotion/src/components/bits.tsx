import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, MONO, SANS} from '../theme';

export const useLayout = () => {
  const {width, height} = useVideoConfig();
  const vertical = height > width;
  const square = height === width;
  // unit scales everything off the short edge so both orientations match;
  // square reuses the 16:9 layouts at 75% so they fit the narrower frame
  const u = square ? (width / 1080) * 0.75 : Math.min(width, height) / 1080;
  return {width, height, vertical, square, u};
};

export const useIn = (delaySec = 0, damping = 200) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: frame - Math.round(delaySec * fps), fps, config: {damping}, durationInFrames: Math.round(fps * 0.6)});
};

export const at = (frame: number, fps: number, sec: number, dur = 0.5) =>
  interpolate(frame, [sec * fps, (sec + dur) * fps], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

export const Label: React.FC<{children: React.ReactNode; color?: string; size?: number}> = ({children, color = C.ink3, size = 22}) => (
  <div style={{fontFamily: SANS, fontWeight: 600, fontSize: size, letterSpacing: '0.06em', textTransform: 'uppercase', color}}>{children}</div>
);

export const Mono: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <span style={{fontFamily: MONO, fontVariantNumeric: 'tabular-nums', ...style}}>{children}</span>
);

export const Paper: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <AbsoluteFill style={{background: C.paper, fontFamily: SANS, color: C.ink, ...style}}>{children}</AbsoluteFill>
);

export const Card: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <div
    style={{
      background: C.raised,
      border: `1px solid ${C.line}`,
      borderRadius: 18,
      boxShadow: '0 1px 2px rgba(31,36,48,0.05), 0 18px 40px -24px rgba(31,36,48,0.25)',
      ...style,
    }}
  >
    {children}
  </div>
);

// Enter wrapper: fade + slight settle. Used for overlays that hard-cut out.
export const Enter: React.FC<{children: React.ReactNode; frames?: number; from?: number}> = ({children, frames = 5, from = 1.03}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, frames], [0, 1], {extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{opacity: p, transform: `scale(${from - (from - 1) * p})`}}>{children}</AbsoluteFill>;
};

export const Check: React.FC<{size: number; color?: string}> = ({size, color = '#fff'}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M5 12.5l4.2 4.2L19 7" stroke={color} strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const PhoneIcon: React.FC<{size: number; color: string}> = ({size, color}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
    <path d="M6.6 10.8a15.2 15.2 0 006.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 013 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2z" />
  </svg>
);

export const ChatIcon: React.FC<{size: number; color: string}> = ({size, color}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
    <path d="M4 4h16a2 2 0 012 2v10a2 2 0 01-2 2H9l-5 4v-4a2 2 0 01-2-2V6a2 2 0 012-2z" />
  </svg>
);

export const CalIcon: React.FC<{size: number; color: string}> = ({size, color}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round">
    <rect x="3.5" y="5" width="17" height="15" rx="2.5" />
    <path d="M3.5 10h17M8 3v4M16 3v4" />
  </svg>
);

export const EyeIcon: React.FC<{size: number; color: string}> = ({size, color}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.2}>
    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

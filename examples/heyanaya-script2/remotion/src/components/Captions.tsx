import React from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {CAPTIONS} from '../data/captions';
import {FPS} from '../timeline';
import {SANS} from '../theme';

const POS = '#5fd39a';
const NEG = '#ff8a7a';

// Word-by-word captions: 2-4 words on screen, the spoken word lifts in white,
// money words go green, loss words go red.
export const Captions: React.FC<{clip: string; verticalTop?: number | ((t: number) => number)}> = ({clip, verticalTop: vt = 0.63}) => {
  const frame = useCurrentFrame();
  const {width, height, fps} = useVideoConfig();
  const vertical = height > width;
  const square = height === width;
  const t = frame / FPS;
  const verticalTop = typeof vt === 'function' ? vt(t) : vt;
  const chunks = CAPTIONS[clip] ?? [];
  const idx = chunks.findIndex((c, i) => {
    const start = c[0].s;
    const next = chunks[i + 1]?.[0].s ?? Infinity;
    const end = Math.min(next, c[c.length - 1].e + 0.6);
    return t >= start && t < end;
  });
  if (idx < 0) return null;
  const chunk = chunks[idx];
  const pop = spring({frame: frame - Math.round(chunk[0].s * FPS), fps, config: {damping: 200}, durationInFrames: 5});
  const size = vertical ? 66 : square ? 46 : 50;

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: vertical ? height * verticalTop - (verticalTop === 0.63 ? 0 : size * 0.8) : undefined,
        bottom: vertical ? undefined : height * 0.075,
        display: 'flex',
        justifyContent: 'center',
        padding: '0 60px',
      }}
    >
      <div
        style={{
          fontFamily: SANS,
          fontWeight: 700,
          fontSize: size,
          lineHeight: 1.18,
          letterSpacing: '-0.01em',
          textAlign: 'center',
          padding: vertical ? '14px 26px' : '10px 22px',
          borderRadius: 14,
          background: 'rgba(20, 22, 28, 0.9)',
          maxWidth: vertical || square ? width * 0.86 : width * 0.7,
          transform: `translateY(${(1 - pop) * 10}px) scale(${0.96 + pop * 0.04})`,
          opacity: pop,
        }}
      >
        {chunk.map((w, i) => {
          const spoken = t >= w.s - 0.02;
          const color = w.k === 'pos' ? POS : w.k === 'neg' ? NEG : '#ffffff';
          return (
            <span key={i} style={{color: spoken ? color : 'rgba(255,255,255,0.5)'}}>
              {w.w}
              {i < chunk.length - 1 ? ' ' : ''}
            </span>
          );
        })}
      </div>
    </div>
  );
};

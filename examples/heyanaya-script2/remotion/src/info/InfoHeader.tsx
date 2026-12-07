import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {C, SANS} from '../theme';
import {CHAPTERS, HEADER_H, INFO_BEATS, INFO_STARTS} from './infoTimeline';

const chapterStart = (beatId: string) => INFO_STARTS[INFO_BEATS.findIndex((b) => b.id === beatId)];

// Paper title band above the talking heads. Full-frame graphics cover it.
export const InfoHeader: React.FC = () => {
  const frame = useCurrentFrame();
  const starts = CHAPTERS.map((c) => chapterStart(c.from));
  const idx = starts.reduce((acc, s, i) => (frame >= s ? i : acc), 0);
  const ch = CHAPTERS[idx];
  const since = frame - starts[idx];
  const p = idx === 0 ? 1 : interpolate(since, [0, 8], [0, 1], {extrapolateRight: 'clamp'});

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: '100%',
        height: HEADER_H,
        background: C.paper,
        fontFamily: SANS,
        color: C.ink,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
        padding: '0 72px 44px',
        gap: 18,
        borderBottom: `1px solid ${C.line}`,
      }}
    >
      <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
        <span style={{fontWeight: 600, fontSize: 24, letterSpacing: '0.08em', textTransform: 'uppercase', color: C.ink3}}>Clinic growth</span>
        <span style={{display: 'flex', gap: 8}}>
          {CHAPTERS.map((_, i) => (
            <span key={i} style={{width: i === idx ? 34 : 12, height: 12, borderRadius: 6, background: i <= idx ? C.money : C.line}} />
          ))}
        </span>
      </div>
      <div
        style={{
          fontWeight: 700,
          fontSize: 62,
          lineHeight: 1.08,
          letterSpacing: '-0.02em',
          opacity: p,
          transform: `translateY(${(1 - p) * 14}px)`,
        }}
      >
        {ch.title}
      </div>
    </div>
  );
};

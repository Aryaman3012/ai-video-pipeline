import React from 'react';
import {AbsoluteFill, Easing, interpolate, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {FPS, FRAMING, Speaker} from '../timeline';

const SRC_W = 1080;
const SRC_H = 720;

const zoomAt = (t: number, keys: [number, number][]) => {
  if (keys.length === 1) return keys[0][1];
  return interpolate(
    t,
    keys.map((k) => k[0]),
    keys.map((k) => k[1]),
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)},
  );
};

// Renders a trimmed clip "cover"-fitted into a box, reframed per speaker and
// output orientation. In 16:9 the crop sits high, which also removes the Veo
// corner mark; in 9:16 it centres on the speaker.
export const SpeakerShot: React.FC<{
  clip: string;
  speaker: Speaker;
  zoom: [number, number][];
  box?: {x: number; y: number; w: number; h: number};
  trimBefore?: number;
  muted?: boolean;
  cropX?: number;
}> = ({clip, speaker, zoom, box, trimBefore, muted, cropX}) => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const b = box ?? {x: 0, y: 0, w: width, h: height};
  const fr = FRAMING[speaker];
  const s = Math.max(b.w / SRC_W, b.h / SRC_H);
  const iw = SRC_W * s;
  const ih = SRC_H * s;
  const cx = cropX ?? fr.cropX;
  const left = Math.min(0, Math.max(b.w - iw, b.w / 2 - cx * iw));
  const top = Math.min(0, Math.max(b.h - ih, (b.h - ih) * 0.3));
  const t = (frame + (trimBefore ?? 0)) / FPS;
  const scale = zoomAt(t, zoom);
  // motion blur on the fast push in beat 10
  const prev = zoomAt(t - 1 / FPS, zoom);
  const blur = Math.min(14, Math.abs(scale - prev) * 220);

  return (
    <div style={{position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, overflow: 'hidden', background: '#000'}}>
      <div
        style={{
          position: 'absolute',
          left,
          top,
          width: iw,
          height: ih,
          transform: `scale(${scale})`,
          transformOrigin: `${fr.faceX * iw}px ${fr.faceY * ih}px`,
          filter: `contrast(1.05) saturate(1.04) brightness(1.01)${blur > 0.5 ? ` blur(${blur}px)` : ''}`,
        }}
      >
        <OffthreadVideo
          src={staticFile(`clips/${clip}.mp4`)}
          trimBefore={trimBefore}
          muted={muted}
          style={{width: '100%', height: '100%'}}
        />
      </div>
      {/* soft vignette */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.32) 100%)'}} />
    </div>
  );
};

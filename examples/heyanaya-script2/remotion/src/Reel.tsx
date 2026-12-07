import React from 'react';
import {AbsoluteFill, Audio, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {BROLL, MUSIC} from './config';
import {Captions} from './components/Captions';
import {Dip, Grain, LogoBug, LowerThird} from './components/Chrome';
import {SpeakerShot} from './components/SpeakerShot';
import {Bars} from './scenes/Bars';
import {EndCard} from './scenes/EndCard';
import {Funnel} from './scenes/Funnel';
import {Network} from './scenes/Network';
import {PnL} from './scenes/PnL';
import {Product} from './scenes/Product';
import {Calls, Chats} from './scenes/Split';
import {Beat, BEAT_STARTS, BEATS, beatFrames, f, OverlayKind, TALK_FRAMES} from './timeline';

const Overlay: React.FC<{kind: OverlayKind; beat: Beat; trimBefore: number}> = ({kind, beat, trimBefore}) => {
  const swap = BROLL[kind];
  if (swap && kind !== 'bars') {
    return (
      <AbsoluteFill>
        <OffthreadVideo src={staticFile(swap)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </AbsoluteFill>
    );
  }
  switch (kind) {
    case 'pnl':
      return <PnL />;
    case 'bars':
      return <Bars beat={beat} trimBefore={trimBefore} />;
    case 'calls':
      return <Calls />;
    case 'chats':
      return <Chats />;
    case 'network':
      return <Network mode="problem" panel enter="zoom" />;
    case 'product':
      return <Product />;
    case 'funnel':
      return <Funnel />;
    case 'close':
      return <Network mode="connected" enter="dissolve" />;
  }
};

// Music bed: drops out on the pivot (beats 05–06), returns brighter from 12.
const useMusicVolume = () => {
  const frame = useCurrentFrame();
  const s5 = BEAT_STARTS[4];
  const s7 = BEAT_STARTS[6];
  const s12 = BEAT_STARTS[11];
  return interpolate(
    frame,
    [0, 12, s5 - 6, s5, s7 - 6, s7, s12 - 12, s12, TALK_FRAMES, TALK_FRAMES + f(2.6), TALK_FRAMES + f(3)],
    [0, 0.1, 0.1, 0, 0, 0.1, 0.1, 0.15, 0.15, 0.2, 0],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );
};

const MusicBed: React.FC<{src: string}> = ({src}) => {
  const v = useMusicVolume();
  return <Audio src={staticFile(src)} volume={v} />;
};

export const Reel: React.FC = () => {
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {BEATS.map((b, i) => {
        const start = BEAT_STARTS[i];
        const dur = beatFrames(b);
        return (
          <Sequence key={b.id} from={start} durationInFrames={dur} name={`${b.id} ${b.speaker}`}>
            <SpeakerShot clip={b.id} speaker={b.speaker} zoom={b.zoom} />
            {b.overlays?.map((o) => {
              const from = f(o.from);
              const len = Math.min(dur, f(o.to)) - from;
              return (
                <Sequence key={o.kind} from={from} durationInFrames={len} name={`overlay ${o.kind}`}>
                  <Overlay kind={o.kind} beat={b} trimBefore={from} />
                </Sequence>
              );
            })}
            {b.lowerThird && <LowerThird {...b.lowerThird} />}
            {b.id === '12' && (
              <Sequence from={f(0.35)} durationInFrames={f(1.65)}>
                <LogoBug />
              </Sequence>
            )}
            <Captions clip={b.id} verticalTop={b.id === '07' || b.id === '08' ? 0.5 : 0.63} />
          </Sequence>
        );
      })}

      {/* brand dip on the cut into "That's where HeyAnaya comes in" */}
      <Sequence from={BEAT_STARTS[11] - 3} durationInFrames={6}>
        <Dip frames={6} />
      </Sequence>

      <Sequence from={TALK_FRAMES} name="end card">
        <EndCard />
      </Sequence>

      {MUSIC && <MusicBed src={MUSIC} />}
      <Grain />
    </AbsoluteFill>
  );
};

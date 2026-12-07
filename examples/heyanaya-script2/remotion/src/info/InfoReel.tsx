import React from 'react';
import {AbsoluteFill, Sequence, useVideoConfig} from 'remotion';
import {Captions} from '../components/Captions';
import {Grain, LowerThird} from '../components/Chrome';
import {SpeakerShot} from '../components/SpeakerShot';
import {Bars} from '../scenes/Bars';
import {Funnel} from '../scenes/Funnel';
import {Network} from '../scenes/Network';
import {PnL} from '../scenes/PnL';
import {Calls, Chats} from '../scenes/Split';
import {Beat, beatFrames, f, OverlayKind} from '../timeline';
import {InfoEnd} from './InfoEnd';
import {InfoHeader} from './InfoHeader';
import {HEADER_H, INFO_BEATS, INFO_STARTS, INFO_TALK_FRAMES} from './infoTimeline';

const Overlay: React.FC<{kind: OverlayKind; beat: Beat; trimBefore: number}> = ({kind, beat, trimBefore}) => {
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
    case 'funnel':
      return <Funnel />;
    case 'close':
      return <Network mode="connected" enter="dissolve" />;
    default:
      return null; // 'product' is the HeyAnaya scene; it never appears in this cut
  }
};

// Captions sit on the split line only while a split screen is up, otherwise below the speaker's chin.
const captionTop = (b: Beat) => {
  const split = b.overlays?.find((o) => o.kind === 'calls' || o.kind === 'chats');
  return split ? (t: number) => (t >= split.from && t < split.to ? 0.5 : 0.66) : 0.66;
};

// 9:16 informational reel: chapter header on top, speaker below, no branding.
export const InfoReel: React.FC = () => {
  const {width, height} = useVideoConfig();
  const shot = {x: 0, y: HEADER_H, w: width, h: height - HEADER_H};
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {INFO_BEATS.map((b, i) => {
        const dur = beatFrames(b);
        return (
          <Sequence key={b.id} from={INFO_STARTS[i]} durationInFrames={dur} name={`${b.id} ${b.speaker}`}>
            <SpeakerShot clip={b.id} speaker={b.speaker} zoom={b.zoom} box={shot} />
            <InfoHeaderAt offset={INFO_STARTS[i]} />
            {b.overlays?.map((o) => {
              const from = f(o.from);
              const len = Math.min(dur, f(o.to)) - from;
              return (
                <Sequence key={o.kind} from={from} durationInFrames={len} name={`overlay ${o.kind}`}>
                  <Overlay kind={o.kind} beat={b} trimBefore={from} />
                </Sequence>
              );
            })}
            {b.lowerThird && <LowerThird {...b.lowerThird} vTop={0.74} />}
            <Captions clip={b.id} verticalTop={captionTop(b)} />
          </Sequence>
        );
      })}
      <Sequence from={INFO_TALK_FRAMES} name="takeaways">
        <InfoEnd />
      </Sequence>
      <Grain />
    </AbsoluteFill>
  );
};

// The header reads the global frame, so re-offset it inside each beat's Sequence.
const InfoHeaderAt: React.FC<{offset: number}> = ({offset}) => (
  <Sequence from={-offset} layout="none">
    <InfoHeader />
  </Sequence>
);

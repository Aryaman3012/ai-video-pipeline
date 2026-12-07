import React from 'react';
import {Composition} from 'remotion';
import {Reel} from './Reel';
import {InfoReel} from './info/InfoReel';
import {INFO_TOTAL_FRAMES} from './info/infoTimeline';
import {FPS, TOTAL_FRAMES} from './timeline';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Reel16x9" component={Reel} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1920} height={1080} />
    <Composition id="Reel9x16" component={Reel} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="Info9x16" component={InfoReel} durationInFrames={INFO_TOTAL_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="Reel1x1" component={Reel} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1080} height={1080} />
  </>
);

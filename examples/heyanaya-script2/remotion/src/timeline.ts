export const FPS = 24;

export type Speaker = 'host' | 'owner';
export type OverlayKind = 'pnl' | 'bars' | 'calls' | 'chats' | 'network' | 'product' | 'funnel' | 'close';

export type Beat = {
  id: string;
  speaker: Speaker;
  dur: number; // seconds, matches the trimmed clip in public/clips
  zoom: [number, number][]; // [seconds, scale] keyframes
  overlays?: {kind: OverlayKind; from: number; to: number}[];
  lowerThird?: {title: string; sub: string};
};

// Order and timings follow the storyboard (Script 2).
export const BEATS: Beat[] = [
  {id: '01', speaker: 'host', dur: 7.1, zoom: [[0, 1.08], [3, 1.15]], overlays: [{kind: 'pnl', from: 3.0, to: 7.1}]},
  {id: '02', speaker: 'owner', dur: 7.5, zoom: [[0, 1.0], [7.5, 1.04]], lowerThird: {title: 'Clinic chain owner', sub: 'Multi-location clinic group'}},
  {id: '03', speaker: 'host', dur: 5.0, zoom: [[0, 1.16], [5, 1.18]], lowerThird: {title: 'Host', sub: 'HeyAnaya'}},
  {id: '04', speaker: 'owner', dur: 7.3, zoom: [[0, 1.0], [1.0, 1.02]], overlays: [{kind: 'bars', from: 1.0, to: 7.3}]},
  {id: '05', speaker: 'host', dur: 5.7, zoom: [[0, 1.0], [5.7, 1.1]]},
  {id: '06', speaker: 'owner', dur: 1.1, zoom: [[0, 1.2], [1.1, 1.22]]},
  {id: '07', speaker: 'host', dur: 7.4, zoom: [[0, 1.0], [1.2, 1.03]], overlays: [{kind: 'calls', from: 1.2, to: 7.4}]},
  {id: '08', speaker: 'host', dur: 7.4, zoom: [[0, 1.08], [7.4, 1.12]], overlays: [{kind: 'chats', from: 0, to: 5.8}]},
  {id: '09', speaker: 'owner', dur: 7.7, zoom: [[0, 1.0], [7.7, 1.1]]},
  {id: '10', speaker: 'host', dur: 7.5, zoom: [[0, 1.0], [1.1, 1.04], [1.5, 1.45]], overlays: [{kind: 'network', from: 1.5, to: 7.5}]},
  {id: '11', speaker: 'owner', dur: 3.8, zoom: [[0, 1.04], [3.8, 1.08]]},
  {id: '12', speaker: 'host', dur: 7.7, zoom: [[0, 1.0], [2, 1.04]], overlays: [{kind: 'product', from: 2.0, to: 7.7}]},
  {id: '13', speaker: 'owner', dur: 6.9, zoom: [[0, 1.0], [4, 1.05]], overlays: [{kind: 'funnel', from: 4.0, to: 6.9}]},
  {id: '14', speaker: 'host', dur: 7.0, zoom: [[0, 1.0], [5, 1.12]], overlays: [{kind: 'close', from: 5.0, to: 7.0}]},
];

export const END_CARD_SEC = 3;

export const f = (sec: number) => Math.round(sec * FPS);
// floor so a beat never runs past the end of its trimmed clip
export const beatFrames = (b: Beat) => Math.floor(b.dur * FPS);

export const BEAT_STARTS: number[] = BEATS.reduce<number[]>((acc, b, i) => {
  acc.push(i === 0 ? 0 : acc[i - 1] + beatFrames(BEATS[i - 1]));
  return acc;
}, []);

export const TALK_FRAMES = BEAT_STARTS[BEATS.length - 1] + beatFrames(BEATS[BEATS.length - 1]);
export const TOTAL_FRAMES = TALK_FRAMES + f(END_CARD_SEC);

// Where each speaker's face sits in the 1080x720 source picture (0-1).
// faceX/faceY anchor zooms; cropX centres the 9:16 crop on the body and mic.
export const FRAMING: Record<Speaker, {faceX: number; faceY: number; cropX: number}> = {
  host: {faceX: 0.44, faceY: 0.3, cropX: 0.47},
  owner: {faceX: 0.52, faceY: 0.3, cropX: 0.55},
};

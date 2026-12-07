import {Beat, BEATS, beatFrames, f} from '../timeline';

// Informational cut: no product, no brand. Clip 12 (the HeyAnaya pitch) goes,
// and clip 11 with it because its question was only there to set up the pitch.
// 10 -> 13 -> 14 still reads: it adds up, so check conversion first, because
// the growth is already in the leads you pay for.
const DROP = new Set(['11', '12']);

export const INFO_BEATS: Beat[] = BEATS.filter((b) => !DROP.has(b.id)).map((b) =>
  b.id === '03' ? {...b, lowerThird: {title: 'Host', sub: 'Clinic growth'}} : b,
);

export const INFO_STARTS: number[] = INFO_BEATS.reduce<number[]>((acc, b, i) => {
  acc.push(i === 0 ? 0 : acc[i - 1] + beatFrames(INFO_BEATS[i - 1]));
  return acc;
}, []);

export const INFO_TALK_FRAMES = INFO_STARTS[INFO_BEATS.length - 1] + beatFrames(INFO_BEATS[INFO_BEATS.length - 1]);
export const INFO_END_SEC = 5;
export const INFO_TOTAL_FRAMES = INFO_TALK_FRAMES + f(INFO_END_SEC);

// Chapter titles in the header band, keyed by the first beat of each chapter.
export const CHAPTERS: {from: string; n: string; title: string}[] = [
  {from: '01', n: '1/3', title: 'Same ad spend, different revenue. Why?'},
  {from: '07', n: '2/3', title: 'Where clinic enquiries get lost'},
  {from: '13', n: '3/3', title: 'Fix conversion before buying more leads'},
];

export const HEADER_H = 360; // px at 1080×1920

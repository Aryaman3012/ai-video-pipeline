import type {OverlayKind} from './timeline';

// Drop real footage into public/broll/ and point a slot at it to replace the
// motion graphic for that moment (e.g. calls: 'broll/s3-2-and-b1-split.mp4').
// 'bars' always stays a graphic because it shares the frame with the owner.
export const BROLL: Partial<Record<OverlayKind, string | null>> = {
  pnl: null,
  calls: null,
  chats: null,
  network: null,
  product: null, // best replaced with a real HeyAnaya screen recording
  funnel: null,
  close: null, // Script 3 Shot 8 (drone pull-back) fits here
};

// Optional music bed, e.g. 'music.mp3' in public/. Ducked under dialogue.
export const MUSIC: string | null = null;

export const END_CARD = {
  headline: 'Turn the leads you already pay for into bookings.',
  cta: 'Book a demo',
  url: '', // e.g. your domain; hidden when empty
};

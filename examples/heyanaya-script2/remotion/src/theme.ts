import {loadFont as loadSans} from '@remotion/google-fonts/InstrumentSans';
import {loadFont as loadMono} from '@remotion/google-fonts/SplineSansMono';

// Brand tokens from heyAnaya DESIGN.md ("The Ledger"), converted from OKLCH.
export const C = {
  paper: '#fbfaf7',
  raised: '#fefdfb',
  sunken: '#f5f3ee',
  ink: '#1f2430',
  ink2: '#585e6a',
  ink3: '#8a8f99',
  line: '#e4e1da',
  lineStrong: '#d6d2c9',
  black: '#252420',
  money: '#1e7650',
  moneyWash: '#e5f3eb',
  alert: '#a8382c',
  alertWash: '#fbe9e6',
  pending: '#a07a1f',
  night: '#141821',
  nightLine: '#252b38',
  waBg: '#efeae2',
  waOut: '#d9fdd3',
  waHeader: '#f0f2f5',
};

export const {fontFamily: SANS} = loadSans('normal', {
  weights: ['400', '500', '600', '700'],
  subsets: ['latin'],
});
export const {fontFamily: MONO} = loadMono('normal', {
  weights: ['400', '500'],
  subsets: ['latin'],
});

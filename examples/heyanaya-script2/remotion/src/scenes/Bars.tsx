import React from 'react';
import {Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, SANS} from '../theme';
import {SpeakerShot} from '../components/SpeakerShot';
import {at, Label, useLayout} from '../components/bits';
import type {Beat} from '../timeline';

const Row: React.FC<{name: string; value: number; color: string; p: number; u: number}> = ({name, value, color, p, u}) => (
  <div style={{display: 'grid', gridTemplateColumns: `${150 * u}px 1fr`, alignItems: 'center', gap: 18 * u}}>
    <div style={{fontSize: 26 * u, fontWeight: 600, color: C.ink2}}>{name}</div>
    <div style={{height: 34 * u, background: C.sunken, borderRadius: 8 * u, overflow: 'hidden'}}>
      <div style={{height: '100%', width: `${value * p * 100}%`, background: color, borderRadius: 8 * u}} />
    </div>
  </div>
);

const Chip: React.FC<{children: React.ReactNode; color: string; bg: string; p: number; u: number}> = ({children, color, bg, p, u}) => (
  <span style={{opacity: p, transform: `scale(${0.9 + 0.1 * p})`, display: 'inline-block', fontSize: 22 * u, fontWeight: 600, color, background: bg, borderRadius: 7 * u, padding: `${5 * u}px ${12 * u}px`}}>
    {children}
  </span>
);

// Beat 04 · 1.0–7.3s: graphic shares the frame with the owner.
// "similar" lands at +1.4s, "revenue and bookings" at +3.86s, "quite different" at +5.5s.
export const Bars: React.FC<{beat: Beat; trimBefore: number}> = ({beat, trimBefore}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {width, height, vertical, u} = useLayout();
  const slide = interpolate(frame, [0, 8], [0, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const grow = (sec: number) => interpolate(frame, [sec * fps, (sec + 0.8) * fps], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const enq = grow(0.9);
  const book = grow(3.85);

  const panel = vertical ? {x: 0, y: 0, w: width, h: height * 0.5} : {x: 0, y: 0, w: width * 0.5, h: height};
  const shot = vertical ? {x: 0, y: height * 0.5, w: width, h: height * 0.5} : {x: width * 0.5, y: 0, w: width * 0.5, h: height};
  const off = vertical ? `translateY(${(slide - 1) * panel.h}px)` : `translateX(${(slide - 1) * panel.w}px)`;

  return (
    <>
      <SpeakerShot clip={beat.id} speaker={beat.speaker} zoom={beat.zoom} box={shot} trimBefore={trimBefore} muted />
      <div
        style={{
          position: 'absolute',
          left: panel.x,
          top: panel.y,
          width: panel.w,
          height: panel.h,
          background: C.paper,
          transform: off,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: C.ink,
          fontFamily: SANS,
          boxShadow: '0 0 40px rgba(0,0,0,0.25)',
        }}
      >
        <div style={{width: panel.w - 160 * u, display: 'grid', gap: 52 * u, marginTop: vertical ? 40 * u : -40 * u}}>
          <div style={{display: 'grid', gap: 20 * u}}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
              <Label size={22 * u}>Enquiries</Label>
              <Chip color={C.ink} bg={C.sunken} p={at(frame, fps, 1.5, 0.3)} u={u}>Similar</Chip>
            </div>
            <Row name="Clinic A" value={0.8} color={C.ink} p={enq} u={u} />
            <Row name="Clinic B" value={0.78} color={C.ink} p={enq} u={u} />
          </div>
          <div style={{display: 'grid', gap: 20 * u}}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
              <Label size={22 * u}>Bookings &amp; revenue</Label>
              <Chip color={C.alert} bg={C.alertWash} p={at(frame, fps, 5.5, 0.3)} u={u}>Quite different</Chip>
            </div>
            <Row name="Clinic A" value={0.76} color={C.money} p={book} u={u} />
            <Row name="Clinic B" value={0.34} color={C.alert} p={book} u={u} />
          </div>
        </div>
      </div>
    </>
  );
};

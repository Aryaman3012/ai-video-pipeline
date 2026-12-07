import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, SANS} from '../theme';
import {at, Check, Label, Mono, PhoneIcon, useLayout} from '../components/bits';

// Two clinics side by side (top/bottom in 9:16). `focus` 0 = left/top, 1 = right/bottom.
const SplitFrame: React.FC<{
  wipe: boolean;
  focus: number;
  badRight: number; // 0-1, desaturates the right/bottom half
  left: React.ReactNode;
  right: React.ReactNode;
}> = ({wipe, focus, badRight, left, right}) => {
  const frame = useCurrentFrame();
  const {vertical, u} = useLayout();
  const line = wipe ? interpolate(frame, [0, 7], [0, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)}) : 1;
  const slide = wipe ? interpolate(frame, [3, 11], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)}) : 1;
  const half = (node: React.ReactNode, side: 0 | 1) => {
    const dim = side === 0 ? interpolate(focus, [0, 1], [0, 0.35]) : interpolate(focus, [0, 1], [0.45, 0]);
    const dx = (1 - slide) * (side === 0 ? -1 : 1) * 120 * u;
    return (
      <div
        style={{
          flex: 1,
          position: 'relative',
          overflow: 'hidden',
          background: side === 0 ? C.paper : C.sunken,
          opacity: slide,
          transform: vertical ? `translateY(${dx}px)` : `translateX(${dx}px)`,
          filter: side === 1 ? `grayscale(${badRight * 0.7})` : undefined,
        }}
      >
        {node}
        <AbsoluteFill style={{background: C.ink, opacity: dim}} />
      </div>
    );
  };
  return (
    <AbsoluteFill style={{background: C.paper, fontFamily: SANS, color: C.ink}}>
      <div style={{display: 'flex', flexDirection: vertical ? 'column' : 'row', width: '100%', height: '100%'}}>
        {half(left, 0)}
        {half(right, 1)}
      </div>
      <div
        style={{
          position: 'absolute',
          background: C.ink,
          ...(vertical
            ? {left: 0, top: '50%', height: 4 * u, width: `${line * 100}%`, transform: 'translateY(-50%)'}
            : {top: 0, left: '50%', width: 4 * u, height: `${line * 100}%`, transform: 'translateX(-50%)'}),
        }}
      />
    </AbsoluteFill>
  );
};

const Phone: React.FC<{children: React.ReactNode; dark?: boolean; shake?: number}> = ({children, dark, shake = 0}) => {
  const {vertical, u} = useLayout();
  const k = vertical ? 0.95 : 1;
  return (
    <div
      style={{
        width: 380 * u * k,
        height: 700 * u * k,
        borderRadius: 56 * u * k,
        background: '#111',
        padding: 12 * u * k,
        boxShadow: '0 30px 60px -30px rgba(0,0,0,0.5)',
        transform: `rotate(${shake}deg)`,
      }}
    >
      <div style={{width: '100%', height: '100%', borderRadius: 46 * u * k, overflow: 'hidden', background: dark ? '#1b1f27' : C.waBg, position: 'relative', fontSize: 22 * u * k}}>
        {children}
      </div>
    </div>
  );
};

const HalfLayout: React.FC<{name: string; badge: React.ReactNode; children: React.ReactNode}> = ({name, badge, children}) => {
  const {vertical, u} = useLayout();
  return (
    <AbsoluteFill
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: vertical ? 'row' : 'column',
        gap: (vertical ? 44 : 30) * u,
        paddingBottom: vertical ? 0 : 190 * u,
      }}
    >
      <div style={{display: 'grid', gap: 14 * u, justifyItems: vertical ? 'start' : 'center', order: vertical ? 1 : 0, width: vertical ? 380 * u : undefined}}>
        <Label size={24 * u} color={C.ink2}>{name}</Label>
        {badge}
      </div>
      {children}
    </AbsoluteFill>
  );
};

const Badge: React.FC<{p: number; good: boolean; children: React.ReactNode}> = ({p, good, children}) => {
  const {u} = useLayout();
  return (
    <div
      style={{
        opacity: p,
        transform: `translateY(${(1 - p) * 10}px)`,
        fontSize: 30 * u,
        fontWeight: 700,
        color: good ? C.money : C.alert,
        background: good ? C.moneyWash : C.alertWash,
        borderRadius: 10 * u,
        padding: `${8 * u}px ${18 * u}px`,
        minHeight: 30 * u,
      }}
    >
      {children}
    </div>
  );
};

// ---------- Beat 07: calls (rel 0 = 1.2s into the clip) ----------
const CallScreen: React.FC<{state: 'ringing' | 'answered' | 'missed'; sinceAnswer: number}> = ({state, sinceAnswer}) => {
  const frame = useCurrentFrame();
  const {u, vertical} = useLayout();
  const k = vertical ? 0.95 : 1;
  const ring = (frame % 24) / 24;
  const secs = Math.max(0, Math.floor(sinceAnswer));
  const color = state === 'answered' ? '#2fbf71' : state === 'missed' ? '#e0574a' : '#fff';
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: 140 * u * k, color: '#fff', gap: 18 * u * k}}>
      <div style={{position: 'relative', width: 150 * u * k, height: 150 * u * k}}>
        {state === 'ringing' && (
          <div style={{position: 'absolute', inset: -ring * 40 * u * k, borderRadius: 999, border: `${3 * u}px solid rgba(255,255,255,${0.5 * (1 - ring)})`}} />
        )}
        <div style={{width: '100%', height: '100%', borderRadius: 999, background: '#3a4150', display: 'grid', placeItems: 'center', fontSize: 56 * u * k, fontWeight: 600}}>P</div>
      </div>
      <div style={{fontSize: 36 * u * k, fontWeight: 600}}>New patient</div>
      <div style={{fontSize: 24 * u * k, color, fontWeight: state === 'ringing' ? 400 : 600}}>
        {state === 'ringing' ? 'Incoming call…' : state === 'answered' ? <Mono>Connected · 0:{String(secs).padStart(2, '0')}</Mono> : 'Missed call'}
      </div>
      <div style={{position: 'absolute', bottom: 90 * u * k, display: 'flex', gap: 90 * u * k}}>
        {state === 'ringing' ? (
          <>
            <div style={{width: 96 * u * k, height: 96 * u * k, borderRadius: 999, background: '#e0574a', display: 'grid', placeItems: 'center', transform: 'rotate(135deg)'}}>
              <PhoneIcon size={44 * u * k} color="#fff" />
            </div>
            <div style={{width: 96 * u * k, height: 96 * u * k, borderRadius: 999, background: '#2fbf71', display: 'grid', placeItems: 'center', transform: `scale(${1 + 0.06 * Math.sin(frame / 3)})`}}>
              <PhoneIcon size={44 * u * k} color="#fff" />
            </div>
          </>
        ) : state === 'answered' ? (
          <div style={{width: 96 * u * k, height: 96 * u * k, borderRadius: 999, background: '#e0574a', display: 'grid', placeItems: 'center', transform: 'rotate(135deg)'}}>
            <PhoneIcon size={44 * u * k} color="#fff" />
          </div>
        ) : (
          <div style={{fontSize: 22 * u * k, color: 'rgba(255,255,255,0.55)'}}>
            <Mono>Today · 10:02</Mono>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

export const Calls: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const answerAt = 2.4; // "gets an answer straight away"
  const otherAt = 3.8; // "At another"
  const missAt = 5.6; // "unanswered"
  const focus = interpolate(t, [otherAt - 0.2, otherAt + 0.2], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const shakeR = t < missAt ? Math.sin(frame * 1.9) * (frame % 24 < 12 ? 2.2 : 0) : 0;
  const shakeL = t < answerAt ? Math.sin(frame * 1.9) * (frame % 24 < 12 ? 2.2 : 0) : 0;
  return (
    <SplitFrame
      wipe
      focus={focus}
      badRight={at(frame, fps, missAt, 0.4)}
      left={
        <HalfLayout name="Clinic A" badge={<Badge p={at(frame, fps, answerAt + 0.2, 0.3)} good>Answered in 3 s</Badge>}>
          <Phone dark shake={shakeL}>
            <CallScreen state={t < answerAt ? 'ringing' : 'answered'} sinceAnswer={t - answerAt} />
          </Phone>
        </HalfLayout>
      }
      right={
        <HalfLayout name="Clinic B" badge={<Badge p={at(frame, fps, missAt, 0.3)} good={false}>Missed</Badge>}>
          <Phone dark shake={shakeR}>
            <CallScreen state={t < missAt ? 'ringing' : 'missed'} sinceAnswer={0} />
          </Phone>
        </HalfLayout>
      }
    />
  );
};

// ---------- Beat 08: WhatsApp (rel 0 = clip start) ----------
const Bubble: React.FC<{out?: boolean; p: number; time: string; ticks?: 'grey' | 'blue'; children: React.ReactNode}> = ({out, p, time, ticks, children}) => {
  const {u, vertical} = useLayout();
  const k = vertical ? 0.95 : 1;
  return (
    <div
      style={{
        alignSelf: out ? 'flex-end' : 'flex-start',
        maxWidth: '82%',
        background: out ? C.waOut : '#fff',
        borderRadius: 16 * u * k,
        padding: `${12 * u * k}px ${16 * u * k}px ${8 * u * k}px`,
        boxShadow: '0 1px 1px rgba(0,0,0,0.08)',
        opacity: p,
        transform: `translateY(${(1 - p) * 16 * u}px) scale(${0.96 + 0.04 * p})`,
        transformOrigin: out ? 'right bottom' : 'left bottom',
        lineHeight: 1.3,
        color: '#111b21',
      }}
    >
      {children}
      <div style={{fontSize: 15 * u * k, color: '#667781', textAlign: 'right', marginTop: 4 * u * k}}>
        <Mono>{time}</Mono>
        {ticks && <span style={{color: ticks === 'blue' ? '#53bdeb' : '#8696a0', marginLeft: 6 * u * k, fontWeight: 700}}>✓✓</span>}
      </div>
    </div>
  );
};

const ChatScreen: React.FC<{side: 'good' | 'bad'}> = ({side}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {u, vertical} = useLayout();
  const k = vertical ? 0.95 : 1;
  const t = frame / fps;
  const msg = at(frame, fps, 0.3, 0.25);
  const typing = side === 'good' && t > 2.3 && t < 3.0;
  const reply = at(frame, fps, 3.0, 0.25);
  const booked = at(frame, fps, 3.6, 0.3);
  // clock runs from 10:02 to 21:47 between 4.2s and 5.4s on the bad side
  const mins = side === 'bad' ? Math.round(interpolate(t, [4.2, 5.4], [602, 1307], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.quad)})) : 602;
  const clock = `${Math.floor(mins / 60)}:${String(mins % 60).padStart(2, '0')}`;
  return (
    <AbsoluteFill style={{flexDirection: 'column'}}>
      <div style={{background: C.waHeader, padding: `${54 * u * k}px ${20 * u * k}px ${16 * u * k}px`, display: 'flex', alignItems: 'center', gap: 14 * u * k}}>
        <div style={{width: 50 * u * k, height: 50 * u * k, borderRadius: 999, background: '#c7cdd3', display: 'grid', placeItems: 'center', fontWeight: 600, color: '#fff'}}>P</div>
        <div style={{flex: 1}}>
          <div style={{fontWeight: 600, color: '#111b21', fontSize: 24 * u * k}}>New patient</div>
          <div style={{fontSize: 16 * u * k, color: '#667781'}}>{typing ? 'Clinic is typing…' : 'WhatsApp'}</div>
        </div>
        <Mono style={{fontSize: 18 * u * k, color: side === 'bad' && t > 4.2 ? C.alert : '#667781', fontWeight: 500}}>{clock}</Mono>
      </div>
      <div style={{flex: 1, display: 'flex', flexDirection: 'column', gap: 14 * u * k, padding: 18 * u * k}}>
        <Bubble p={msg} time="10:02">Hi! Do you have a slot for a skin consultation this week?</Bubble>
        {side === 'good' && typing && (
          <div style={{alignSelf: 'flex-end', background: C.waOut, borderRadius: 16 * u * k, padding: `${14 * u * k}px ${18 * u * k}px`, display: 'flex', gap: 6 * u * k}}>
            {[0, 1, 2].map((i) => (
              <div key={i} style={{width: 9 * u * k, height: 9 * u * k, borderRadius: 99, background: '#667781', opacity: 0.4 + 0.6 * Math.abs(Math.sin((frame + i * 4) / 4))}} />
            ))}
          </div>
        )}
        {side === 'good' && reply > 0 && (
          <Bubble out p={reply} time="10:02" ticks="blue">
            Yes! Tuesday 4:30 pm or Wednesday 11 am. Which suits you?
          </Bubble>
        )}
        {side === 'good' && booked > 0 && (
          <div style={{alignSelf: 'center', opacity: booked, transform: `scale(${0.9 + 0.1 * booked})`, background: '#fff', borderRadius: 16 * u * k, padding: `${14 * u * k}px ${18 * u * k}px`, display: 'flex', alignItems: 'center', gap: 12 * u * k, boxShadow: '0 1px 2px rgba(0,0,0,0.1)'}}>
            <div style={{width: 40 * u * k, height: 40 * u * k, borderRadius: 99, background: C.money, display: 'grid', placeItems: 'center'}}>
              <Check size={26 * u * k} />
            </div>
            <div>
              <div style={{fontWeight: 700, color: C.money}}>Appointment booked</div>
              <div style={{fontSize: 17 * u * k, color: '#667781'}}>Tue · 4:30 pm</div>
            </div>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

export const Chats: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const fade = interpolate(frame, [0, 4], [0, 1], {extrapolateRight: 'clamp'});
  const focus = interpolate(t, [4.0, 4.4], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{opacity: fade}}>
      <SplitFrame
        wipe={false}
        focus={focus}
        badRight={at(frame, fps, 5.1, 0.4)}
        left={
          <HalfLayout name="Clinic A" badge={<Badge p={at(frame, fps, 3.3, 0.3)} good>Replied in 4 s</Badge>}>
            <Phone>
              <ChatScreen side="good" />
            </Phone>
          </HalfLayout>
        }
        right={
          <HalfLayout name="Clinic B" badge={<Badge p={at(frame, fps, 5.1, 0.3)} good={false}>No reply · 11 h</Badge>}>
            <Phone>
              <ChatScreen side="bad" />
            </Phone>
          </HalfLayout>
        }
      />
    </AbsoluteFill>
  );
};


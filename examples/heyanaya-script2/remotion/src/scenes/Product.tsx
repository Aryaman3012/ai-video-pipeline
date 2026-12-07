import React from 'react';
import {Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C} from '../theme';
import {at, CalIcon, Card, ChatIcon, Check, Enter, EyeIcon, Label, Mono, Paper, PhoneIcon, useLayout} from '../components/bits';

// Beat 12 · rel 0 = 2.0s. Word cues: calls +0.96, WhatsApp +1.64, bookings +2.44, "shows you how" +3.74.
const CUES = {calls: 0.96, wa: 1.64, book: 2.44, vis: 3.74};

const FeatureChip: React.FC<{icon: React.ReactNode; label: string; p: number}> = ({icon, label, p}) => {
  const {u} = useLayout();
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10 * u,
        padding: `${10 * u}px ${18 * u}px`,
        borderRadius: 10 * u,
        fontSize: 26 * u,
        fontWeight: 600,
        background: p > 0.5 ? C.black : C.sunken,
        color: p > 0.5 ? '#fff' : C.ink3,
        transform: `scale(${1 + 0.06 * Math.sin(Math.min(1, p) * Math.PI)})`,
      }}
    >
      {icon}
      {label}
    </div>
  );
};

const InboxRow: React.FC<{p: number; icon: React.ReactNode; title: string; sub: string; chip: string; good?: boolean; right: string}> = ({p, icon, title, sub, chip, good, right}) => {
  const {u} = useLayout();
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: `${64 * u}px 1fr auto`,
        alignItems: 'center',
        gap: 18 * u,
        padding: `${18 * u}px ${22 * u}px`,
        borderTop: `1px solid ${C.line}`,
        opacity: p,
        transform: `translateY(${(1 - p) * 18 * u}px)`,
      }}
    >
      <div style={{width: 64 * u, height: 64 * u, borderRadius: 12 * u, background: C.sunken, display: 'grid', placeItems: 'center'}}>{icon}</div>
      <div>
        <div style={{fontSize: 27 * u, fontWeight: 600}}>{title}</div>
        <div style={{fontSize: 21 * u, color: C.ink2}}>{sub}</div>
      </div>
      <div style={{display: 'grid', justifyItems: 'end', gap: 6 * u}}>
        <span style={{fontSize: 19 * u, fontWeight: 600, padding: `${4 * u}px ${10 * u}px`, borderRadius: 6 * u, color: good ? C.money : C.ink, background: good ? C.moneyWash : C.sunken}}>{chip}</span>
        <Mono style={{fontSize: 18 * u, color: C.ink3}}>{right}</Mono>
      </div>
    </div>
  );
};

const BRANCHES = [
  {n: 'Branch A', e: 0.86, b: 0.7},
  {n: 'Branch B', e: 0.8, b: 0.64},
  {n: 'Branch C', e: 0.72, b: 0.6},
  {n: 'Branch D', e: 0.9, b: 0.74},
];

export const Product: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {vertical, square, u} = useLayout();
  const stacked = vertical || square;
  const stackW = square ? 1150 : 900;
  const p = (k: keyof typeof CUES) => at(frame, fps, CUES[k], 0.3);
  const grow = interpolate(frame, [(CUES.vis + 0.2) * fps, (CUES.vis + 1.1) * fps], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const visP = p('vis');
  const ic = 30 * u;

  return (
    <Enter frames={6}>
      <Paper style={{alignItems: 'center', justifyContent: vertical ? 'flex-start' : 'center', paddingTop: vertical ? 150 * u : 0}}>
        <div style={{display: 'grid', gap: 34 * u, justifyItems: 'center'}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 16 * u}}>
            <Img src={staticFile('logo-black.png')} style={{width: 54 * u, height: 54 * u, objectFit: 'contain'}} />
            <span style={{fontSize: 46 * u, fontWeight: 700, letterSpacing: '-0.01em'}}>HeyAnaya</span>
          </div>
          <div style={{display: 'flex', gap: 14 * u, flexWrap: 'wrap', justifyContent: 'center', maxWidth: vertical ? 900 * u : undefined}}>
            <FeatureChip icon={<PhoneIcon size={ic * 0.8} color={p('calls') > 0.5 ? '#fff' : C.ink3} />} label="Calls" p={p('calls')} />
            <FeatureChip icon={<ChatIcon size={ic * 0.8} color={p('wa') > 0.5 ? '#fff' : C.ink3} />} label="WhatsApp" p={p('wa')} />
            <FeatureChip icon={<CalIcon size={ic * 0.8} color={p('book') > 0.5 ? '#fff' : C.ink3} />} label="Bookings" p={p('book')} />
            <FeatureChip icon={<EyeIcon size={ic * 0.8} color={visP > 0.5 ? '#fff' : C.ink3} />} label="Visibility" p={visP} />
          </div>
          <div style={{display: 'flex', flexDirection: stacked ? 'column' : 'row', gap: 28 * u, alignItems: 'flex-start'}}>
            <Card style={{width: stacked ? stackW * u : 880 * u, overflow: 'hidden'}}>
              <div style={{padding: `${18 * u}px ${22 * u}px`, display: 'flex', justifyContent: 'space-between'}}>
                <Label size={20 * u}>Enquiries · today</Label>
                <Label size={20 * u} color={C.money}>● Anaya on</Label>
              </div>
              <InboxRow p={p('calls')} icon={<PhoneIcon size={ic} color={C.ink} />} title="New patient · call" sub="Asked about laser pricing" chip="Answered by Anaya" good right="0:42" />
              <InboxRow p={p('wa')} icon={<ChatIcon size={ic} color={C.ink} />} title="WhatsApp · skin consult" sub="Replied with two open slots" chip="Replied in 4 s" good right="10:02" />
              <InboxRow p={p('book')} icon={<CalIcon size={ic} color={C.money} />} title="Booked · Tue 4:30 pm" sub="Dermatology consultation" chip="Booked" good right="10:03" />
            </Card>
            <Card style={{width: stacked ? stackW * u : 620 * u, padding: 24 * u, display: 'grid', gap: 20 * u, opacity: visP, transform: `translateY(${(1 - visP) * 20 * u}px)`}}>
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                <Label size={20 * u}>Every branch</Label>
                <div style={{display: 'flex', gap: 16 * u, fontSize: 18 * u, color: C.ink2}}>
                  <span>▬ Enquiries</span>
                  <span style={{color: C.money}}>▬ Booked</span>
                </div>
              </div>
              {BRANCHES.map((b) => (
                <div key={b.n} style={{display: 'grid', gridTemplateColumns: `${140 * u}px 1fr ${40 * u}px`, alignItems: 'center', gap: 14 * u}}>
                  <div style={{fontSize: 23 * u, fontWeight: 600}}>{b.n}</div>
                  <div style={{display: 'grid', gap: 6 * u}}>
                    <div style={{height: 12 * u, width: `${b.e * grow * 100}%`, background: C.lineStrong, borderRadius: 4 * u}} />
                    <div style={{height: 12 * u, width: `${b.b * grow * 100}%`, background: C.money, borderRadius: 4 * u}} />
                  </div>
                  <div style={{width: 34 * u, height: 34 * u, borderRadius: 99, background: C.moneyWash, display: 'grid', placeItems: 'center', opacity: grow}}>
                    <Check size={20 * u} color={C.money} />
                  </div>
                </div>
              ))}
            </Card>
          </div>
        </div>
      </Paper>
    </Enter>
  );
};

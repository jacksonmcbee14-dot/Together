import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useStore, type Celebration } from '../state/store';
import { HeartIcon, FlameIcon, SparkIcon, TrophyIcon } from './Icons';
import { describe } from '../lib/heartDescription';
import { buzz } from '../lib/haptics';
import { TIERS } from '../config';
import { useTheme } from '../themes/ThemeProvider';
import { ParticleIcon } from '../themes/decor';

/** Big pop-up when your partner logs or appreciates something. */
export function HeartToast({ onSendBack }: { onSendBack: () => void }) {
  const { toasts, dismissToast, nameOf, colorOf, feltIt, canFeel, hasFelt, uid } = useStore();
  const t = toasts[0];
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!t) return;
    buzz([15, 30, 15]);
    const id = setTimeout(() => dismissToast(t.id), 9000);
    return () => clearTimeout(id);
  }, [t?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <AnimatePresence>
      {t && (
        <motion.div key={t.id} className="fixed inset-x-0 top-0 z-50 mx-auto max-w-[480px] px-3 pt-[max(env(safe-area-inset-top),12px)]"
          initial={{ y: -220, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -220, opacity: 0 }} transition={{ type: 'spring', damping: 22, stiffness: 260 }}>
          <div className="relative overflow-hidden rounded-[24px] border border-pink/50 surface bg-sheet p-4 shadow-2xl glow-pink">
            <div className="flex items-center gap-3">
              <motion.div animate={{ scale: [1, 1.25, 1] }} transition={{ repeat: 2, duration: 0.5 }}>
                <HeartIcon size={44} className={colorOf(t.heart.logged_by) === 'pink' ? 'text-pink' : 'text-orange'} />
              </motion.div>
              <div className="min-w-0 flex-1">
                {t.summary ? (
                  <>
                    <p className="display text-3xl">{t.summary} new hearts</p>
                    <p className="text-sm text-sub2">{nameOf(t.heart.logged_by)} was busy while you were away.</p>
                  </>
                ) : (
                  <>
                    <p className="display text-3xl">+{t.heart.points} · {t.heart.doer_id === uid && t.heart.kind !== 'action' && t.heart.kind !== 'chore' ? 'for you' : nameOf(t.heart.doer_id)}</p>
                    <p className="text-sm text-sub2">{t.heart.label}</p>
                    <p className="text-xs text-sub">{describe(t.heart, nameOf)}{t.heart.note ? ` · “${t.heart.note}”` : ''}</p>
                  </>
                )}
              </div>
            </div>
            <div className="mt-3 flex gap-2">
              {!t.summary && canFeel(t.heart) && !hasFelt(t.heart) && (
                <button className="btn btn-pink flex-1 !min-h-11 whitespace-nowrap !px-3 text-sm" disabled={busy}
                  onClick={async () => { setBusy(true); try { await feltIt(t.heart); } finally { setBusy(false); dismissToast(t.id); } }}>
                  <HeartIcon size={16} /> Felt it
                </button>
              )}
              <button className="btn btn-ghost flex-1 !min-h-11 whitespace-nowrap !px-3 text-sm" onClick={() => { dismissToast(t.id); onSendBack(); }}>Send one back</button>
              <button className="btn !min-h-11 !px-3 text-sm text-sub" onClick={() => dismissToast(t.id)}>Later</button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Full-screen celebration for tier ups, rewards and challenges. */
export function CelebrationScreen() {
  const { celebrations, dismissCelebration } = useStore();
  const c = celebrations[0];
  useEffect(() => { if (c) buzz([40, 60, 40, 60, 120]); }, [c]);
  return (
    <AnimatePresence>
      {c && <CelebrationBody key={JSON.stringify(c)} c={c} onDone={dismissCelebration} />}
    </AnimatePresence>
  );
}

function CelebrationBody({ c, onDone }: { c: Celebration; onDone: () => void }) {
  const particles = useMemo(() => Array.from({ length: 28 }, (_, i) => ({
    i, x: (Math.random() - 0.5) * 360, y: -(120 + Math.random() * 380), r: Math.random() * 360, d: Math.random() * 0.3, s: 14 + Math.random() * 22, pink: Math.random() > 0.4,
  })), []);

  const { family, reducedMotion } = useTheme();
  const copy = c.type === 'tier'
    ? { kicker: family.celebrate.tier, title: TIERS[c.tier].name, sub: c.tier === 3 ? 'The top of the meter. Look at you two.' : 'The meter is climbing. Keep it going.' }
    : c.type === 'reward'
      ? { kicker: family.celebrate.reward, title: c.title, sub: c.mine ? 'You hit your hearts for the week. Go claim it.' : `${c.name} hit their hearts for the week.` }
      : { kicker: family.celebrate.challenge, title: c.title, sub: '+15 for each of you.' };
  const Icon = c.type === 'tier' ? (c.tier === 3 ? FlameIcon : HeartIcon) : c.type === 'reward' ? TrophyIcon : SparkIcon;

  return (
    <motion.div className="fixed inset-0 z-[60] flex flex-col items-center justify-center overflow-hidden bg-bg/95 px-8 text-center backdrop-blur-md"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onDone}>
      <motion.div className="pointer-events-none absolute h-[520px] w-[520px] rounded-full" style={{ background: 'radial-gradient(circle, color-mix(in srgb, var(--t-accent) 45%, transparent), color-mix(in srgb, var(--t-accent2) 15%, transparent) 45%, transparent 70%)' }}
        initial={{ scale: 0.2 }} animate={{ scale: [0.2, 1.2, 1] }} transition={{ duration: 0.9 }} />
      {!reducedMotion && particles.map((p) => (
        <motion.span key={p.i} className="pointer-events-none absolute" style={{ top: '52%', left: '50%' }}
          initial={{ x: 0, y: 0, opacity: 0, scale: 0.3, rotate: 0 }}
          animate={{ x: p.x, y: [0, p.y, p.y + 520], opacity: [0, 1, 1, 0], scale: 1, rotate: p.r }}
          transition={{ duration: 2.6, delay: 0.15 + p.d, ease: 'easeOut' }}>
          <span className={p.pink ? 'text-pink' : 'text-orange'}><ParticleIcon kind={family.particle} size={p.s} /></span>
        </motion.span>
      ))}
      <motion.div initial={{ scale: 0, rotate: -25 }} animate={{ scale: [0, 1.3, 1], rotate: 0 }} transition={{ duration: 0.7, delay: 0.1 }}>
        <Icon size={120} className="text-pink drop-shadow-[0_0_30px_var(--t-accent)]" />
      </motion.div>
      <motion.p className="label relative mt-6 !text-[13px] !text-orange" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.35 }}>{copy.kicker}</motion.p>
      <motion.h1 className="display relative mt-2 text-[64px] leading-[0.9]" initial={{ y: 30, opacity: 0, scale: 0.9 }} animate={{ y: 0, opacity: 1, scale: 1 }} transition={{ delay: 0.45, type: 'spring', damping: 12 }}>
        <span className="bg-gradient-to-r from-pink to-orange bg-clip-text text-transparent">{copy.title}</span>
      </motion.h1>
      <motion.p className="relative mt-4 text-lg text-sub2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}>{copy.sub}</motion.p>
      <motion.button className="btn btn-pink relative mt-10 px-10 text-lg" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }} onClick={onDone}>Let’s go</motion.button>
    </motion.div>
  );
}

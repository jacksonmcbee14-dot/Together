// The match reveal, with a personality per theme family. Respects reduced motion.
import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { useTheme } from '../themes/ThemeProvider';
import { asset } from '../themes/registry';
import { ParticleIcon } from '../themes/decor';

export function Reveal({ title, blurb, children }: { title: string; blurb: string; children?: ReactNode }) {
  const { edition, family, reducedMotion } = useTheme();
  const art = edition.hero?.src ?? edition.decor?.[0];
  const artwork = art ? `url(${asset(art)}) center/cover` : 'linear-gradient(160deg,var(--t-accent2),var(--t-accent))';
  const card = (
    <div className="card text-center">
      <p className="label">It’s a match</p>
      <h2 className="display mt-2 text-[34px] leading-tight">{title}</h2>
      <p className="mt-2 text-sub2">{blurb}</p>
    </div>
  );
  if (reducedMotion) return <div className="space-y-4">{card}{children}</div>;

  const f = family.id;
  let stage: ReactNode;
  if (f === 'record-store') {
    // Record slides out of its sleeve, then the sleeve turns into the card.
    stage = (
      <div className="relative mx-auto h-48 w-full max-w-[320px]">
        <motion.div className="absolute left-[8%] top-2 h-44 w-44 rounded-full" style={{ background: 'repeating-radial-gradient(circle, #141111 0 2px, #231d1d 2px 4px)' }}
          initial={{ x: 0 }} animate={{ x: 110, rotate: 200 }} transition={{ duration: 1.2, ease: 'easeOut' }}>
          <div className="flex h-full items-center justify-center"><div className="h-14 w-14 rounded-full bg-pink" /></div>
        </motion.div>
        <motion.div className="absolute left-0 top-0 h-48 w-48 rounded-sm shadow-xl" style={{ background: artwork }}
          initial={{ x: 0 }} animate={{ x: -10 }} transition={{ duration: 1.2 }}>
          <p className="logo p-3 text-2xl" style={{ color: 'var(--t-on-accent)' }}>Side A</p>
        </motion.div>
      </div>
    );
  } else if (f === 'americana' || f === 'italian-riviera') {
    // Postcard flips from the picture side to the message side.
    stage = (
      <div className="mx-auto h-44 w-full max-w-[320px]" style={{ perspective: 900 }}>
        <motion.div className="relative h-full w-full" style={{ transformStyle: 'preserve-3d' }} initial={{ rotateY: 0 }} animate={{ rotateY: 180 }} transition={{ duration: 1.1, delay: 0.3 }}>
          <div className="absolute inset-0 flex items-center justify-center rounded-md shadow-xl" style={{ backfaceVisibility: 'hidden', background: artwork }}>
            <p className="logo text-4xl" style={{ color: 'var(--t-on-accent)' }}>Greetings!</p>
          </div>
          <div className="absolute inset-0 flex flex-col items-center justify-center rounded-md bg-[#fbf3de] p-4 text-center shadow-xl" style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)', color: '#2a1a10' }}>
            <p className="text-xs uppercase tracking-[0.2em]">Wish you were here</p>
            <p className="mt-1 text-xl font-bold">{title}</p>
          </div>
        </motion.div>
      </div>
    );
  } else if (f === 'pixel-adventure') {
    stage = (
      <div className="relative mx-auto flex h-40 items-end justify-center">
        <motion.div className="h-20 w-28" style={{ background: '#7a4a26', boxShadow: '0 0 0 4px #1a0f22' }} initial={{ y: 0 }} animate={{ y: [0, -6, 0, -4, 0] }} transition={{ duration: 0.8 }} />
        <motion.div className="absolute bottom-20 h-8 w-28 origin-bottom-left" style={{ background: '#a8692e', boxShadow: '0 0 0 4px #1a0f22' }} initial={{ rotate: 0 }} animate={{ rotate: -35 }} transition={{ delay: 0.8, type: 'spring' }} />
        {[0, 1, 2, 3, 4].map((i) => (
          <motion.span key={i} className="absolute bottom-20 text-pink" initial={{ y: 0, opacity: 0 }} animate={{ y: -70 - i * 8, x: (i - 2) * 26, opacity: [0, 1, 0] }} transition={{ delay: 1 + i * 0.08, duration: 1.2 }}>
            <ParticleIcon kind="pixelheart" size={18} />
          </motion.span>
        ))}
      </div>
    );
  } else if (f === 'scrapbook' || f === 'indie-film') {
    // A polaroid develops.
    stage = (
      <motion.div className="mx-auto w-52 bg-[#fbf7ee] p-3 pb-10 shadow-xl" initial={{ rotate: -8, y: 30, opacity: 0 }} animate={{ rotate: -3, y: 0, opacity: 1 }} transition={{ type: 'spring', damping: 14 }}>
        <motion.div className="aspect-square" initial={{ filter: 'brightness(0.15) saturate(0)' }} animate={{ filter: 'brightness(1) saturate(1)' }} transition={{ duration: 1.6, delay: 0.4 }}
          style={{ background: 'linear-gradient(160deg,var(--t-accent2),var(--t-accent))' }} />
      </motion.div>
    );
  } else {
    // Card flip with family particles.
    stage = (
      <div className="relative mx-auto flex h-40 items-center justify-center">
        {Array.from({ length: 10 }, (_, i) => (
          <motion.span key={i} className={i % 2 ? 'absolute text-pink' : 'absolute text-orange'} initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: [0, 1, 0], x: Math.cos(i) * 120, y: Math.sin(i * 1.7) * 60 }} transition={{ duration: 1.4, delay: 0.2 + i * 0.05 }}>
            <ParticleIcon kind={family.particle} size={20} />
          </motion.span>
        ))}
        <motion.div className="h-28 w-20 rounded-xl" style={{ background: 'linear-gradient(135deg,var(--t-accent),var(--t-accent2))' }} initial={{ rotateY: 0 }} animate={{ rotateY: 360, scale: [1, 1.15, 1] }} transition={{ duration: 1 }} />
      </div>
    );
  }
  return (
    <div className="space-y-4">
      {stage}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.3 }}>{card}</motion.div>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.6 }}>{children}</motion.div>
    </div>
  );
}

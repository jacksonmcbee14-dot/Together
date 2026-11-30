import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useStore } from '../state/store';
import { useTheme } from '../themes/ThemeProvider';
import { Sheet, ErrorText, Avatar } from '../components/ui';
import { HeartIcon, MinusIcon, PlusIcon } from '../components/Icons';
import { APPRECIATION_BONUS, CUSTOM_POINTS_MAX, CUSTOM_POINTS_MIN, type ActionDef } from '../config';

export type LogPreset = { who?: 'me' | 'partner'; action?: ActionDef; note?: string };

export default function LogHeart({ open, onClose, preset }: { open: boolean; onClose: () => void; preset?: LogPreset }) {
  const { actions, me, partner, uid, partnerName, colorOf, logHeart, myHeartsHalved } = useStore();
  const { vocab } = useTheme();
  const [who, setWho] = useState<'me' | 'partner'>('me');
  const [picked, setPicked] = useState<ActionDef | null>(null);
  const [custom, setCustom] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customPts, setCustomPts] = useState(5);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [popped, setPopped] = useState<number | null>(null);

  useEffect(() => {
    if (!open) return;
    setWho(preset?.who ?? 'me');
    setPicked(preset?.action ?? null);
    setCustom(false); setCustomName(''); setCustomPts(5);
    setNote(preset?.note ?? ''); setErr(''); setPopped(null);
  }, [open, preset]);

  const toPartner = who === 'partner';
  const action: ActionDef | null = custom
    ? (customName.trim() ? { key: 'custom', label: customName.trim(), points: customPts } : null)
    : picked;
  const total = action ? action.points + (toPartner ? APPRECIATION_BONUS : 0) : 0;
  const presetExtra = preset?.action && !actions.some((a) => a.key === preset.action!.key) ? [preset.action] : [];
  const list = [...presetExtra, ...actions];

  const submit = async () => {
    if (!action || !uid) return;
    const doerId = toPartner ? partner?.id : uid;
    if (!doerId) { setErr('Your partner hasn’t joined yet.'); return; }
    setBusy(true); setErr('');
    try {
      await logHeart({ doerId, action, note });
      setPopped(total);
      setTimeout(onClose, 850);
    } catch (e) { setErr(e instanceof Error ? e.message : String(e)); } finally { setBusy(false); }
  };

  return (
    <Sheet open={open} onClose={onClose} title={toPartner ? 'Appreciate' : vocab.log}>
      <AnimatePresence>
        {popped !== null && (
          <motion.div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center bg-sheet/90"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div initial={{ scale: 0.2, rotate: -12 }} animate={{ scale: [0.2, 1.35, 1], rotate: 0 }} transition={{ duration: 0.55 }}>
              <HeartIcon size={120} className="text-pink drop-shadow-[0_0_24px_var(--t-accent)]" />
            </motion.div>
            <motion.p className="display mt-3 text-5xl" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.15 }}>+{popped}</motion.p>
          </motion.div>
        )}
      </AnimatePresence>

      <p className="label mb-2">Who did it</p>
      <div className="mb-5 grid grid-cols-2 gap-2">
        {([['me', me?.name ?? 'Me', uid], ['partner', partner?.name ?? 'Partner', partner?.id]] as const).map(([k, name, id]) => {
          const on = who === k;
          const c = colorOf(id);
          return (
            <button key={k} onClick={() => setWho(k)} disabled={k === 'partner' && !partner}
              className={`flex min-h-14 items-center gap-3 rounded-2xl border px-3 text-left transition disabled:opacity-40 ${on ? (c === 'pink' ? 'border-pink bg-pink/15' : 'border-orange bg-orange/15') : 'border-line bg-card'}`}>
              <Avatar name={name} color={c} size={32} />
              <span className="font-semibold">{k === 'me' ? 'Me' : name}</span>
            </button>
          );
        })}
      </div>

      {toPartner && (
        <p className="-mt-2 mb-4 rounded-2xl bg-orange/10 px-3 py-2.5 text-sm text-sub2">
          You’re appreciating {partnerName}. That’s <span className="font-semibold text-orange">+{APPRECIATION_BONUS} bonus</span> on top.
        </p>
      )}

      <p className="label mb-2">What {toPartner ? `${partnerName} did` : 'you did'}</p>
      <div className="mb-4 grid grid-cols-2 gap-2">
        {list.map((a) => {
          const on = !custom && picked?.key === a.key && picked.label === a.label;
          return (
            <button key={a.key + a.label} onClick={() => { setPicked(a); setCustom(false); }}
              className={`flex min-h-14 items-center justify-between gap-2 rounded-2xl border px-3 py-2 text-left text-[15px] leading-tight transition active:scale-[0.97] ${on ? 'border-pink bg-pink/15 text-ink' : 'border-line bg-card text-sub2'}`}>
              <span>{a.label}</span>
              <span className={`shrink-0 text-sm font-bold ${on ? 'text-pink' : 'text-sub'}`}>{a.points}</span>
            </button>
          );
        })}
        <button onClick={() => setCustom(true)}
          className={`flex min-h-14 items-center justify-between rounded-2xl border border-dashed px-3 text-left text-[15px] ${custom ? 'border-pink bg-pink/15 text-ink' : 'border-line text-sub2'}`}>
          <span>Something else</span><PlusIcon size={18} />
        </button>
      </div>

      {custom && (
        <div className="mb-4 flex items-center gap-2">
          <input className="input flex-1" placeholder="What was it?" value={customName} onChange={(e) => setCustomName(e.target.value)} autoFocus maxLength={60} />
          <div className="flex items-center rounded-2xl border border-line bg-field">
            <button className="flex h-11 w-10 items-center justify-center text-sub" onClick={() => setCustomPts((p) => Math.max(CUSTOM_POINTS_MIN, p - 1))} aria-label="Fewer points"><MinusIcon /></button>
            <span className="display w-7 text-center text-2xl">{customPts}</span>
            <button className="flex h-11 w-10 items-center justify-center text-sub" onClick={() => setCustomPts((p) => Math.min(CUSTOM_POINTS_MAX, p + 1))} aria-label="More points"><PlusIcon size={18} /></button>
          </div>
        </div>
      )}

      <input className="input mb-3" placeholder="Add a note (optional)" value={note} onChange={(e) => setNote(e.target.value)} maxLength={140} />
      {!toPartner && myHeartsHalved && (
        <p className="mb-3 text-sm text-sub">This one warms the meter at half until {partnerName} logs one. Still counts fully toward your level.</p>
      )}
      <ErrorText>{err}</ErrorText>
      <button className="btn btn-pink mt-2 w-full text-lg" disabled={!action || busy} onClick={submit}>
        <HeartIcon size={20} /> {action ? `Log +${total}` : 'Pick one'}
      </button>
    </Sheet>
  );
}

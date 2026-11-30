import { motion } from 'framer-motion';
import { STAGES, type Stage } from '../config';
import { CheckIcon } from '../components/Icons';

export function StageCards({ value, onPick }: { value: Stage; onPick: (s: Stage) => void }) {
  return (
    <div className="space-y-3">
      {STAGES.map((s, i) => {
        const on = s.key === value;
        return (
          <motion.button
            key={s.key} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
            onClick={() => onPick(s.key)}
            className={`relative w-full rounded-[20px] border p-5 text-left transition active:scale-[0.98] ${on ? 'border-pink bg-gradient-to-br from-pink/20 to-orange/10 glow-pink' : 'border-line bg-card'}`}
          >
            <span className="display block text-[30px]">{s.title}</span>
            <span className="mt-1 block text-sub2">{s.blurb}</span>
            {on && <span className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-pink text-on-accent"><CheckIcon size={18} /></span>}
          </motion.button>
        );
      })}
    </div>
  );
}

export default function StagePicker({ value, onPick, onDone }: { value: Stage; onPick: (s: Stage) => void; onDone: () => void }) {
  return (
    <div className="safe-top mx-auto flex min-h-full max-w-[480px] flex-col px-5 pb-10">
      <div className="py-8">
        <p className="label">One quick thing</p>
        <h1 className="display mt-2 text-[52px]">Where are you two?</h1>
        <p className="mt-2 text-sub2">This sets the default list of hearts. You can change it any time in Settings.</p>
      </div>
      <StageCards value={value} onPick={onPick} />
      <button className="btn btn-pink mt-6 w-full" onClick={onDone}>Let’s go</button>
    </div>
  );
}

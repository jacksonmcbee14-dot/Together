// "Try a date round": a short pass-the-phone sample. Runs entirely on this device; nothing is saved.
import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { DATE_IDEAS, type DateIdea } from '../data/dateIdeas';
import { Reveal } from '../components/Reveal';
import { CheckIcon } from '../components/Icons';

const SAMPLE = ['kitchen-dessert', 'song-drive', 'camera-roll', 'slow-dance', 'twenty-questions'];
type Step = 'intro' | 'p1' | 'handoff' | 'p2' | 'reveal' | 'nomatch';

export default function Demo({ onExit, onSignup }: { onExit: () => void; onSignup: () => void }) {
  const ideas = useMemo(() => SAMPLE.map((id) => DATE_IDEAS.find((i) => i.id === id)!).filter(Boolean), []);
  const [step, setStep] = useState<Step>('intro');
  useEffect(() => { document.getElementById('root')?.scrollTo({top:0}); },[step]);
  const [a, setA] = useState<string[]>([]);
  const [b, setB] = useState<string[]>([]);
  const match = ideas.find((i) => a.includes(i.id) && b.includes(i.id));
  const finish = () => setStep(match ? 'reveal' : 'nomatch');
  return (
    <div className="safe-top mx-auto min-h-full max-w-[480px] space-y-4 px-5 pb-10">
      <button className="min-h-11 text-sm font-semibold" style={{ color: 'var(--t-bg-sub)' }} onClick={onExit}>← Back</button>
      {step === 'intro' && (
        <div className="card space-y-3">
          <p className="label">Sample round · nothing is saved</p>
          <h1 className="display text-[32px]">Try a date round</h1>
          <p className="text-sub2">You’ll each get the same five 20-minute ideas and pick the ones you’d enjoy, in secret. Then we reveal a match.</p>
          <button className="btn btn-pink w-full" onClick={() => setStep('p1')}>Start. I’ll pick first</button>
        </div>
      )}
      {(step === 'p1' || step === 'p2') && (
        <DemoPicker who={step === 'p1' ? 'Player one' : 'Player two'} ideas={ideas} picks={step === 'p1' ? a : b} setPicks={step === 'p1' ? setA : setB}
          onDone={() => (step === 'p1' ? setStep('handoff') : finish())} />
      )}
      {step === 'handoff' && (
        <div className="card space-y-4 py-8 text-center">
          <p className="display text-[32px]">Pass the phone</p>
          <p className="text-sub2">Player one’s picks are hidden.</p>
          <button className="btn btn-pink w-full" onClick={() => setStep('p2')}>I’m player two. Let’s pick</button>
        </div>
      )}
      {step === 'reveal' && match && (
        <Reveal title={match.title} blurb={match.blurb}>
          <div className="space-y-2">
            <button className="btn btn-pink w-full" onClick={onSignup}>Play with my partner</button>
            <button className="btn btn-ghost w-full" onClick={() => { setA([]); setB([]); setStep('intro'); }}>Play the sample again</button>
          </div>
        </Reveal>
      )}
      {step === 'nomatch' && (
        <div className="card space-y-3 text-center">
          <p className="display text-[28px]">No overlap this time</p>
          <p className="text-sub2">That happens! In the real app we’d deal three fresh ideas right away.</p>
          <button className="btn btn-pink w-full" onClick={onSignup}>Play with my partner</button>
          <button className="btn btn-ghost w-full" onClick={() => { setA([]); setB([]); setStep('intro'); }}>Try the sample again</button>
        </div>
      )}
    </div>
  );
}

function DemoPicker({ who, ideas, picks, setPicks, onDone }: { who: string; ideas: DateIdea[]; picks: string[]; setPicks: (p: string[]) => void; onDone: () => void }) {
  return (
    <div className="space-y-3">
      <h1 className="display text-[30px]" style={{ color: 'var(--t-bg-ink)' }}>{who}’s picks</h1>
      {ideas.map((i) => {
        const on = picks.includes(i.id);
        return (
          <motion.button key={i.id} whileTap={{ scale: 0.98 }} aria-pressed={on} onClick={() => setPicks(on ? picks.filter((x) => x !== i.id) : [...picks, i.id])}
            className={`card flex w-full items-start gap-3 text-left ${on ? '!border-pink' : ''}`}>
            <span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 ${on ? 'border-pink bg-pink text-on-accent' : 'border-line text-transparent'}`}><CheckIcon size={15} /></span>
            <span><span className="block font-semibold">{i.title}</span><span className="block text-sm text-sub2">{i.blurb}</span></span>
          </motion.button>
        );
      })}
      <button className="btn btn-pink min-h-12 w-full" onClick={onDone}>{picks.length ? `Done: ${picks.length} pick${picks.length > 1 ? 's' : ''}` : 'None of these. Done'}</button>
    </div>
  );
}

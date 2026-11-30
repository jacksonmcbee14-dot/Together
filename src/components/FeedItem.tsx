import { useStore } from '../state/store';
import type { Heart } from '../lib/api';
import { HeartIcon, SparkIcon, CheckIcon } from './Icons';
import { timeAgo } from '../lib/time';

export default function FeedItem({ heart: h, onClick }: { heart: Heart; onClick: () => void }) {
  const { nameOf, colorOf, hasFelt, canFeel } = useStore();
  const doer = nameOf(h.doer_id);
  const by = nameOf(h.logged_by);
  const c = colorOf(h.doer_id);
  const hex = c === 'pink' ? 'var(--t-accent)' : 'var(--t-accent2)';

  let line: React.ReactNode;
  if (h.kind === 'appreciation') line = <><b style={{ color: colorOf(h.logged_by) === 'pink' ? 'var(--t-accent)' : 'var(--t-accent2)' }}>{by}</b> appreciated that <b style={{ color: hex }}>{doer}</b> {lower(h.label)}</>;
  else if (h.kind === 'felt') line = <><b style={{ color: colorOf(h.logged_by) === 'pink' ? 'var(--t-accent)' : 'var(--t-accent2)' }}>{by}</b> felt it: {lower(h.label)}</>;
  else if (h.kind === 'challenge') line = <><b style={{ color: hex }}>{doer}</b> · {h.label}</>;
  else line = <><b style={{ color: hex }}>{doer}</b> {lower(h.label)}</>;

  const Icon = h.kind === 'challenge' ? SparkIcon : h.kind === 'chore' ? CheckIcon : HeartIcon;
  return (
    <button onClick={onClick} className="flex w-full items-center gap-3 py-3 text-left active:opacity-70">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full" style={{ background: `color-mix(in srgb, ${hex} 16%, transparent)`, color: hex }}><Icon size={18} /></span>
      <div className="min-w-0 flex-1">
        <p className="text-[15px] leading-snug text-sub2 [&_b]:font-semibold">{line}</p>
        {h.note && <p className="truncate text-sm text-sub">“{h.note}”</p>}
        <p className="text-xs text-sub">{timeAgo(h.created_at)}{canFeel(h) && hasFelt(h) ? ' · felt it' : ''}</p>
      </div>
      <span className="display shrink-0 text-xl" style={{ color: hex }}>+{h.points}</span>
    </button>
  );
}

function lower(s: string) {
  return s.charAt(0).toLowerCase() + s.slice(1);
}

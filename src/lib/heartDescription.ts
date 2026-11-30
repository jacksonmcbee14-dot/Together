import type { Heart } from './api';

export function describe(h: Heart, nameOf: (id: string) => string) {
  switch (h.kind) {
    case 'appreciation': return `${nameOf(h.logged_by)} appreciated ${nameOf(h.doer_id)}`;
    case 'felt': return `${nameOf(h.logged_by)} felt it`;
    case 'chore': return `${nameOf(h.doer_id)} checked off a chore`;
    case 'challenge': return 'Weekly challenge complete';
    default: return `${nameOf(h.doer_id)} did this`;
  }
}

// Seed date ideas. Inexpensive, varied, ready to use. Custom ideas live in Supabase.
// cost: 0 = free, 1 = under $20, 2 = under $50.  minutes: typical length.
// quick: fits "We've got 20 minutes" — no reservation, no long drive, works on a regular Tuesday.

export type Place = 'home' | 'out' | 'either';
export type Energy = 'low' | 'med' | 'high';
export type DateIdea = { id: string; title: string; blurb: string; cost: 0 | 1 | 2; minutes: number; place: Place; energy: Energy; quick?: boolean; reservation?: boolean; custom?: boolean };

const d = (id: string, title: string, blurb: string, cost: 0 | 1 | 2, minutes: number, place: Place, energy: Energy, extra: Partial<DateIdea> = {}): DateIdea =>
  ({ id, title, blurb, cost, minutes, place, energy, ...extra });

export const DATE_IDEAS: DateIdea[] = [
  // ── 20 minutes, any Tuesday ──
  d('song-drive', 'Drive around, one song each', 'Take turns picking a song that means something. No destination.', 0, 20, 'out', 'low', { quick: true }),
  d('kitchen-dessert', 'Dessert from what’s in the kitchen', 'No store run. Raid the pantry and invent something.', 0, 20, 'home', 'low', { quick: true }),
  d('camera-roll', 'Three photos, one story', 'Each pick three camera-roll photos and tell the story behind one.', 0, 20, 'home', 'low', { quick: true }),
  d('porch-sit', 'Porch sit with something warm', 'Hot cocoa or tea outside, phones inside.', 0, 20, 'home', 'low', { quick: true }),
  d('slow-dance', 'One slow dance in the kitchen', 'Pick the song together. Then pick another.', 0, 20, 'home', 'low', { quick: true }),
  d('twenty-questions', 'Ten questions you’ve never asked', 'Take turns asking questions neither of you has asked before.', 0, 20, 'home', 'low', { quick: true }),
  d('sunset-walk', 'Walk to see the sunset', 'Around the block or to the nearest spot with a view.', 0, 20, 'out', 'med', { quick: true }),
  d('gas-station-treat', 'Gas station treat run', 'Each pick a snack the other has to try.', 1, 20, 'out', 'low', { quick: true }),
  d('back-rub', 'Shoulder rubs and a podcast episode', 'Trade turns halfway through.', 0, 20, 'home', 'low', { quick: true }),
  d('stargaze-quick', 'Look for three constellations', 'Lie on a blanket in the yard and find them together.', 0, 20, 'home', 'low', { quick: true }),
  d('love-notes', 'Write each other a note, read it aloud', 'Five minutes to write, the rest to read and talk.', 0, 20, 'home', 'low', { quick: true }),
  d('cat-photoshoot', 'Priscilla and Dolly photo shoot', 'Best portrait wins bragging rights.', 0, 20, 'home', 'low', { quick: true }),
  d('drive-thru-shake', 'Split a drive-thru milkshake', 'Two straws, one shake, windows down.', 1, 20, 'out', 'low', { quick: true }),
  d('plan-dream-trip', 'Plan a dream trip in 20 minutes', 'Pick a place, a budget, and the first thing you’d do.', 0, 20, 'home', 'low', { quick: true }),
  d('old-texts', 'Read your oldest texts to each other', 'Scroll back to the beginning and laugh.', 0, 20, 'home', 'low', { quick: true }),
  d('hymn-sing', 'Sing a favorite hymn together', 'Then talk about why it’s your favorite.', 0, 20, 'home', 'low', { quick: true }),
  d('puzzle-sprint', 'Twenty-minute puzzle sprint', 'Start a small puzzle; see how far you get.', 0, 20, 'home', 'low', { quick: true }),
  d('quick-workout', 'Do a short workout together', 'Pick a YouTube video and suffer side by side.', 0, 20, 'home', 'high', { quick: true }),

  // ── Stay in ──
  d('cook-new', 'Cook a recipe neither of you has made', 'Pick one from Meals and split the jobs.', 1, 90, 'home', 'med'),
  d('movie-blanket-fort', 'Blanket fort movie night', 'Build the fort first. Popcorn is mandatory.', 0, 150, 'home', 'low'),
  d('game-night', 'Board game or card night', 'Best of three. Loser makes hot cocoa.', 0, 90, 'home', 'low'),
  d('paint-night', 'Paint each other’s portrait', 'Cheap canvases or paper. Reveal at the same time.', 1, 60, 'home', 'low'),
  d('tasting-flight', 'Blind taste test', 'Chips, chocolate, or soda. Rate them blind.', 1, 45, 'home', 'low'),
  d('candlelit-dinner', 'Candlelit dinner at home', 'Dress up a little, even for spaghetti.', 1, 90, 'home', 'low'),
  d('home-spa', 'Home spa night', 'Face masks, foot soak, calm playlist.', 1, 60, 'home', 'low'),
  d('build-something', 'Build or fix one small thing together', 'A shelf, a planter, a squeaky door.', 1, 90, 'home', 'med'),
  d('scrapbook-night', 'Make a page of your scrapbook', 'Print a few photos and write captions.', 1, 60, 'home', 'low'),
  d('family-history', 'Family history night', 'Find one ancestor story each on FamilySearch.', 0, 60, 'home', 'low'),
  d('bake-off', 'Mini bake-off', 'Same recipe, separate bowls. Judge together.', 1, 90, 'home', 'med'),
  d('karaoke', 'Living room karaoke', 'YouTube lyrics and a hairbrush mic.', 0, 60, 'home', 'high'),
  d('letter-future', 'Letters to your future selves', 'Seal them for your next anniversary.', 0, 45, 'home', 'low'),
  d('breakfast-dinner', 'Breakfast for dinner', 'Pancakes, eggs, and the good syrup.', 1, 60, 'home', 'low'),

  // ── Go out ──
  d('picnic-park', 'Picnic at a park you haven’t tried', 'Sandwiches, a blanket, and a frisbee.', 1, 120, 'out', 'med'),
  d('thrift-challenge', 'Thrift store challenge', '$5 each: find the best gift for the other.', 1, 90, 'out', 'med'),
  d('hike-short', 'Short hike to a viewpoint', 'Pick a trail under 3 miles.', 0, 120, 'out', 'high'),
  d('library-date', 'Library date', 'Each pick a book for the other, then read a chapter.', 0, 75, 'out', 'low'),
  d('dollar-tacos', 'Taco crawl', 'Two or three cheap spots, one taco each.', 2, 120, 'out', 'med'),
  d('bowling', 'Bowling or mini golf', 'Loser buys the shake after.', 2, 90, 'out', 'med'),
  d('temple-grounds', 'Walk the temple grounds', 'Evening walk, then talk about what you’re grateful for.', 0, 60, 'out', 'low'),
  d('farmers-market', 'Farmers market morning', 'Pick ingredients and make lunch together.', 1, 120, 'out', 'med'),
  d('ice-cream-tour', 'Ice cream taste-off', 'Two shops, same flavor. Pick a winner.', 1, 75, 'out', 'low'),
  d('bike-ride', 'Bike ride and a snack stop', 'Somewhere flat and pretty.', 0, 90, 'out', 'high'),
  d('drive-in-sunset', 'Scenic drive to a lookout', 'Bring snacks; watch the lights come on.', 1, 120, 'out', 'low'),
  d('museum-free', 'Free museum or gallery night', 'Each pick a favorite piece and explain why.', 0, 120, 'out', 'low'),
  d('ice-skating', 'Ice skating', 'Hold hands. Fall gracefully.', 2, 90, 'out', 'high'),
  d('stargazing-drive', 'Drive out of town to stargaze', 'Blankets, cocoa, and a sky app.', 1, 150, 'out', 'low'),
  d('dinner-reservation', 'Dinner somewhere nicer than usual', 'Book a table and dress up.', 2, 120, 'out', 'low', { reservation: true }),
  d('concert-park', 'Free outdoor concert or event', 'Check the city calendar.', 0, 150, 'out', 'med'),
  d('rock-climbing', 'Indoor climbing session', 'Day passes and borrowed shoes.', 2, 120, 'out', 'high', { reservation: true }),
  d('service-date', 'Serve someone together', 'Drop off cookies or help a neighbor with yardwork.', 1, 90, 'either', 'med'),
  d('photo-walk', 'Photo walk', 'Same theme, separate shots. Compare at the end.', 0, 75, 'either', 'med'),
  d('new-sport', 'Try a new sport', 'Pickleball, frisbee golf, or tennis at a public court.', 0, 90, 'out', 'high'),
  d('bookstore', 'Bookstore and hot chocolate', 'Browse, then read the first page of each other’s pick.', 1, 90, 'out', 'low'),
  d('lake-day', 'Lake or reservoir afternoon', 'Skip rocks, walk the shore, pack lunch.', 1, 240, 'out', 'med'),
];

export const BUDGETS = [
  { key: 0, label: 'Free' },
  { key: 1, label: 'Under $20' },
  { key: 2, label: 'Under $50' },
] as const;
export const TIMES = [
  { key: 20, label: '20 min' },
  { key: 60, label: '1 hour' },
  { key: 120, label: '2 hours' },
  { key: 240, label: 'All evening' },
] as const;
export const PREFS = [
  { key: 'home', label: 'Stay in' },
  { key: 'out', label: 'Go out' },
  { key: 'low', label: 'Low energy' },
  { key: 'active', label: 'Active' },
  { key: 'spontaneous', label: 'No reservations' },
] as const;
export type Pref = (typeof PREFS)[number]['key'];
export type Constraints = { budget: 0 | 1 | 2; minutes: number; prefs: Pref[]; quick?: boolean };

/** Ideas that fit the constraints (budget, time, optional preferences). */
export function fits(idea: DateIdea, c: Constraints): boolean {
  if ((c.quick || c.minutes <= 20) && !idea.quick) return false;
  if (idea.cost > c.budget || idea.minutes > c.minutes) return false;
  if (c.prefs.includes('home') && !c.prefs.includes('out') && idea.place === 'out') return false;
  if (c.prefs.includes('out') && !c.prefs.includes('home') && idea.place === 'home') return false;
  if (c.prefs.includes('low') && !c.prefs.includes('active') && idea.energy === 'high') return false;
  if (c.prefs.includes('active') && !c.prefs.includes('low') && idea.energy === 'low') return false;
  if (c.prefs.includes('spontaneous') && idea.reservation) return false;
  return true;
}

/** Deal n ideas that fit, avoiding `exclude`, shuffled. */
export function deal(all: DateIdea[], c: Constraints, n: number, exclude: string[] = []): DateIdea[] {
  const pool = all.filter((i) => fits(i, c) && !exclude.includes(i.id));
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  return pool.slice(0, n);
}

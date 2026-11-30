// =====================================================================
// Together: every tweakable number and list lives here.
// Change a value, push to main, and the site redeploys in about a minute.
// =====================================================================

export const TIMEZONE = 'America/Denver';

// ---------- Meter -----------------------------------------------------
export const METER_MAX = 400;
export const TIERS = [
  { name: 'Running on Empty', min: 0 },
  { name: 'Partners in Crime', min: 100 },
  { name: 'Crazy in Love', min: 200 },
  { name: 'Hot Together', min: 300 },
] as const;

/** Warmth lost for each full day with zero hearts. */
export const COOLING_PER_DAY = 10;
/** Cooling multiplier while in the top tier (Hot Together). */
export const TOP_TIER_COOLING_MULTIPLIER = 2;
/** Cooling never takes warmth below this. */
export const COOLING_FLOOR = 100;

// ---------- Bonuses ---------------------------------------------------
/** "Felt it" on a heart your partner logged: bonus to the doer. */
export const FELT_IT_BONUS = 2;
/** Appreciating your partner directly: added on top of the action's points. */
export const APPRECIATION_BONUS = 3;
/** Weekly challenge completion: points to EACH of you. */
export const CHALLENGE_POINTS = 15;

// ---------- Both-effort rule ------------------------------------------
export const EFFORT_WINDOW_DAYS = 7;
/** If one of you has this many more self-logged hearts than the other... */
export const EFFORT_GAP = 4;
/** ...their further self-logged hearts add this fraction to warmth. */
export const EFFORT_FACTOR = 0.5;

// ---------- Lifetime level --------------------------------------------
/** XP needed to reach each level. Level 1 starts at index 0. */
export const LEVEL_THRESHOLDS = [
  0, 50, 150, 300, 500, 800, 1200, 1700, 2300, 3000, 3800, 4700, 5700, 6800, 8000, 9500, 11000, 13000, 15000, 17500,
];

// ---------- Chores ----------------------------------------------------
export const DEFAULT_CHORE_POINTS = 3;
/** Checking off a chore assigned to your partner logs this instead. */
export const TAKE_OVER_CHORE = { key: 'took_over_chore', label: 'Took over their chore', points: 6 };

// ---------- Weekly rewards --------------------------------------------
export const DEFAULT_REWARD_TARGET = 10;
/** Suggested reward by first name (lowercase). Anyone else gets the fallback. */
export const DEFAULT_REWARDS: Record<string, string> = {
  jackson: 'Round of golf',
  kaylee: 'Swing dancing night together',
};
export const FALLBACK_REWARD = 'Pick something you love';

// ---------- Custom action limits --------------------------------------
export const CUSTOM_POINTS_MIN = 1;
export const CUSTOM_POINTS_MAX = 10;

// ---------- Stages & default actions -----------------------------------
export type Stage = 'dating' | 'serious' | 'married';
export type ActionDef = { key: string; label: string; points: number };

export const STAGES: { key: Stage; title: string; blurb: string }[] = [
  { key: 'dating', title: 'Just started dating', blurb: 'Little gestures, big butterflies.' },
  { key: 'serious', title: 'Serious', blurb: 'Building a life that fits you both.' },
  { key: 'married', title: 'Married', blurb: 'Running a home and a love story together.' },
];
export const DEFAULT_STAGE: Stage = 'married';

export const ACTIONS: Record<Stage, ActionDef[]> = {
  dating: [
    { key: 'sweet_text', label: 'Sent a sweet text', points: 3 },
    { key: 'planned_date', label: 'Planned a date', points: 6 },
    { key: 'compliment', label: 'Gave a real compliment', points: 3 },
    { key: 'picked_up', label: 'Picked them up', points: 4 },
    { key: 'small_surprise', label: 'Small surprise', points: 5 },
    { key: 'asked_day', label: 'Asked about their day', points: 3 },
    { key: 'paid_attention', label: 'Remembered a little detail', points: 4 },
    { key: 'made_laugh', label: 'Made them laugh', points: 3 },
  ],
  serious: [
    { key: 'cooked_for_them', label: 'Cooked for them', points: 6 },
    { key: 'planned_trip', label: 'Planned a trip', points: 7 },
    { key: 'met_people', label: 'Showed up for their people', points: 6 },
    { key: 'helped_goal', label: 'Helped with their goal', points: 6 },
    { key: 'shared_routine', label: 'Kept our shared routine', points: 4 },
    { key: 'did_favor', label: 'Did them a favor', points: 4 },
    { key: 'walked_priscilla', label: 'Walked Priscilla', points: 4 },
    { key: 'wrote_note', label: 'Wrote a note', points: 4 },
  ],
  married: [
    { key: 'dishes', label: 'Did the dishes', points: 5 },
    { key: 'walked_priscilla', label: 'Walked Priscilla', points: 4 },
    { key: 'cooked_dinner', label: 'Cooked dinner', points: 6 },
    { key: 'laundry', label: 'Laundry washed-to-folded', points: 6 },
    { key: 'bathroom', label: 'Cleaned the bathroom', points: 7 },
    { key: 'took_over_chore', label: 'Took over their chore', points: 6 },
    { key: 'breakfast', label: 'Made breakfast', points: 5 },
    { key: 'wrote_note', label: 'Wrote a note', points: 4 },
    { key: 'grocery_run', label: 'Did the grocery run', points: 5 },
  ],
};

/** Used by "We made this" on a meal, whatever the stage. */
export const COOKED_DINNER: ActionDef = { key: 'cooked_dinner', label: 'Cooked dinner', points: 6 };
/** Used after checking off the grocery list. */
export const GROCERY_RUN: ActionDef = { key: 'grocery_run', label: 'Did the grocery run', points: 5 };

// ---------- Weekly challenges ------------------------------------------
// One is picked per week (Sunday to Saturday), rotating through the list.
export type Challenge = { title: string; detail: string; target: number };
export const CHALLENGES: Challenge[] = [
  { title: 'Cook a new meal together', detail: 'Pick something from Meals neither of you has made.', target: 1 },
  { title: 'Try a new restaurant', detail: 'Somewhere neither of you has been.', target: 1 },
  { title: 'A phone-free evening', detail: 'Phones in a drawer from dinner to bed.', target: 1 },
  { title: 'Walk Priscilla together', detail: 'Three walks, both of you on the leash.', target: 3 },
  { title: 'Breakfast in bed', detail: 'One of you, one morning, no occasion needed.', target: 1 },
  { title: 'Sunset drive', detail: 'Find a spot, park, and watch it go down.', target: 1 },
  { title: 'Three love notes', detail: 'Hide them where the other will find them.', target: 3 },
  { title: 'Game night for two', detail: 'Cards, a board game, or a video game co-op.', target: 1 },
  { title: 'Plan a dream trip', detail: 'Budget, dates, the works. Even if it is just a plan.', target: 1 },
  { title: 'Dance in the kitchen', detail: 'One song, full commitment.', target: 1 },
  { title: 'Deep clean one room together', detail: 'Music on, finish it in one go.', target: 1 },
  { title: 'Picnic', detail: 'Park, backyard, or living-room floor.', target: 1 },
  { title: 'Ask 10 new questions', detail: 'Things you have never asked each other.', target: 1 },
  { title: 'Workout together', detail: 'Hike, gym, or a YouTube workout. Twice this week.', target: 2 },
  { title: 'Movie night, their pick', detail: 'Swap who picks. No complaints.', target: 1 },
  { title: 'Bake something from scratch', detail: 'Cookies, bread, a pie. Messy is fine.', target: 1 },
  { title: 'Stargaze', detail: 'Blanket, dark spot, ten minutes minimum.', target: 1 },
  { title: 'Revisit your first date', detail: 'Same place, or recreate it at home.', target: 1 },
  { title: 'Five gratitudes each', detail: 'Tell each other five things you are grateful for.', target: 1 },
  { title: 'Morning coffee together', detail: 'Sit down together before the day starts, three times.', target: 3 },
];

// ---------- Study reminders (Web Push) ----------
/** Public VAPID key (safe to ship). The private key lives only in the Supabase function's secrets. */
export const VAPID_PUBLIC_KEY = 'BLjXPw98bjTdruZfunZ-JNZuC_ouxxgdlDSIyDU7q1xbqXcGDB4qqkt79TgogZFkZb8e1HfqVxITgWsZPCGW0fg';
export const DEFAULT_STUDY_TIME = '21:00';

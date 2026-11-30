// Premade chores for "Add chores". Frequencies are suggestions; everything is editable.
export type Freq = 'daily' | 'weekdays' | 'weekly' | 'once';
export type LibChore = { name: string; freq: Freq; days?: number[] };

export const CHORE_LIBRARY: { category: string; chores: LibChore[] }[] = [
  { category: 'Kitchen', chores: [
    { name: 'Unload the dishwasher', freq: 'daily' },
    { name: 'Load the dishwasher', freq: 'daily' },
    { name: 'Wipe counters', freq: 'daily' },
    { name: 'Hand-wash dishes', freq: 'daily' },
    { name: 'Clean out the fridge', freq: 'weekly' },
    { name: 'Wipe the microwave', freq: 'weekly' },
    { name: 'Mop the kitchen floor', freq: 'weekly' },
  ] },
  { category: 'Trash & recycling', chores: [
    { name: 'Take out trash', freq: 'weekdays', days: [1, 4] },
    { name: 'Take out recycling', freq: 'weekly' },
    { name: 'Take bins to the curb', freq: 'weekly' },
  ] },
  { category: 'Cats', chores: [
    { name: 'Scoop litter boxes', freq: 'daily' },
    { name: 'Refill cat water', freq: 'daily' },
    { name: 'Feed Priscilla and Dolly', freq: 'daily' },
    { name: 'Change the litter', freq: 'weekly' },
    { name: 'Brush the cats', freq: 'weekly' },
  ] },
  { category: 'Laundry', chores: [
    { name: 'Wash towels', freq: 'weekly' },
    { name: 'Change sheets', freq: 'weekly' },
    { name: 'Fold and put away laundry', freq: 'weekdays', days: [2, 6] },
    { name: 'Run a load of laundry', freq: 'weekdays', days: [1, 4] },
  ] },
  { category: 'Cleaning', chores: [
    { name: 'Vacuum', freq: 'weekly' },
    { name: 'Clean the bathroom', freq: 'weekly' },
    { name: 'Clean mirrors', freq: 'weekly' },
    { name: 'Dust', freq: 'weekly' },
    { name: 'Tidy the living room', freq: 'daily' },
    { name: 'Make the bed', freq: 'daily' },
  ] },
  { category: 'Together rituals', chores: [
    { name: 'Pray together', freq: 'daily' },
    { name: 'Take a walk together', freq: 'daily' },
    { name: 'Read together', freq: 'daily' },
    { name: 'Put phones away for a little while', freq: 'daily' },
    { name: 'Weekly relationship check-in', freq: 'weekly' },
  ] },
  { category: 'Home & errands', chores: [
    { name: 'Grocery run', freq: 'weekly' },
    { name: 'Water the plants', freq: 'weekdays', days: [1, 4] },
    { name: 'Meal plan for the week', freq: 'weekly' },
    { name: 'Pay bills', freq: 'once' },
    { name: 'Wash the car', freq: 'once' },
  ] },
];

export const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

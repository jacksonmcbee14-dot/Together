import type { Family, Vocab } from './types';

export const BASE_VOCAB: Vocab = {
  home: 'Home', chores: 'Chores', groceries: 'Groceries', meals: 'Meals', weekly: 'Weekly',
  challenge: 'Weekly challenge', rewards: 'Rewards', feed: 'Recent', streak: 'Together streak',
  meter: 'Relationship meter', level: 'Level', log: 'Log a heart', together: 'We did something together today',
};

export const FAMILIES: Family[] = [
  {
    id: 'classic', name: 'Together Classic', blurb: 'The original: Vice City night meets Apple Fitness.',
    vocab: {}, particle: 'heart', celebrate: { tier: 'Tier up', reward: 'Reward earned', challenge: 'Challenge complete' },
  },
  {
    id: 'scrapbook', name: 'The Scrapbook', blurb: 'A nostalgic journey through our love story: torn paper, polaroids and handwriting.',
    vocab: { chores: 'Our Chores', groceries: 'Shopping List', meals: 'Recipe Box', weekly: 'This Week', challenge: 'Weekly Challenge', rewards: 'This Week’s Reward', feed: 'Our Feed', streak: 'Our Streak', meter: 'Our Relationship', level: 'Chapter' },
    particle: 'flower', celebrate: { tier: 'A new chapter', reward: 'Reward earned', challenge: 'Challenge complete' },
  },
  {
    id: 'record-store', name: 'The Record Store', blurb: 'Spin our love forever. Walnut, vinyl and 1975 album art.',
    vocab: { chores: 'The Setlist', groceries: 'Tracklist', meals: 'Recipe Crate', weekly: 'This Week', challenge: 'Featured Track', rewards: 'Collector’s Rewards', feed: 'Now Playing', streak: 'On Repeat', meter: 'Warmth', level: 'Collection', log: 'Drop a heart' },
    particle: 'note', celebrate: { tier: 'New pressing', reward: 'Gold record', challenge: 'Track complete' },
  },
  {
    id: 'national-park', name: 'National Park', blurb: 'Explore life together. Park posters, trail markers and campfires.',
    vocab: { chores: 'Trail Chores', groceries: 'Supply List', meals: 'Camp Kitchen', weekly: 'Adventures', challenge: 'This Week’s Adventure', rewards: 'Park Pass', feed: 'Adventure Log', meter: 'Our Relationship Trail', level: 'Elevation' },
    particle: 'pine', celebrate: { tier: 'New trailhead', reward: 'Stamp earned', challenge: 'Adventure complete' },
  },
  {
    id: 'italian-riviera', name: 'Italian Riviera', blurb: 'La dolce vita, insieme. Lemons, Vespas and coastal postcards.',
    vocab: { groceries: 'La Spesa', meals: 'Trattoria', weekly: 'Weekly Rewards', challenge: 'Weekly Challenge', rewards: 'Travel Tickets', feed: 'Our Story', meter: 'Our Journey', level: 'Livello' },
    particle: 'lemon', celebrate: { tier: 'Next stop', reward: 'Ticket earned', challenge: 'Challenge complete' },
  },
  {
    id: 'space-age', name: 'Space Age', blurb: 'Reach new heights together. The future, as imagined in 1977.',
    vocab: { chores: 'Ship Duties', groceries: 'Supply Manifest', meals: 'Galley', weekly: 'Missions', challenge: 'Mission', rewards: 'Mission Patches', feed: 'Mission Log', meter: 'Relationship Meter', level: 'Rank' },
    particle: 'star', celebrate: { tier: 'Orbit reached', reward: 'Patch earned', challenge: 'Mission complete' },
  },
  {
    id: 'americana', name: 'Vintage Americana', blurb: 'Good times. Together. Neon diners, chrome and desert highways.',
    vocab: { meals: 'Diner Menu', weekly: 'Rewards', challenge: 'This Week Together', rewards: 'Coupons', feed: 'Road Log', meter: 'Relationship Meter', level: 'Mileage' },
    particle: 'star', celebrate: { tier: 'Shifting up', reward: 'Coupon earned', challenge: 'Challenge complete' },
  },
  {
    id: 'indie-film', name: 'Indie Film', blurb: 'Our story, frame by frame. Film grain and quiet moments.',
    vocab: { weekly: 'This Week', challenge: 'This Week’s Scene', feed: 'Scenes', meter: 'Our Story', level: 'Reel', rewards: 'Rewards' },
    particle: 'film', celebrate: { tier: 'New act', reward: 'That’s a wrap', challenge: 'Scene complete' },
  },
  {
    id: 'art-deco', name: 'Art Deco', blurb: 'A timeless love. Emerald, champagne gold and geometry.',
    vocab: { chores: 'Household', groceries: 'Provisions', meals: 'The Menu', weekly: 'The Week', challenge: 'Weekly Engagement', rewards: 'Invitations', feed: 'Society Pages', meter: 'Relationship', level: 'Tier' },
    particle: 'diamond', celebrate: { tier: 'Ascending', reward: 'Invitation earned', challenge: 'Engagement complete' },
  },
  {
    id: 'pixel-adventure', name: 'Pixel Adventure', blurb: 'Level up together. Cozy RPG nights with Priscilla and Dolly.',
    vocab: { chores: 'Quest Log', groceries: 'Inventory', meals: 'Recipes', weekly: 'Rewards', challenge: 'Side Quest', rewards: 'Treasure', feed: 'Adventure Log', streak: 'Streak', meter: 'Hearts', level: 'LV', log: 'Log Heart' },
    particle: 'pixelheart', celebrate: { tier: 'Level up!', reward: 'Treasure found!', challenge: 'Quest complete!' },
  },
];

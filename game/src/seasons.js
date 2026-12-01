// Moonpetal Farm — the year's four seasons and the calendar they make.
// Each season lasts 7 days. The calendar panel draws one row per season
// and marks today, so the player can plan around the season a crop loves.

export const DAYS_PER_SEASON = 7;

export const SEASONS = [
  { id: 'sprout', name: 'Sprout',  tint: '#7fd08a', note: 'Nightmint grows twice as fast.' },
  { id: 'bloom',  name: 'Bloom',   tint: '#c9a7ff', note: 'Moonpetal grows twice as fast.' },
  { id: 'ember',  name: 'Ember',   tint: '#ffb35c', note: 'Starberry & Glowpumpkin grow twice as fast.' },
  { id: 'frost',  name: 'Frost',   tint: '#9fd8ff', note: 'Lunabean grows twice as fast.' },
];

export const SEASON_COUNT = SEASONS.length;

export function seasonOfDay(day) {
  const index = Math.floor((day - 1) / DAYS_PER_SEASON) % SEASON_COUNT;
  return SEASONS[index];
}

export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

// Moon phase for a day, 0 new .. 7 full-ish, cycling every 8 days.
export function moonPhase(day) {
  return (day - 1) % 8;
}

export const MOON_PHASE_NAMES = [
  'New Moon', 'Crescent', 'Half Moon', 'Gibbous',
  'Full Moon', 'Gibbous', 'Half Moon', 'Crescent',
];

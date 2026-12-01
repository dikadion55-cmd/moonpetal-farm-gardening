// Moonpetal Farm — every crop the night garden can grow.
// A crop is defined by how long it takes, what its seed costs, what the
// harvest sells for, and which season loves it (a loved crop grows twice
// as fast, so the season you are in shapes what is worth planting).

export const CROP_DEFS = [
  {
    id: 'moonpetal', name: 'Moonpetal', seedPrice: 6, sellPrice: 18,
    daysToGrow: 2, favoredSeason: 'bloom',
    blurb: 'Pale petals that open only under moonlight. Fast and kind.',
    sprout: '#b8e6a0', leaf: '#5da85a', bloom: '#f2e9ff', glow: '#c9a7ff',
  },
  {
    id: 'nightmint', name: 'Nightmint', seedPrice: 4, sellPrice: 12,
    daysToGrow: 2, favoredSeason: 'sprout',
    blurb: 'Cool leaves for midnight tea. Cheap seed, steady coins.',
    sprout: '#a8e6c8', leaf: '#3f9e6e', bloom: '#d8fff0', glow: '#7fe0b0',
  },
  {
    id: 'starberry', name: 'Starberry', seedPrice: 10, sellPrice: 34,
    daysToGrow: 3, favoredSeason: 'ember',
    blurb: 'Berries that twinkle like fallen stars. Worth the wait.',
    sprout: '#c8d8a0', leaf: '#6a8f4a', bloom: '#ffd94d', glow: '#ffe98a',
  },
  {
    id: 'lunabean', name: 'Lunabean', seedPrice: 14, sellPrice: 46,
    daysToGrow: 4, favoredSeason: 'frost',
    blurb: 'Beans that climb toward the moon. Slow, but a fat harvest.',
    sprout: '#a0c8a8', leaf: '#4a7a5a', bloom: '#9fd8ff', glow: '#bfe6ff',
  },
  {
    id: 'glowpumpkin', name: 'Glowpumpkin', seedPrice: 22, sellPrice: 80,
    daysToGrow: 5, favoredSeason: 'ember',
    blurb: 'A lantern gourd. Five watered days for the biggest payout.',
    sprout: '#d8c8a0', leaf: '#7a8f3a', bloom: '#ff9a3d', glow: '#ffb35c',
  },
];

export function cropById(id) {
  return CROP_DEFS.find((c) => c.id === id) ?? null;
}

// Growth stage of a plot: 0 sprout, 1 leafy, 2 budding, 3 ready to pick.
export function growthStage(growth) {
  if (growth >= 1) return 3;
  if (growth >= 0.66) return 2;
  if (growth >= 0.33) return 1;
  return 0;
}

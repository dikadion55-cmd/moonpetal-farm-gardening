// Moonpetal Farm — staged states for the entry's screenshots.
// Opening the game with ?shot=cover (or inventory, calendar, harvest)
// sets up one readable moment of play, so each screenshot shows the game
// at its best without a human having to play for twenty minutes first.
// These states are only staging: the game itself plays exactly the same.

function setPlot(game, index, cropId, growth, watered) {
  const plot = game.state.garden.plotAt(index);
  plot.cropId = cropId;
  plot.growth = growth;
  plot.watered = watered;
  plot.justPlanted = false;
}

function setSeeds(game, counts) {
  for (const [id, n] of Object.entries(counts)) game.state.seeds[id] = n;
}

function setHarvest(game, counts) {
  for (const [id, n] of Object.entries(counts)) game.state.harvest[id] = n;
}

const STAGES = {
  // Beds at every growth stage, the watering can in hand over a bed.
  cover(game) {
    const s = game.state;
    s.day = 6; s.coins = 64;
    setPlot(game, 0, 'moonpetal', 1, false);
    setPlot(game, 1, 'moonpetal', 0.7, true);
    setPlot(game, 2, 'starberry', 0.4, true);
    setPlot(game, 3, 'nightmint', 0.1, false);
    setPlot(game, 4, 'lunabean', 0.85, true);
    setPlot(game, 5, 'glowpumpkin', 0.55, true);
    setPlot(game, 6, 'moonpetal', 0.35, false);
    setPlot(game, 8, 'starberry', 1, false);
    setPlot(game, 9, 'nightmint', 0.7, true);
    setPlot(game, 11, 'lunabean', 0.2, false);
    setSeeds(game, { moonpetal: 3, nightmint: 2, starberry: 1, lunabean: 2, glowpumpkin: 1 });
    setHarvest(game, { moonpetal: 2, starberry: 1 });
    game.setTool('can');
    s.mouse = { x: 560, y: 300 };
    s.hoverPlot = 5;
  },

  // The seed and harvest inventory open over a tended garden.
  inventory(game) {
    const s = game.state;
    s.day = 9; s.coins = 112;
    setPlot(game, 0, 'starberry', 1, false);
    setPlot(game, 1, 'moonpetal', 0.5, true);
    setPlot(game, 2, 'glowpumpkin', 0.8, true);
    setPlot(game, 3, 'nightmint', 1, false);
    setPlot(game, 5, 'lunabean', 0.45, true);
    setPlot(game, 6, 'moonpetal', 0.9, false);
    setPlot(game, 9, 'starberry', 0.3, true);
    setPlot(game, 10, 'nightmint', 0.6, false);
    setSeeds(game, { moonpetal: 4, nightmint: 5, starberry: 2, lunabean: 3, glowpumpkin: 1 });
    setHarvest(game, { moonpetal: 5, nightmint: 3, starberry: 2, lunabean: 1, glowpumpkin: 0 });
    game.setTool('seed');
    game.selectSeed(0);
    s.panel = 'inventory';
  },

  // The season calendar open, showing the year's four seasons.
  calendar(game) {
    const s = game.state;
    s.day = 13; s.coins = 87;
    setPlot(game, 0, 'glowpumpkin', 0.7, true);
    setPlot(game, 1, 'starberry', 1, false);
    setPlot(game, 2, 'moonpetal', 0.4, false);
    setPlot(game, 4, 'lunabean', 1, false);
    setPlot(game, 5, 'nightmint', 0.85, true);
    setPlot(game, 7, 'starberry', 0.55, true);
    setPlot(game, 8, 'moonpetal', 1, false);
    setPlot(game, 10, 'glowpumpkin', 0.25, false);
    setSeeds(game, { moonpetal: 2, nightmint: 1, starberry: 3, lunabean: 1, glowpumpkin: 2 });
    setHarvest(game, { moonpetal: 1, starberry: 4 });
    game.setTool('seed');
    s.panel = 'calendar';
  },

  // A late night with several crops glowing READY and the basket in hand.
  harvest(game) {
    const s = game.state;
    s.day = 15; s.coins = 143;
    setPlot(game, 0, 'moonpetal', 1, false);
    setPlot(game, 1, 'starberry', 1, false);
    setPlot(game, 2, 'glowpumpkin', 1, false);
    setPlot(game, 3, 'lunabean', 0.95, true);
    setPlot(game, 4, 'nightmint', 1, false);
    setPlot(game, 5, 'moonpetal', 0.6, true);
    setPlot(game, 6, 'starberry', 0.75, false);
    setPlot(game, 8, 'lunabean', 1, false);
    setPlot(game, 9, 'nightmint', 0.5, true);
    setPlot(game, 11, 'glowpumpkin', 0.4, false);
    setSeeds(game, { moonpetal: 1, nightmint: 2, starberry: 0, lunabean: 1, glowpumpkin: 0 });
    setHarvest(game, { moonpetal: 3, nightmint: 2, starberry: 1 });
    game.setTool('harvest');
    s.mouse = { x: 379, y: 174 };
    s.hoverPlot = 0;
  },
};

export function applyShot(game, name) {
  const stage = STAGES[name];
  if (!stage) return false;
  stage(game);
  return true;
}

// Moonpetal Farm — the garden bed grid and everything that happens in it.
// A plot holds one crop, a growth fraction (0..1), and whether its soil is
// wet. Only a watered crop grows when the day ends, so watering is the
// daily rhythm: plant, water, sleep, repeat. A crop in its favored season
// grows twice as fast.

import { cropById, growthStage } from './crops.js';
import { seasonOfDay } from './seasons.js';

export const PLOT_COLS = 4;
export const PLOT_ROWS = 3;

export function emptyPlot() {
  return { cropId: null, growth: 0, watered: false, justPlanted: false };
}

export class Garden {
  constructor() {
    this.plots = [];
    for (let i = 0; i < PLOT_COLS * PLOT_ROWS; i++) this.plots.push(emptyPlot());
  }

  plotAt(index) { return this.plots[index]; }

  plant(index, cropId) {
    const plot = this.plots[index];
    if (!plot || plot.cropId) return false;
    plot.cropId = cropId;
    plot.growth = 0;
    plot.watered = false;
    plot.justPlanted = true;
    return true;
  }

  water(index) {
    const plot = this.plots[index];
    if (!plot || !plot.cropId || plot.watered) return false;
    plot.watered = true;
    return true;
  }

  harvest(index) {
    const plot = this.plots[index];
    if (!plot || !plot.cropId || plot.growth < 1) return null;
    const cropId = plot.cropId;
    this.plots[index] = emptyPlot();
    return cropId;
  }

  stageOf(plot) {
    if (!plot.cropId) return -1;
    return growthStage(plot.growth);
  }

  readyCount() {
    return this.plots.filter((p) => p.cropId && p.growth >= 1).length;
  }

  plantedCount() {
    return this.plots.filter((p) => p.cropId).length;
  }

  // One night passes. Watered crops grow; wet soil dries by morning.
  // Returns how many plots grew, for the day summary.
  advanceDay(day) {
    const season = seasonOfDay(day);
    let grew = 0;
    for (const plot of this.plots) {
      if (!plot.cropId) continue;
      plot.justPlanted = false;
      if (!plot.watered) continue;
      const def = cropById(plot.cropId);
      const pace = def.favoredSeason === season.id ? 2 : 1;
      plot.growth = Math.min(1, plot.growth + pace / def.daysToGrow);
      plot.watered = false;
      grew++;
    }
    return grew;
  }
}

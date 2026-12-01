// Moonpetal Farm — mouse and keyboard play.
// Click a bed to plant, water or harvest depending on the tool in hand;
// click a seed card to pick it (its bottom line buys one); the top-bar
// buttons end the day, sell the harvest, and open the two panels.

import {
  plotAtPoint, seedCardAtPoint, seedCardRect, topButtonAtPoint,
  VIEW_W, VIEW_H, SEED_BAR_Y,
} from './render.js';

function toGameCoords(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * VIEW_W,
    y: ((clientY - rect.top) / rect.height) * VIEW_H,
  };
}

export function attachInput(canvas, game) {
  canvas.addEventListener('pointermove', (ev) => {
    const p = toGameCoords(canvas, ev.clientX, ev.clientY);
    game.state.mouse = p;
    game.state.hoverPlot = plotAtPoint(p.x, p.y);
  });

  canvas.addEventListener('pointerleave', () => {
    game.state.mouse = null;
    game.state.hoverPlot = -1;
  });

  canvas.addEventListener('pointerdown', (ev) => {
    const p = toGameCoords(canvas, ev.clientX, ev.clientY);
    game.state.mouse = p;

    const button = topButtonAtPoint(p.x, p.y);
    if (button) {
      if (button === 'endDay') game.endDay();
      if (button === 'sell') game.sellHarvest();
      if (button === 'inventory') game.togglePanel('inventory');
      if (button === 'calendar') game.togglePanel('calendar');
      return;
    }

    const seedIndex = seedCardAtPoint(p.x, p.y);
    if (seedIndex >= 0) {
      const card = seedCardRect(seedIndex);
      // The card's bottom line is the shop: clicking it buys one seed.
      if (p.y > card.y + card.h - 22) game.buySeed(seedIndex);
      else game.selectSeed(seedIndex);
      return;
    }

    const plot = plotAtPoint(p.x, p.y);
    if (plot >= 0) {
      if (game.state.tool === 'can') game.waterAt(plot);
      else if (game.state.tool === 'harvest') game.harvestAt(plot);
      else game.plantAt(plot);
      return;
    }
  });

  window.addEventListener('keydown', (ev) => {
    if (ev.repeat) return;
    const k = ev.key.toLowerCase();
    if (k >= '1' && k <= '5') game.selectSeed(Number(k) - 1);
    else if (k === 'c') game.setTool('can');
    else if (k === 'x') game.setTool('harvest');
    else if (k === 'b') game.buySeed(game.state.selectedSeedIndex);
    else if (k === ' ') { ev.preventDefault(); game.endDay(); }
    else if (k === 'i') game.togglePanel('inventory');
    else if (k === 'k') game.togglePanel('calendar');
    else if (k === 'escape') game.state.panel = null;
  });
}

// Where the seed bar sits, for the hint line under the canvas.
export { SEED_BAR_Y };

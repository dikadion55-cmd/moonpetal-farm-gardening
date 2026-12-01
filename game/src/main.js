// Moonpetal Farm — bootstrap and game state.
// Owns the coins, the day, the seed and harvest stores, the tool in hand,
// and the actions the input layer calls: plant, water, harvest, buy, sell,
// end the day. The render layer draws this state; nothing else mutates it.

import { CROP_DEFS, cropById } from './crops.js';
import { Garden } from './garden.js';
import { seasonOfDay } from './seasons.js';
import { drawGame, VIEW_W, VIEW_H } from './render.js';
import { attachInput } from './input.js';
import { Chimes } from './audio.js';
import { applyShot } from './shots.js';

const STARTING_COINS = 40;

function freshState() {
  const seeds = {};
  const harvest = {};
  for (const def of CROP_DEFS) {
    seeds[def.id] = 0;
    harvest[def.id] = 0;
  }
  seeds.moonpetal = 3;
  seeds.nightmint = 2;
  return {
    day: 1,
    coins: STARTING_COINS,
    seeds,
    harvest,
    garden: new Garden(),
    tool: 'seed',
    selectedSeedIndex: 0,
    panel: null,
    hoverPlot: -1,
    mouse: null,
    toast: '',
    toastUntil: 0,
    seedDefs: CROP_DEFS,
  };
}

class MoonpetalFarm {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.state = freshState();
    this.chimes = new Chimes();
    attachInput(canvas, this);
  }

  get seasonId() {
    return seasonOfDay(this.state.day).id;
  }

  say(text, ms = 2600) {
    this.state.toast = text;
    this.state.toastUntil = performance.now() + ms;
  }

  selectSeed(index) {
    this.state.selectedSeedIndex = index;
    this.state.tool = 'seed';
    this.state.panel = null;
  }

  setTool(tool) {
    this.state.tool = tool;
    this.state.panel = null;
  }

  togglePanel(name) {
    this.state.panel = this.state.panel === name ? null : name;
  }

  buySeed(index) {
    const def = CROP_DEFS[index];
    if (!def) return;
    if (this.state.coins < def.seedPrice) {
      this.chimes.denied();
      this.say(`Not enough coins for a ${def.name} seed — it costs ${def.seedPrice}.`);
      return;
    }
    this.state.coins -= def.seedPrice;
    this.state.seeds[def.id] += 1;
    this.chimes.buy();
    this.say(`Bought 1 ${def.name} seed for ${def.seedPrice} coins.`);
  }

  plantAt(index) {
    const plot = this.state.garden.plotAt(index);
    if (!plot) return;
    if (plot.cropId) {
      this.say('That bed is already planted — water it or wait for harvest.');
      return;
    }
    const def = CROP_DEFS[this.state.selectedSeedIndex];
    if ((this.state.seeds[def.id] ?? 0) <= 0) {
      this.chimes.denied();
      this.say(`No ${def.name} seeds left — click its price line to buy one.`);
      return;
    }
    this.state.seeds[def.id] -= 1;
    this.state.garden.plant(index, def.id);
    this.chimes.plant();
  }

  waterAt(index) {
    const plot = this.state.garden.plotAt(index);
    if (!plot || !plot.cropId) {
      this.say('Nothing planted here yet — plant a seed first.');
      return;
    }
    if (!this.state.garden.water(index)) {
      this.say('This bed is already wet — it will grow tonight.');
      return;
    }
    this.chimes.water();
  }

  harvestAt(index) {
    const plot = this.state.garden.plotAt(index);
    if (!plot || !plot.cropId) {
      this.say('Nothing to pick here.');
      return;
    }
    if (plot.growth < 1) {
      const pct = Math.round(plot.growth * 100);
      this.say(`${cropById(plot.cropId).name} is only ${pct}% grown — water it and wait.`);
      return;
    }
    const cropId = this.state.garden.harvest(index);
    this.state.harvest[cropId] += 1;
    const def = cropById(cropId);
    this.chimes.harvest();
    this.say(`Picked a ${def.name}! Worth ${def.sellPrice} coins — sell it from the top bar.`);
  }

  sellHarvest() {
    let total = 0;
    let count = 0;
    for (const def of CROP_DEFS) {
      const n = this.state.harvest[def.id] ?? 0;
      total += n * def.sellPrice;
      count += n;
      this.state.harvest[def.id] = 0;
    }
    if (count === 0) {
      this.say('Your harvest basket is empty — pick a READY crop first.');
      return;
    }
    this.state.coins += total;
    this.chimes.harvest();
    this.say(`Sold ${count} crops for ${total} coins. Time to buy more seeds!`);
  }

  endDay() {
    const before = seasonOfDay(this.state.day);
    const grew = this.state.garden.advanceDay(this.state.day);
    this.state.day += 1;
    const after = seasonOfDay(this.state.day);
    const ready = this.state.garden.readyCount();
    this.chimes.dayEnd();
    let msg = `Night ${this.state.day - 1} ends — ${grew} crop${grew === 1 ? '' : 's'} grew.`;
    if (ready > 0) msg += ` ${ready} ready to pick!`;
    if (after.id !== before.id) msg += ` A new season begins: ${after.name}!`;
    this.say(msg, 3600);
  }

  frame(t) {
    const s = this.state;
    if (s.toast && t > s.toastUntil) s.toast = '';
    const view = {
      ...s,
      seasonId: this.seasonId,
      selectedCropName: CROP_DEFS[s.selectedSeedIndex].name,
    };
    drawGame(this.ctx, view, t);
  }
}

const canvas = document.getElementById('stage');
canvas.width = VIEW_W;
canvas.height = VIEW_H;

const game = new MoonpetalFarm(canvas);

// ?shot=cover|inventory|calendar|harvest stages one readable moment for
// the entry's screenshots; without it the game starts fresh on Day 1.
const shot = new URLSearchParams(window.location.search).get('shot');
if (shot) applyShot(game, shot);

function loop(t) {
  game.frame(t);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

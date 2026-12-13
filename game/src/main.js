// Lantern Tide — one day of fishing on a lantern-lit lagoon.
// Charge a cast, read the water, strike on the splash, then play the fish:
// hold to reel and watch the tension, ease off when it surges, and bring
// home a ledger worth reading at dusk.

import { PHASES, SPOTS, SPECIES, GEAR, CASTS_PER_DAY, CASTS_PER_PHASE, speciesFor } from './data.js';
import { W, H, HORIZON, drawSky, drawWater, drawSpotDressing, drawAngler, ripples, splash } from './scene.js';
import { drawFish, drawShadowFish } from './fish.js';
import { wakeAudio, toggleMute, sfx } from './audio.js';

const cv = document.getElementById('cv');
const ctx = cv.getContext('2d');
const $ = id => document.getElementById(id);

// seeded randomness so screenshots and replays are honest
let seed = Number(new URLSearchParams(location.search).get('seed') || 7);
function rand() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }

const S = {
  mode: 'idle',            // idle | charging | flying | waiting | bite | reeling | caught | dayover
  t: 0, spot: 0, castsUsed: 0,
  coins: 0, caught: 0, dayWorth: 0, log: [],
  owned: new Set(['rod1', 'bait1']), rod: GEAR[0], bait: GEAR[3],
  charge: 0, chargeDir: 1,
  bobber: null, fish: null, fishSize: 0, fishValue: 0,
  waitT: 0, biteAt: 0, biteWindow: 0, nibbles: 0,
  distance: 0, tension: 0, stamina: 1, surge: 0, surgeT: 0,
  holding: false, shopOpen: false, shopSel: 0,
  msg: '', msgSub: '', msgT: 0, cardT: 0,
  shadows: [], particles: [],
};

const phaseIdx = () => Math.min(PHASES.length - 1, Math.floor(S.castsUsed / CASTS_PER_PHASE));
const phase = () => PHASES[phaseIdx()];
const spot = () => SPOTS[S.spot];

for (let i = 0; i < 5; i++)
  S.shadows.push({ x: 520 + rand() * 680, y: HORIZON + 60 + rand() * 190, len: 60 + rand() * 90, dir: rand() > 0.5 ? 1 : -1, sp: 6 + rand() * 14 });

function say(main, sub = '', hold = 2.6) { S.msg = main; S.msgSub = sub; S.msgT = hold; }

function refreshHud() {
  $('spotName').textContent = spot().name;
  $('caught').textContent = S.caught;
  $('coins').textContent = S.coins;
  $('gear').textContent = S.rod.name.replace(' Rod', '') + ' · ' + S.bait.name;
  $('phaseName').textContent = phase().name;
  $('castsLeft').textContent = 'CASTS LEFT ' + Math.max(0, CASTS_PER_DAY - S.castsUsed);
  const list = $('logList');
  if (!S.log.length) list.innerHTML = '<li><span>No catch yet — the lanterns are lit.</span></li>';
  else list.innerHTML = S.log.slice(-5).map(e =>
    `<li><span>${e.name} · ${e.size} cm</span><span class="v">+${e.value}</span></li>`).join('');
  $('dayWorth').textContent = S.dayWorth + ' coins';
}

// ---------- casting ----------
function startCharge() {
  if (S.mode !== 'idle' || S.shopOpen) return;
  if (S.castsUsed >= CASTS_PER_DAY) return dayOver();
  S.mode = 'charging'; S.charge = 0; S.chargeDir = 1;
}
function releaseCast() {
  if (S.mode !== 'charging') return;
  const power = 0.25 + S.charge * 0.75;
  const tx = 560 + power * 600;
  const ty = HORIZON + 46 + power * 150;
  S.bobber = { x: 470, y: 300, tx, ty, u: 0, sx: 470, sy: 300 };
  S.mode = 'flying';
  sfx.cast();
}
function landBobber() {
  S.mode = 'waiting';
  S.castsUsed++;
  S.waitT = 0; S.nibbles = 0;
  S.biteAt = (2.2 + rand() * 4.5) / S.bait.bite;
  refreshHud();
  sfx.plop();
  say('', '');
}

function hookFish() {
  S.fish = speciesFor(spot().id, phaseIdx(), S.bait.luck, rand);
  const [lo, hi] = S.fish.size;
  S.fishSize = Math.round(lo + Math.pow(rand(), 1.4) * (hi - lo));
  const sizeFrac = (S.fishSize - lo) / (hi - lo);
  S.fishValue = Math.round(S.fish.base * (0.6 + sizeFrac * 1.1));
  S.distance = 0.55 + rand() * 0.4;
  S.tension = 0.25; S.stamina = 1;
  S.surge = 0; S.surgeT = 1 + rand() * 1.6;
  S.mode = 'reeling';
  sfx.strike();
  say('Hooked!', 'Hold SPACE to reel — ease off when the line sings red', 2.2);
}

function landFish() {
  S.caught++;
  S.coins += S.fishValue;
  S.dayWorth += S.fishValue;
  S.log.push({ name: S.fish.name, size: S.fishSize, value: S.fishValue });
  S.mode = 'caught'; S.cardT = 3.4;
  sfx.caught(S.fish.rare);
  setTimeout(() => sfx.coin(), 420);
  $('cardRare').textContent = S.fish.rare === 'COMMON' ? 'CAUGHT!' : S.fish.rare + ' CATCH!';
  $('cardName').textContent = S.fish.name;
  $('cardMeta').textContent = `${S.fishSize} cm · ${spot().name} · ${phase().name}`;
  $('cardWorth').textContent = `+${S.fishValue} coins`;
  $('cardCount').textContent = `CATCH #${S.caught} OF THE DAY · DAY'S WORTH ${S.dayWorth}`;
  const fc = $('cardFish').getContext('2d');
  fc.clearRect(0, 0, 300, 130);
  drawFish(fc, S.fish, 150, 65, 240, 1, 1.2);
  $('card').style.display = 'block';
  refreshHud();
}

function loseFish(why) {
  S.mode = 'idle'; S.bobber = null; S.fish = null;
  if (why === 'snap') { sfx.snap(); say('The line snapped!', 'That one was too strong — ease off in the red', 2.8); }
  else { sfx.escape(); say('It slipped away…', 'Reel when it rests, give line when it surges', 2.8); }
  refreshHud();
}

function dayOver() {
  S.mode = 'dayover';
  say('The lanterns dim.', `Day's worth: ${S.dayWorth} coins · ${S.caught} fish caught · press R for a new day`, 999);
}

// ---------- shop ----------
function renderShop() {
  $('shopCoins').textContent = S.coins + ' coins in your purse';
  $('shopRows').innerHTML = GEAR.map((g, i) => {
    const owned = S.owned.has(g.id);
    const equipped = S.rod.id === g.id || S.bait.id === g.id;
    const right = equipped ? '<span class="own">EQUIPPED</span>'
      : owned ? '<span class="own">OWNED — ENTER to equip</span>'
      : `<span class="pr">${g.price} coins</span>`;
    return `<div class="row ${i === S.shopSel ? 'sel' : ''}"><div class="nm">${g.name}` +
      `<span class="ds">${g.desc}</span></div>${right}</div>`;
  }).join('');
}
function toggleShop(open) {
  S.shopOpen = open ?? !S.shopOpen;
  $('shop').style.display = S.shopOpen ? 'block' : 'none';
  if (S.shopOpen) renderShop();
}
function shopBuy() {
  const g = GEAR[S.shopSel];
  if (!S.owned.has(g.id)) {
    if (S.coins < g.price) { sfx.denied(); return; }
    S.coins -= g.price;
    S.owned.add(g.id);
    sfx.buy();
  }
  if (g.kind === 'rod') S.rod = g; else S.bait = g;
  renderShop(); refreshHud();
}

// ---------- update ----------
function update(dt) {
  S.t += dt;
  if (S.msgT > 0 && S.msgT < 900) { S.msgT -= dt; if (S.msgT <= 0) { S.msg = ''; S.msgSub = ''; } }
  for (const sh of S.shadows) {
    sh.x += sh.dir * sh.sp * dt;
    if (sh.x > 1240) sh.dir = -1;
    if (sh.x < 470) sh.dir = 1;
  }
  if (S.mode === 'charging') {
    S.charge += S.chargeDir * dt * 0.85;
    if (S.charge >= 1) { S.charge = 1; S.chargeDir = -1; }
    if (S.charge <= 0) { S.charge = 0; S.chargeDir = 1; }
  } else if (S.mode === 'flying' && S.bobber) {
    S.bobber.u += dt * 1.15;
    const u = Math.min(1, S.bobber.u);
    S.bobber.x = S.bobber.sx + (S.bobber.tx - S.bobber.sx) * u;
    S.bobber.y = S.bobber.sy + (S.bobber.ty - S.bobber.sy) * u - Math.sin(u * Math.PI) * 190;
    if (u >= 1) { S.bobber.x = S.bobber.tx; S.bobber.y = S.bobber.ty; landBobber(); }
  } else if (S.mode === 'waiting') {
    S.waitT += dt;
    // teasing nibbles before the real bite — striking early scares it off
    if (S.waitT > S.biteAt * 0.55 && S.nibbles === 0) { S.nibbles = 1; sfx.nibble(); }
    if (S.waitT >= S.biteAt) {
      S.mode = 'bite'; S.biteWindow = 0.85;
      sfx.plop();
    }
  } else if (S.mode === 'bite') {
    S.biteWindow -= dt;
    if (S.biteWindow <= 0) {
      S.mode = 'idle'; S.bobber = null;
      say('Too slow — it took the bait.', 'Strike the moment the water bursts', 2.6);
      refreshHud();
    }
  } else if (S.mode === 'reeling') {
    const temper = S.fish.temper;
    S.surgeT -= dt;
    if (S.surgeT <= 0) {
      S.surge = S.surge > 0 ? 0 : (0.5 + rand() * 0.7) * temper * S.stamina;
      S.surgeT = S.surge > 0 ? 0.7 + rand() * 0.9 : 1.1 + rand() * 1.5;
      if (S.surge > 0.55) sfx.strain();
    }
    if (S.holding) {
      S.tension += dt * (0.55 + S.surge * 1.15) / S.rod.tension;
      S.distance -= dt * 0.16 * S.rod.reel * (1.15 - temper * 0.5) * (S.surge > 0 ? 0.35 : 1);
      S.stamina = Math.max(0.25, S.stamina - dt * 0.07);
      if (Math.random() < 0.35) sfx.reelTick();
    } else {
      S.tension -= dt * 0.85;
      S.distance += dt * 0.045 * temper * (S.surge > 0 ? 1.6 : 0.4);
    }
    S.tension = Math.max(0, S.tension);
    if (S.tension >= 1) return loseFish('snap');
    if (S.distance >= 1.02) return loseFish('escape');
    if (S.distance <= 0.04) return landFish();
  } else if (S.mode === 'caught') {
    S.cardT -= dt;
    if (S.cardT <= 0) {
      $('card').style.display = 'none';
      S.mode = 'idle'; S.bobber = null; S.fish = null;
      if (S.castsUsed >= CASTS_PER_DAY) dayOver();
      refreshHud();
    }
  }
}

// ---------- draw ----------
function drawLine(tip, bx, by, taut) {
  ctx.strokeStyle = 'rgba(255,250,238,0.9)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(tip.tipX, tip.tipY);
  const sag = taut ? 6 : 60;
  ctx.quadraticCurveTo((tip.tipX + bx) / 2, Math.max(tip.tipY, by) + sag, bx, by);
  ctx.stroke();
}

function drawBobber(x, y, dip) {
  ctx.fillStyle = '#c93a3a';
  ctx.beginPath(); ctx.arc(x, y - dip, 9, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#fff7e6';
  ctx.beginPath(); ctx.arc(x, y - dip, 9, 0, Math.PI); ctx.fill();
  ctx.strokeStyle = '#3a2a1c'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(x, y - dip - 8); ctx.lineTo(x, y - dip - 24); ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath(); ctx.arc(x, y - dip - 27, 4.5, 0, 7); ctx.fill();
}

function drawMeters() {
  // tension + distance, centre-bottom, readable at a glance
  const x = 440, y = 640, w = 400;
  ctx.fillStyle = 'rgba(20,17,40,0.78)';
  ctx.beginPath(); ctx.roundRect(x - 18, y - 44, w + 36, 74, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,138,0.5)'; ctx.stroke();
  ctx.fillStyle = '#fff7e6';
  ctx.font = '13px Georgia'; ctx.textAlign = 'left';
  ctx.fillText('LINE TENSION', x, y - 26);
  ctx.textAlign = 'right';
  ctx.fillText(S.fish ? S.fish.name.toUpperCase() : '', x + w, y - 26);
  ctx.textAlign = 'left';
  // tension bar with green / amber / red zones
  const zones = [[0, 0.55, '#57c96e'], [0.55, 0.82, '#f2b04a'], [0.82, 1, '#e04a3a']];
  for (const [a, b, c] of zones) { ctx.fillStyle = c; ctx.globalAlpha = 0.35; ctx.fillRect(x + a * w, y - 14, (b - a) * w, 13); }
  ctx.globalAlpha = 1;
  ctx.fillStyle = S.tension > 0.82 ? '#ff5a44' : '#ffd98a';
  ctx.fillRect(x, y - 14, Math.min(1, S.tension) * w, 13);
  // distance bar
  ctx.fillStyle = 'rgba(255,247,230,0.25)';
  ctx.fillRect(x, y + 6, w, 9);
  ctx.fillStyle = '#7ad8e8';
  ctx.fillRect(x, y + 6, (1 - Math.min(1, S.distance)) * w, 9);
  ctx.fillStyle = '#fff7e6'; ctx.font = '12px Georgia';
  ctx.fillText('REELING IN', x, y + 26);
  if (S.surge > 0) {
    ctx.fillStyle = '#ff8a6a'; ctx.font = 'bold 15px Georgia'; ctx.textAlign = 'right';
    ctx.fillText('IT SURGES — EASE OFF!', x + w, y + 26);
    ctx.textAlign = 'left';
  }
}

function draw() {
  const ph = phase(), sp = spot();
  drawSky(ctx, ph, S.t);
  drawWater(ctx, ph, sp, S.t);
  // fish shadows cruising under the surface
  for (const sh of S.shadows)
    drawShadowFish(ctx, sh.x, sh.y + Math.sin(S.t * 0.8 + sh.len) * 4, sh.len, sh.dir, S.t * 3 + sh.len, 0.32);
  drawSpotDressing(ctx, sp, ph, S.t);

  const bend = S.mode === 'reeling' ? 0.25 + S.tension * 0.75
    : S.mode === 'charging' ? S.charge * 0.35 : 0.06;
  const arm = S.mode === 'charging' ? -S.charge * 0.7 : S.mode === 'flying' ? 0.8 : 0;
  const tip = drawAngler(ctx, S.t, bend, arm);

  if (S.mode === 'charging') {
    // power arc + predicted landing ring
    const power = 0.25 + S.charge * 0.75;
    const tx = 560 + power * 600, ty = HORIZON + 46 + power * 150;
    ctx.strokeStyle = 'rgba(255,217,138,0.85)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(tx, ty, 34, 10, 0, 0, 7); ctx.stroke();
    ctx.fillStyle = 'rgba(20,17,40,0.75)';
    ctx.beginPath(); ctx.roundRect(470, 560, 300, 30, 9); ctx.fill();
    const g = ctx.createLinearGradient(478, 0, 762, 0);
    g.addColorStop(0, '#57c96e'); g.addColorStop(0.7, '#f2b04a'); g.addColorStop(1, '#e04a3a');
    ctx.fillStyle = g;
    ctx.fillRect(478, 568, S.charge * 284, 14);
    ctx.fillStyle = '#fff7e6'; ctx.font = '14px Georgia'; ctx.textAlign = 'center';
    ctx.fillText('CAST POWER — release to throw', 620, 552);
    ctx.textAlign = 'left';
  }

  if (S.bobber && ['flying', 'waiting', 'bite'].includes(S.mode)) {
    const b = S.bobber;
    drawLine(tip, b.x, b.y - 24, S.mode !== 'waiting');
    if (S.mode === 'waiting') {
      const dip = S.nibbles ? Math.max(0, Math.sin(S.t * 6)) * 5 : Math.sin(S.t * 2.2) * 2;
      ripples(ctx, b.x, b.y + 4, S.t, 0.8);
      drawBobber(b.x, b.y, dip);
      // a shadow glides in under the bobber as the bite nears
      const near = Math.min(1, S.waitT / S.biteAt);
      drawShadowFish(ctx, b.x + (1 - near) * 190, b.y + 34, 120, -1, S.t * 4, 0.25 + near * 0.3);
    } else if (S.mode === 'bite') {
      splash(ctx, b.x, b.y, S.t, 1.5);
      drawBobber(b.x, b.y + 10, 12);
      ctx.fillStyle = '#ffd98a';
      ctx.font = 'bold 54px Georgia'; ctx.textAlign = 'center';
      ctx.fillText('!', b.x, b.y - 58 + Math.sin(S.t * 14) * 4);
      ctx.font = '20px Georgia'; ctx.fillStyle = '#fff7e6';
      ctx.fillText('STRIKE!  SPACE', b.x, b.y - 96);
      ctx.textAlign = 'left';
    } else {
      drawBobber(b.x, b.y, 0);
    }
  }

  if (S.mode === 'reeling' && S.fish) {
    const fx = 470 + S.distance * 620;
    const fy = HORIZON + 66 + S.distance * 130 + Math.sin(S.t * 5) * 7;
    const leaping = S.surge > 0.45 && Math.sin(S.t * 3.2) > 0.55;
    drawLine(tip, fx + 40, leaping ? fy - 96 : fy - 8, true);
    if (leaping) {
      ctx.save();
      ctx.translate(fx, fy - 92);
      ctx.rotate(-0.5 + Math.sin(S.t * 3.2) * 0.35);
      drawFish(ctx, S.fish, 0, 0, 150 + S.fishSize * 0.7, -1, S.t * 16);
      ctx.restore();
      splash(ctx, fx, fy + 6, S.t, 1.7);
    } else {
      drawShadowFish(ctx, fx, fy + 16, 130 + S.fishSize * 0.8, -1, S.t * 7, 0.55);
      splash(ctx, fx + 44, fy - 4, S.t, 0.9 + S.surge);
      ripples(ctx, fx, fy + 8, S.t, 1.2);
    }
    drawMeters();
  }

  if (S.mode === 'caught' && S.fish) {
    // the fish held up at the pier, dripping lantern light
    splash(ctx, 430, 520, S.t, 1.1);
    ctx.save();
    ctx.translate(452, 408);
    ctx.rotate(-0.32 + Math.sin(S.t * 9) * 0.07);
    drawFish(ctx, S.fish, 0, 0, 190 + S.fishSize * 0.6, 1, S.t * 13);
    ctx.restore();
    drawLine(tip, 452, 372, true);
  }

  const prompt = $('prompt');
  if (S.msg) prompt.innerHTML = S.msg + (S.msgSub ? `<small>${S.msgSub}</small>` : '');
  else if (S.mode === 'idle' && !S.shopOpen)
    prompt.innerHTML = 'Hold SPACE to cast<small>' + sp.note + '</small>';
  else if (S.mode === 'waiting')
    prompt.innerHTML = '<small>Watch the bobber… a nibble is not a bite</small>';
  else prompt.innerHTML = '';
}

// ---------- input ----------
function press() {
  wakeAudio();
  if (S.shopOpen) return;
  if (S.mode === 'idle') startCharge();
  else if (S.mode === 'bite') hookFish();
  else if (S.mode === 'waiting') {
    // striking at a nibble scares the fish and wastes the cast
    S.mode = 'idle'; S.bobber = null;
    sfx.escape();
    say('You struck at a nibble!', 'Wait for the splash and the !', 2.6);
    refreshHud();
  }
  S.holding = true;
}
function release() {
  S.holding = false;
  if (S.mode === 'charging') releaseCast();
}

addEventListener('keydown', e => {
  if (e.repeat) return;
  wakeAudio();
  const k = e.key.toLowerCase();
  if (k === ' ') { e.preventDefault(); press(); }
  else if (k === '1' || k === '2' || k === '3') {
    if (['idle', 'dayover'].includes(S.mode)) {
      S.spot = Number(k) - 1;
      say(spot().name, spot().note, 2.4);
      refreshHud();
    }
  }
  else if (k === 'b' || k === 'escape') { if (S.mode === 'idle' || S.shopOpen) toggleShop(); }
  else if (k === 'm') say(toggleMute() ? 'Sound off' : 'Sound on', '', 1.2);
  else if (k === 'r' && S.mode === 'dayover') location.reload();
  else if (S.shopOpen && k === 'arrowdown') { S.shopSel = (S.shopSel + 1) % GEAR.length; renderShop(); }
  else if (S.shopOpen && k === 'arrowup') { S.shopSel = (S.shopSel + GEAR.length - 1) % GEAR.length; renderShop(); }
  else if (S.shopOpen && k === 'enter') shopBuy();
});
addEventListener('keyup', e => { if (e.key === ' ') release(); });
cv.addEventListener('mousedown', press);
addEventListener('mouseup', release);

// ---------- screenshot staging: real states of the real game ----------
const shot = new URLSearchParams(location.search).get('shot');
function stage(name) {
  S.log = [
    { name: 'Ember Koi', size: 47, value: 52 },
    { name: 'Moonscale Perch', size: 38, value: 61 },
    { name: 'Reed Whisker Catfish', size: 64, value: 84 },
    { name: 'Paper Lantern Tetra', size: 14, value: 15 },
  ];
  S.caught = 4; S.dayWorth = 212; S.coins = 212; S.castsUsed = 9; // Golden Hour
  if (name === 'cover') {
    S.mode = 'reeling';
    S.fish = SPECIES.find(s => s.name === 'Crimson Sailfin');
    S.fishSize = 72; S.fishValue = 148;
    S.distance = 0.42; S.tension = 0.66; S.surge = 0.7; S.stamina = 0.7;
    S.t = 2.62; // mid-leap
    say('Hooked!', 'Hold SPACE to reel — ease off when the line sings red', 99);
  } else if (name === 'bite') {
    S.castsUsed = 1; // Dawn at the pier
    S.mode = 'bite';
    S.bobber = { x: 905, y: HORIZON + 118, tx: 905, ty: HORIZON + 118, u: 1 };
    S.t = 1.4;
  } else if (name === 'catch') {
    S.castsUsed = 13; // Dusk
    S.spot = 1;
    S.fish = SPECIES.find(s => s.name === 'Jade Ribbon Eel');
    S.fishSize = 96; S.fishValue = 132;
    landFish(); S.cardT = 999; S.t = 0.8;
  } else if (name === 'shop') {
    S.castsUsed = 15; // Lantern Night
    S.spot = 2; S.coins = 344;
    S.owned.add('rod2'); S.rod = GEAR[1];
    S.shopSel = 4;
    toggleShop(true);
    S.t = 3.1;
  }
  refreshHud();
}
if (shot) stage(shot);
refreshHud();

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) update(dt);
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

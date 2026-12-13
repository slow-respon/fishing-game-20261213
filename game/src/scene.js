// The lagoon itself: sky by the hour, layered hills, lanterns on the water,
// the pier and the angler. Everything is drawn, nothing is loaded.

export const W = 1280, H = 720, HORIZON = 430;

function hill(ctx, base, amp, seed, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(0, HORIZON);
  for (let x = 0; x <= W; x += 32) {
    const y = base - Math.abs(Math.sin(x * 0.004 + seed)) * amp - Math.sin(x * 0.011 + seed * 2) * amp * 0.3;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(W, HORIZON);
  ctx.closePath(); ctx.fill();
}

export function drawSky(ctx, phase, t) {
  const g = ctx.createLinearGradient(0, 0, 0, HORIZON);
  g.addColorStop(0, phase.sky[0]);
  g.addColorStop(0.62, phase.sky[1]);
  g.addColorStop(1, phase.sky[2]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, HORIZON);

  // stars fade in as the day dies
  const starA = Math.max(0, (0.35 - phase.sun)) * 2.2;
  if (starA > 0.02) {
    ctx.fillStyle = '#fff7e6';
    for (let i = 0; i < 90; i++) {
      const x = (i * 173) % W, y = (i * 97) % 300;
      ctx.globalAlpha = starA * (0.4 + 0.6 * Math.abs(Math.sin(t * 0.7 + i)));
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.globalAlpha = 1;
  }

  // sun (or moon) low over the water
  const sunX = 880, sunY = HORIZON - 40 - phase.sun * 300;
  const halo = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, 260);
  halo.addColorStop(0, phase.glow + 'cc');
  halo.addColorStop(1, phase.glow + '00');
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 260, sunY - 260, 520, 520);
  ctx.fillStyle = phase.sun < 0 ? '#f4f0ff' : '#fff3d6';
  ctx.beginPath(); ctx.arc(sunX, Math.max(sunY, 90), phase.sun < 0 ? 30 : 44, 0, 7); ctx.fill();
  if (phase.sun < 0) { // crescent shadow
    ctx.fillStyle = phase.sky[0];
    ctx.beginPath(); ctx.arc(sunX + 16, 82, 26, 0, 7); ctx.fill();
  }

  hill(ctx, HORIZON - 60, 150, 1.7, 'rgba(38,32,74,0.55)');
  hill(ctx, HORIZON - 18, 96, 4.2, 'rgba(30,26,62,0.8)');
  hill(ctx, HORIZON + 2, 52, 8.9, '#221d47');

  // a far pagoda silhouette on the right hill
  ctx.fillStyle = '#1a1638';
  const px = 1130, py = HORIZON - 118;
  ctx.fillRect(px, py, 34, 92);
  for (let i = 0; i < 3; i++) {
    const wdt = 66 - i * 14, yy = py + i * 30;
    ctx.beginPath();
    ctx.moveTo(px + 17 - wdt / 2, yy + 12);
    ctx.quadraticCurveTo(px + 17, yy - 14, px + 17 + wdt / 2, yy + 12);
    ctx.lineTo(px + 17 + wdt / 2 - 8, yy + 16);
    ctx.lineTo(px + 17 - wdt / 2 + 8, yy + 16);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(px + 12, py + 34, 9, 12);
  ctx.fillRect(px + 12, py + 64, 9, 12);
}

export function drawWater(ctx, phase, spot, t) {
  const g = ctx.createLinearGradient(0, HORIZON, 0, H);
  g.addColorStop(0, phase.sky[2]);
  g.addColorStop(0.18, spot.tint);
  g.addColorStop(1, '#12283e');
  ctx.fillStyle = g;
  ctx.fillRect(0, HORIZON, W, H - HORIZON);

  // sun glitter path
  ctx.fillStyle = phase.glow;
  for (let i = 0; i < 46; i++) {
    const y = HORIZON + 8 + i * 6.2;
    const spread = 26 + i * 3.4;
    const x = 880 + Math.sin(t * 1.6 + i * 2.3) * spread * 0.5 + ((i * 61) % 40 - 20);
    ctx.globalAlpha = 0.34 - i * 0.005;
    ctx.fillRect(x - spread / 2, y, spread, 2.4);
  }
  ctx.globalAlpha = 1;

  // drifting wave lines
  ctx.strokeStyle = 'rgba(255,247,230,0.16)';
  ctx.lineWidth = 1.6;
  for (let r = 0; r < 9; r++) {
    const y = HORIZON + 26 + r * 30;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 26) {
      const yy = y + Math.sin(x * 0.02 + t * (0.8 + r * 0.12) + r * 2) * 2.4;
      x === 0 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
}

export function lantern(ctx, x, y, r, t, phase) {
  const flick = 0.9 + Math.sin(t * 7 + x) * 0.1;
  const glow = ctx.createRadialGradient(x, y, 0, x, y, r * 4.2);
  glow.addColorStop(0, `rgba(255,196,96,${0.5 * flick})`);
  glow.addColorStop(1, 'rgba(255,196,96,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(x, y, r * 4.2, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffdf9e';
  ctx.beginPath(); ctx.ellipse(x, y, r * 0.82, r, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#e88a3a';
  ctx.beginPath(); ctx.ellipse(x, y, r * 0.5, r * 0.96, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#7a3a1e';
  ctx.fillRect(x - r * 0.34, y - r - 3, r * 0.68, 5);
  ctx.fillRect(x - r * 0.34, y + r - 2, r * 0.68, 5);
  // reflection
  ctx.fillStyle = 'rgba(255,196,96,0.30)';
  for (let i = 0; i < 5; i++) {
    const yy = HORIZON + 14 + i * 13 + (y % 7);
    const wdt = r * (1.6 - i * 0.22) * (0.8 + Math.sin(t * 2.4 + i + x) * 0.25);
    ctx.fillRect(x - wdt / 2, yy, wdt, 3);
  }
}

export function drawSpotDressing(ctx, spot, phase, t) {
  if (spot.id === 'pier') {
    // string of lanterns over the pier
    ctx.strokeStyle = 'rgba(20,16,40,0.85)'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(60, 150); ctx.quadraticCurveTo(360, 226, 660, 158); ctx.stroke();
    for (let i = 0; i < 7; i++) {
      const u = i / 6;
      const x = 60 + u * 600;
      const y = 150 + Math.sin(u * Math.PI) * 52 + u * 8;
      ctx.strokeStyle = 'rgba(20,16,40,0.8)';
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 12); ctx.stroke();
      lantern(ctx, x, y + 28, 15, t, phase);
    }
    lantern(ctx, 1050, 372, 13, t, phase);
    lantern(ctx, 1180, 396, 11, t, phase);
  } else if (spot.id === 'reeds') {
    // reed beds left and right, fireflies when dark
    for (const side of [0, 1]) {
      for (let i = 0; i < 26; i++) {
        const x = side ? W - 30 - (i * 37) % 230 : 26 + (i * 41) % 240;
        const hgt = 120 + (i * 53) % 130;
        const sway = Math.sin(t * 0.9 + i) * 7;
        ctx.strokeStyle = i % 3 ? '#1d4a3a' : '#2a6a4a';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(x, HORIZON + 66);
        ctx.quadraticCurveTo(x + sway * 0.4, HORIZON + 66 - hgt * 0.6, x + sway, HORIZON + 66 - hgt);
        ctx.stroke();
        ctx.fillStyle = '#5a4632';
        ctx.beginPath(); ctx.ellipse(x + sway, HORIZON + 58 - hgt, 5, 17, sway * 0.02, 0, 7); ctx.fill();
      }
    }
    lantern(ctx, 640, 356, 12, t, phase);
    if (phase.sun < 0.25) {
      ctx.fillStyle = '#ffe9a8';
      for (let i = 0; i < 22; i++) {
        const x = 120 + (i * 211 + Math.sin(t * 0.6 + i * 3) * 40) % 1040;
        const y = 300 + (i * 67) % 170 + Math.cos(t * 0.8 + i) * 12;
        ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.4 + i * 2));
        ctx.beginPath(); ctx.arc(x, y, 2.4, 0, 7); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  } else {
    // the deep buoy with its great lantern, and two far lanterns
    ctx.fillStyle = '#3a2a4a';
    ctx.beginPath();
    ctx.moveTo(950, HORIZON + 44); ctx.lineTo(1030, HORIZON + 44);
    ctx.lineTo(1012, HORIZON + 74); ctx.lineTo(968, HORIZON + 74);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#2a1f3a'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(990, HORIZON + 44); ctx.lineTo(990, HORIZON - 66); ctx.stroke();
    lantern(ctx, 990, HORIZON - 92, 24, t, phase);
    lantern(ctx, 720, 392, 11, t, phase);
    lantern(ctx, 1180, 378, 12, t, phase);
  }
}

// The pier, the angler, the rod. Returns the rod tip so the line can follow.
export function drawAngler(ctx, t, rodBend, castArm) {
  const deckY = 512;
  // pier planks and posts
  ctx.fillStyle = '#4a3428';
  ctx.fillRect(0, deckY, 430, 16);
  ctx.fillStyle = '#5c4232';
  for (let x = 6; x < 430; x += 34) ctx.fillRect(x, deckY + 2, 28, 5);
  ctx.fillStyle = '#38261c';
  for (const x of [40, 170, 300, 404]) ctx.fillRect(x, deckY + 14, 15, 120);
  // tackle crate + bucket of the day's catch
  ctx.fillStyle = '#6e4f33'; ctx.fillRect(96, deckY - 34, 52, 34);
  ctx.strokeStyle = '#4a3428'; ctx.lineWidth = 3; ctx.strokeRect(96, deckY - 34, 52, 34);
  ctx.fillStyle = '#7a8ca3';
  ctx.beginPath();
  ctx.moveTo(176, deckY - 36); ctx.lineTo(220, deckY - 36); ctx.lineTo(213, deckY); ctx.lineTo(183, deckY);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,247,230,0.75)';
  ctx.beginPath(); ctx.ellipse(198, deckY - 36, 22, 5, 0, 0, 7); ctx.fill();

  const ax = 330, ay = deckY; // feet
  const lean = castArm * 10 - rodBend * 7;
  // legs, coat, head, straw hat — a silhouette against the light
  ctx.fillStyle = '#241d3d';
  ctx.beginPath(); // coat
  ctx.moveTo(ax - 17, ay);
  ctx.quadraticCurveTo(ax - 21 + lean * 0.4, ay - 78, ax - 9 + lean, ay - 118);
  ctx.lineTo(ax + 15 + lean, ay - 118);
  ctx.quadraticCurveTo(ax + 23 + lean * 0.4, ay - 70, ax + 18, ay);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(ax - 15, ay - 4, 11, 6); ctx.fillRect(ax + 6, ay - 4, 13, 6); // boots
  ctx.fillStyle = '#e8b48a';
  ctx.beginPath(); ctx.arc(ax + 3 + lean, ay - 133, 14, 0, 7); ctx.fill();
  ctx.fillStyle = '#d8a85a'; // straw hat
  ctx.beginPath(); ctx.ellipse(ax + 3 + lean, ay - 142, 30, 7, -0.06, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(ax + 3 + lean, ay - 148, 16, 10, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#b03a3a'; ctx.fillRect(ax - 12 + lean, ay - 146, 31, 5);

  // arms to the rod grip
  const gripX = ax + 34 + lean, gripY = ay - 96;
  ctx.strokeStyle = '#241d3d'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(ax + 8 + lean, ay - 112); ctx.lineTo(gripX, gripY); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ax + 2 + lean, ay - 106); ctx.lineTo(gripX - 14, gripY + 12); ctx.stroke();
  ctx.fillStyle = '#e8b48a';
  ctx.beginPath(); ctx.arc(gripX, gripY, 6, 0, 7); ctx.fill();

  // rod: a bending curve, tip returned for the line
  const baseAngle = -0.72 + castArm * 0.85;
  const rodLen = 300;
  const tipX = gripX + Math.cos(baseAngle) * rodLen - rodBend * 66;
  const tipY = gripY + Math.sin(baseAngle) * rodLen + rodBend * 88;
  const midX = gripX + Math.cos(baseAngle) * rodLen * 0.55;
  const midY = gripY + Math.sin(baseAngle) * rodLen * 0.55 + rodBend * 26;
  ctx.strokeStyle = '#3a2a1c'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(gripX - 26, gripY + 20);
  ctx.quadraticCurveTo(midX, midY, tipX, tipY); ctx.stroke();
  ctx.strokeStyle = '#8c6a42'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(gripX, gripY);
  ctx.quadraticCurveTo(midX, midY, tipX, tipY); ctx.stroke();
  // reel
  ctx.fillStyle = '#c9a84a';
  ctx.beginPath(); ctx.arc(gripX - 8, gripY + 14, 10, 0, 7); ctx.fill();
  ctx.fillStyle = '#7a5c26';
  ctx.beginPath(); ctx.arc(gripX - 8, gripY + 14, 4.5, 0, 7); ctx.fill();
  return { tipX, tipY, gripX, gripY, deckY };
}

export function ripples(ctx, x, y, t, strength = 1) {
  ctx.strokeStyle = 'rgba(255,247,230,0.55)';
  for (let i = 0; i < 3; i++) {
    const u = ((t * 0.55 + i / 3) % 1);
    ctx.globalAlpha = (1 - u) * 0.55 * strength;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(x, y, 8 + u * 54, 2.5 + u * 13, 0, 0, 7);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

export function splash(ctx, x, y, t, big = 1) {
  ctx.fillStyle = 'rgba(240,250,255,0.9)';
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI - Math.PI;
    const d = (14 + (i * 37) % 30) * big * (0.7 + 0.3 * Math.sin(t * 9 + i));
    const px = x + Math.cos(a) * d;
    const py = y + Math.sin(a) * d * 0.75 - Math.abs(Math.sin(t * 7 + i * 2)) * 16 * big;
    ctx.beginPath(); ctx.arc(px, py, 2.6 * big, 0, 7); ctx.fill();
  }
  ripples(ctx, x, y + 3, t, 1.4 * big);
}

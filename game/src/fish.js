// Drawing a fish that looks like its species: body, pattern, fins, whiskers,
// a sail, a lantern lure — all from the species' own colours.

export function drawFish(ctx, sp, x, y, len, flip = 1, bend = 0, alpha = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip, 1);
  ctx.globalAlpha = alpha;
  const h = sp.eel ? len * 0.16 : len * 0.42;
  const wag = Math.sin(bend) * len * 0.08;

  // tail fin
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, 0);
  ctx.quadraticCurveTo(-len * 0.72, -h * 0.85 + wag, -len * 0.78, -h * 0.55 + wag);
  ctx.quadraticCurveTo(-len * 0.62, wag * 0.4, -len * 0.78, h * 0.55 + wag);
  ctx.quadraticCurveTo(-len * 0.72, h * 0.85 + wag, -len * 0.42, 0);
  ctx.fill();

  // sailfin crest
  if (sp.sail) {
    ctx.fillStyle = sp.fin;
    ctx.beginPath();
    ctx.moveTo(-len * 0.3, -h * 0.4);
    ctx.quadraticCurveTo(0, -h * 1.7, len * 0.28, -h * 0.42);
    ctx.quadraticCurveTo(0, -h * 0.85, -len * 0.3, -h * 0.4);
    ctx.fill();
  }

  // body
  const grad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  grad.addColorStop(0, sp.top);
  grad.addColorStop(0.45, sp.body);
  grad.addColorStop(1, sp.belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(len * 0.5, 0);
  ctx.quadraticCurveTo(len * 0.18, -h * 0.62, -len * 0.18, -h * 0.5);
  ctx.quadraticCurveTo(-len * 0.5, -h * 0.28, -len * 0.48, 0);
  ctx.quadraticCurveTo(-len * 0.5, h * 0.28, -len * 0.18, h * 0.5);
  ctx.quadraticCurveTo(len * 0.18, h * 0.62, len * 0.5, 0);
  ctx.fill();

  // pattern, clipped to the body
  ctx.save();
  ctx.clip();
  if (sp.pattern === 'spots') {
    ctx.fillStyle = sp.top;
    for (let i = 0; i < 7; i++) {
      const px = -len * 0.36 + (i % 4) * len * 0.2;
      const py = ((i * 37) % 5 - 2) * h * 0.16;
      ctx.beginPath(); ctx.ellipse(px, py, len * 0.07, h * 0.2, 0.4, 0, 7); ctx.fill();
    }
  } else if (sp.pattern === 'bands') {
    ctx.fillStyle = sp.top;
    for (let i = 0; i < 4; i++) ctx.fillRect(-len * 0.34 + i * len * 0.2, -h / 2, len * 0.09, h);
  } else if (sp.pattern === 'stripe') {
    ctx.fillStyle = sp.fin;
    ctx.fillRect(-len * 0.5, -h * 0.09, len, h * 0.18);
  } else if (sp.pattern === 'mottle') {
    ctx.fillStyle = sp.top;
    for (let i = 0; i < 10; i++) {
      ctx.beginPath();
      ctx.ellipse(-len * 0.4 + (i * 53 % 80) / 100 * len, ((i * 29) % 7 - 3) * h * 0.13, len * 0.06, h * 0.16, i, 0, 7);
      ctx.fill();
    }
  } else if (sp.pattern === 'scales') {
    ctx.strokeStyle = sp.top; ctx.lineWidth = Math.max(1, len * 0.012);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.arc(-len * 0.36 + i * len * 0.14 + (r % 2) * len * 0.07, -h * 0.28 + r * h * 0.28, len * 0.075, 0.2, 2.9);
      ctx.stroke();
    }
  } else if (sp.pattern === 'glow') {
    ctx.fillStyle = '#ffe9a8';
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.arc(-len * 0.34 + i * len * 0.15, h * 0.18, Math.max(2, len * 0.028), 0, 7);
      ctx.fill();
    }
  }
  ctx.restore();

  // pectoral fin
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(len * 0.12, h * 0.16);
  ctx.quadraticCurveTo(-len * 0.06, h * 0.62, -len * 0.16, h * 0.55);
  ctx.quadraticCurveTo(-len * 0.02, h * 0.2, len * 0.12, h * 0.16);
  ctx.fill();

  // gill + eye + mouth
  ctx.strokeStyle = sp.top; ctx.lineWidth = Math.max(1.5, len * 0.016);
  ctx.beginPath(); ctx.arc(len * 0.22, 0, h * 0.4, -1.1, 1.1); ctx.stroke();
  ctx.fillStyle = '#14101f';
  ctx.beginPath(); ctx.arc(len * 0.36, -h * 0.14, Math.max(2.5, len * 0.035), 0, 7); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(len * 0.375, -h * 0.17, Math.max(1, len * 0.013), 0, 7); ctx.fill();
  ctx.strokeStyle = sp.top;
  ctx.beginPath(); ctx.arc(len * 0.47, h * 0.06, len * 0.045, 2.6, 4.4); ctx.stroke();

  if (sp.whiskers) {
    ctx.strokeStyle = sp.belly; ctx.lineWidth = Math.max(1.5, len * 0.014);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(len * 0.46, h * 0.1);
      ctx.quadraticCurveTo(len * 0.62, h * (0.1 + 0.22 * s), len * 0.58, h * (0.1 + 0.48 * s));
      ctx.stroke();
    }
  }
  if (sp.lure) {
    ctx.strokeStyle = sp.top; ctx.lineWidth = Math.max(1.5, len * 0.014);
    ctx.beginPath();
    ctx.moveTo(len * 0.3, -h * 0.42);
    ctx.quadraticCurveTo(len * 0.52, -h * 0.95, len * 0.66, -h * 0.72);
    ctx.stroke();
    const glow = ctx.createRadialGradient(len * 0.66, -h * 0.72, 0, len * 0.66, -h * 0.72, len * 0.22);
    glow.addColorStop(0, 'rgba(255,233,168,0.95)');
    glow.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(len * 0.66, -h * 0.72, len * 0.22, 0, 7); ctx.fill();
  }
  ctx.restore();
}

// A dark shape under the surface — the fish you can almost see.
export function drawShadowFish(ctx, x, y, len, flip, bend, alpha = 0.4) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(flip, 1); ctx.globalAlpha = alpha;
  ctx.fillStyle = '#0d2436';
  const h = len * 0.34, wag = Math.sin(bend) * len * 0.07;
  ctx.beginPath();
  ctx.moveTo(len * 0.5, 0);
  ctx.quadraticCurveTo(0, -h * 0.6, -len * 0.46, wag * 0.3);
  ctx.lineTo(-len * 0.74, -h * 0.55 + wag);
  ctx.lineTo(-len * 0.64, wag);
  ctx.lineTo(-len * 0.74, h * 0.55 + wag);
  ctx.lineTo(-len * 0.46, wag * 0.3);
  ctx.quadraticCurveTo(0, h * 0.6, len * 0.5, 0);
  ctx.fill();
  ctx.restore();
}

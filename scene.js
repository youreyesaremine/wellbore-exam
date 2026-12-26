// Animated oil-rig scene. scene(canvas) -> {set(progress), hit(ok), gush(), idle(), stop()}
export function scene(cv, isNight) {
  const x = cv.getContext('2d'), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const L = [['#e3b768', '#c9994a'], ['#b8743f', '#96592c'], ['#d2c6a2', '#b3a57c'], ['#77727f', '#5b5763'], ['#c98a4b', '#a86d33'], ['#93a08e', '#74826f'], ['#8c4f3a', '#6d3a29'], ['#17120f', '#2a211b']];
  const T = 1500, B = T / 7; // total depth in px, height of a layer
  let W = 0, H = 0, goal = 0, d = 0, cam = null, shake = 0, mode = 'idle', parts = [], run = true, t0 = performance.now(), boost = 0;
  const rnd = s => { const v = Math.sin(s * 127.1) * 43758.5453; return v - Math.floor(v); };
  const size = () => { const r = cv.getBoundingClientRect(), q = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; cv.width = W * q; cv.height = H * q; x.setTransform(q, 0, 0, q, 0, 0); if (still) draw(performance.now()); };
  const line = (a, b, c, e, w, col) => { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.moveTo(a, b); x.lineTo(c, e); x.stroke(); };
  const wave = (px, k) => Math.sin(px / 47 + k * 2.1) * 6 + Math.sin(px / 19 + k) * 2.5;
  function palm(px, s, t) {
    x.save(); x.translate(px, 0); x.scale(s, s); const sw = Math.sin(t / 1400 + px) * 3;
    x.strokeStyle = '#6b4526'; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath(); x.moveTo(0, 2); x.quadraticCurveTo(7, -34, 2 + sw, -68); x.stroke();
    x.strokeStyle = isNight() ? '#1f5a3c' : '#2f7d45'; x.lineWidth = 5;
    for (let i = 0; i < 8; i++) { const a = -Math.PI * (i / 7), c = Math.cos(a), s2 = Math.sin(a); x.beginPath(); x.moveTo(2 + sw, -68); x.quadraticCurveTo(2 + sw + c * 22, -84 + s2 * 12, 2 + sw + c * 38, -58 + s2 * 16); x.stroke(); }
    x.fillStyle = '#a8501f'; for (const o of [-6, 0, 6]) { x.beginPath(); x.arc(2 + sw + o, -61, 3.6, 0, 7); x.fill(); } x.restore();
  }
  function rig(cx, t) {
    const st = isNight() ? '#c9d3da' : '#26343b', red = '#d8412f';
    x.fillStyle = '#8a4a2a'; x.fillRect(cx + 44, -34, 52, 34); x.fillStyle = '#f7e3a1'; x.fillRect(cx + 52, -27, 14, 12); x.fillRect(cx + 74, -27, 14, 12); x.fillStyle = '#5e2f18'; x.fillRect(cx + 40, -38, 60, 6);
    x.fillStyle = '#3f6e86'; x.fillRect(cx - 92, -22, 30, 22); x.fillRect(cx - 60, -16, 18, 16);
    x.fillStyle = st; x.fillRect(cx - 38, -16, 76, 6); line(cx - 32, -10, cx - 32, 2, 5, st); line(cx + 32, -10, cx + 32, 2, 5, st);
    line(cx - 28, -16, cx - 7, -132, 4, red); line(cx + 28, -16, cx + 7, -132, 4, red);
    for (let i = 0; i < 6; i++) { const a = i / 6, b = (i + 1) / 6, wa = 28 - 21 * a, wb = 28 - 21 * b, ya = -16 - 116 * a, yb = -16 - 116 * b; line(cx - wa, ya, cx + wb, yb, 1.8, red); line(cx + wa, ya, cx - wb, yb, 1.8, red); line(cx - wb, yb, cx + wb, yb, 2, red); }
    x.fillStyle = st; x.fillRect(cx - 12, -139, 24, 7); const by = -92 + Math.sin(t / 900) * (mode === 'idle' ? 14 : 5); line(cx, -132, cx, by, 1.5, st); x.fillStyle = '#ffd400'; x.fillRect(cx - 6, by, 12, 11); line(cx, by + 10, cx, 0, 4, '#aab4ba');
    line(cx, -139, cx, -160, 2, st); x.fillStyle = '#0a7a35'; x.beginPath(); x.moveTo(cx, -160); x.quadraticCurveTo(cx + 12, -164 + Math.sin(t / 200) * 3, cx + 24, -157); x.lineTo(cx + 24, -147); x.quadraticCurveTo(cx + 12, -153 + Math.sin(t / 200) * 3, cx, -149); x.fill();
  }
  function flare(px, t) {
    line(px, 0, px, -74, 4, isNight() ? '#8d9aa3' : '#4b5a62'); const f = 1 + Math.sin(t / 90) * .16 + Math.sin(t / 37) * .1;
    for (const [c, s] of [['#ff6b1a', 1], ['#ffb020', .68], ['#fff1a8', .36]]) { x.fillStyle = c; x.beginPath(); x.moveTo(px - 6 * s, -74); x.quadraticCurveTo(px - 13 * s, -90 * 1, px + 9 * f, -74 - 38 * s * f); x.quadraticCurveTo(px + 14 * s, -86, px + 6 * s, -74); x.fill(); }
  }
  function find(i, px, py) { // things buried in the rock
    const k = Math.floor(rnd(i * 7.7) * 4); x.save(); x.translate(px, py); x.rotate(rnd(i) * 2 - 1); x.lineCap = 'round';
    if (k === 0) { x.strokeStyle = '#fff3d6cc'; x.lineWidth = 2.6; x.beginPath(); for (let a = 0; a < 13; a += .3) { const r = 1 + a * .95; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.stroke(); }
    if (k === 1) { line(-12, 0, 12, 0, 5, '#fff3d6cc'); x.fillStyle = '#fff3d6cc'; for (const [a, b] of [[-13, -4], [-13, 4], [13, -4], [13, 4]]) { x.beginPath(); x.arc(a, b, 4.4, 0, 7); x.fill(); } }
    if (k === 2) { x.fillStyle = '#5fd0e6'; x.beginPath(); x.moveTo(0, 11); x.lineTo(-11, -3); x.lineTo(-6, -9); x.lineTo(6, -9); x.lineTo(11, -3); x.fill(); x.fillStyle = '#c9f5ff'; x.beginPath(); x.moveTo(0, 11); x.lineTo(-4, -3); x.lineTo(4, -3); x.fill(); }
    if (k === 3) { x.fillStyle = '#00000030'; x.beginPath(); x.ellipse(0, 0, 17, 10, 0, 0, 7); x.fill(); x.fillStyle = '#ffffff30'; x.beginPath(); x.ellipse(-4, -3, 8, 4, 0, 0, 7); x.fill(); } x.restore();
  }
  function draw(t) { if (W < 20) return;
    const n = isNight(), cx = W / 2; d += (goal * T - d) * (still ? 1 : .07);
    const top = -H * .78, want = mode === 'drill' && goal > 0 ? Math.max(top, d - H * .58) : top; cam = cam === null || still ? want : cam + (want - cam) * .08;
    x.save(); if (shake > .3) { x.translate((Math.random() - .5) * shake, (Math.random() - .5) * shake); shake *= .88; }
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, n ? '#0a1430' : '#f58f4a'); g.addColorStop(1, n ? '#33507c' : '#ffe2a6'); x.fillStyle = g; x.fillRect(-20, -20, W + 40, H + 40);
    x.translate(0, -cam);
    if (cam < 30) {
      if (n) { x.fillStyle = '#fff'; for (let i = 0; i < 46; i++) { x.globalAlpha = .4 + .5 * Math.abs(Math.sin(t / 900 + i)); x.fillRect(rnd(i) * W, top + rnd(i + 90) * H * .6, 1.8, 1.8); } x.globalAlpha = 1; }
      x.fillStyle = n ? '#f4f0dc' : '#fff4cf'; x.beginPath(); x.arc(W * .82, top + H * .24, 24, 0, 7); x.fill(); if (n) { x.fillStyle = '#152347'; x.beginPath(); x.arc(W * .82 + 10, top + H * .24 - 5, 21, 0, 7); x.fill(); }
      x.fillStyle = n ? '#1d3052' : '#eeb06a'; x.beginPath(); x.moveTo(-20, 0); for (let i = -20; i <= W + 20; i += 12) x.lineTo(i, -16 - Math.sin(i / 80) * 9); x.lineTo(W + 20, 0); x.fill();
      if (W > 200) { palm(W * .1, .95, t); palm(W * .2, .68, t); palm(W * .93, .85, t); flare(W * .8, t); } if (W > 620) { palm(W * .3, .8, t); palm(W * .7, .7, t); }
      rig(cx, t);
    }
    for (let i = 0; i < 8; i++) { const y = i * B; if (y - cam > H + 20 || y + B * (i === 7 ? 4 : 1) - cam < -20) continue;
      x.fillStyle = L[i][0]; x.beginPath(); x.moveTo(-20, y + (i ? wave(-20, i) : 0)); for (let p = -20; p <= W + 30; p += 10) x.lineTo(p, y + (i ? wave(p, i) : 0)); x.lineTo(W + 30, y + B * (i === 7 ? 4 : 1) + 14); x.lineTo(-20, y + B * (i === 7 ? 4 : 1) + 14); x.fill();
      x.fillStyle = L[i][1]; for (let k = 0; k < 34; k++) { const s = i * 100 + k, px = rnd(s) * W, py = y + 16 + rnd(s + .5) * (B - 22); i % 2 ? x.fillRect(px, py, 12 + rnd(s + 3) * 20, 2.4) : (x.beginPath(), x.arc(px, py, 1.4 + rnd(s + 4) * 2.6, 0, 7), x.fill()); }
      if (i < 7) for (let k = 0; k < 4; k++) { const s = i * 10 + k + 1, side = k % 2 ? .06 + rnd(s) * .28 : .66 + rnd(s) * .28; find(s, side * W, y + 26 + (k / 4) * (B - 40)); }
      else { x.fillStyle = '#ffffff1f'; for (let k = 0; k < 9; k++) { const s = k + t / 5000; x.beginPath(); x.ellipse(rnd(k + 5) * W, y + 24 + k * 13, 26 + Math.sin(s) * 6, 2.4, 0, 0, 7); x.fill(); } } }
    x.fillStyle = n ? '#5d4a2c' : '#c99242'; x.fillRect(-20, -3, W + 40, 6);
    if (d > 2) { x.fillStyle = '#1b1613'; x.fillRect(cx - 11, 0, 22, d);
      for (const [w, f] of [[20, .12], [16, .34], [12, .66]]) { const e = Math.min(d - 14, T * f); if (e > 0) { x.fillStyle = '#b9b3a6'; x.fillRect(cx - w - 4, 0, 4, e); x.fillRect(cx + w, 0, 4, e); x.fillStyle = '#8fa3ad'; x.fillRect(cx - w, 0, 3, e); x.fillRect(cx + w - 3, 0, 3, e); } }
      x.fillStyle = '#c4ccd1'; x.fillRect(cx - 4, 0, 8, d - 12); x.fillStyle = '#7e8b93'; const spin = (t / (boost > .1 ? 4 : 22)) % 34; for (let y = Math.max(0, cam - 40); y < Math.min(d - 14, cam + H + 40); y += 34) x.fillRect(cx - 6, y - (y % 34) + spin, 12, 6);
      x.fillStyle = '#59666e'; x.beginPath(); x.moveTo(cx - 7, d - 24); x.lineTo(cx + 7, d - 24); x.lineTo(cx + 15, d - 6); x.lineTo(cx - 15, d - 6); x.fill(); const q = Math.floor(t / (boost > .1 ? 40 : 170)) % 2;
      for (const o of [-10, 0, 10]) { x.fillStyle = '#ffd400'; x.beginPath(); x.arc(cx + o, d - 3, 7, 0, 7); x.fill(); x.fillStyle = '#6b5800'; for (let a = 0; a < 6; a++) { const r = a * 1.05 + q * .5; x.fillRect(cx + o + Math.cos(r) * 5 - 1, d - 3 + Math.sin(r) * 5 - 1, 2.4, 2.4); } } }
    if (boost > .1) { boost *= .95; if (!still) for (let i = 0; i < 2; i++) parts.push({ x: cx + (Math.random() - .5) * 26, y: d, vx: (Math.random() - .5) * 6, vy: -Math.random() * 5 - 1, l: 40, c: Math.random() < .5 ? '#ffd400' : L[Math.min(7, Math.floor(d / B))][1], r: 2.4 }); }
    if (mode === 'gush') { const h = 34 + Math.sin(t / 110) * 8; x.fillStyle = '#120d0a'; x.beginPath(); x.moveTo(cx - 6, 0); x.quadraticCurveTo(cx - 9, -90, cx - 18, -150 - h); x.quadraticCurveTo(cx, -178 - h, cx + 18, -150 - h); x.quadraticCurveTo(cx + 9, -90, cx + 6, 0); x.fill();
      if (!still) for (let i = 0; i < 5; i++) parts.push({ x: cx + (Math.random() - .5) * 24, y: -150 - h, vx: (Math.random() - .5) * 7, vy: -Math.random() * 4 - 1, l: 95, c: Math.random() < .16 ? '#ffd400' : '#120d0a', r: 2 + Math.random() * 3.4 }); }
    parts = parts.filter(p => p.l-- > 0).slice(-420); for (const p of parts) { p.x += p.vx; p.y += p.vy; p.vy += .19; x.globalAlpha = Math.min(1, p.l / 18); x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 7); x.fill(); } x.globalAlpha = 1; x.restore();
  }
  const ro = new ResizeObserver(size); ro.observe(cv); size();
  const loop = t => { if (!run) return; if (!document.hidden) draw(t); requestAnimationFrame(loop); }; if (!still) requestAnimationFrame(loop);
  const now = () => { if (still) draw(performance.now()); };
  return {
    set(p) { mode = 'drill'; goal = p; boost = 1; now(); }, start() { mode = 'drill'; goal = d = 0; now(); },
    bad() { shake = 12; now(); }, gush() { mode = 'gush'; now(); }, stop() { run = false; ro.disconnect(); }
  };
}

// A short animated scene for one question. film(canvas,isNight) -> {play(scene,cue,key,hidden), reveal(), stop()}
// scene = [place, actorA, actorB, action]; an actor that starts with "=" is drawn as a card with that text.
export function film(cv, isNight, sprites) {
  const x = cv.getContext('2d'), still = matchMedia('(prefers-reduced-motion:reduce)').matches, PI = Math.PI;
  const FL = .8; let W = 0, H = 0, run = true, S = null, t0 = 0, tB = 0, hidden = false, parts = [], last = 0, fired = -1;
  const size = () => { const r = cv.getBoundingClientRect(), q = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; cv.width = W * q; cv.height = H * q; x.setTransform(q, 0, 0, q, 0, 0); if (still) frame(performance.now()); };
  const cl = v => Math.max(0, Math.min(1, v)), ez = v => 1 - (1 - cl(v)) ** 3, back = v => { v = cl(v) - 1; return 1 + 2.7 * v ** 3 + 1.7 * v * v; }, hump = v => Math.sin(PI * cl(v)), bounce = v => { v = cl(v); return v < .6 ? (v / .6) ** 2 : 1 - .22 * Math.sin(PI * (v - .6) / .4); };
  const box = (c, a, b, w, h, r = 0) => { x.fillStyle = c; x.beginPath(); x.roundRect(a, b, w, h, r); x.fill(); }, disc = (c, a, b, r) => { x.fillStyle = c; x.beginPath(); x.arc(a, b, Math.max(0, r), 0, 7); x.fill(); };
  const pics = {}, img = u => pics[u] || (pics[u] = Object.assign(new Image(), { src: u, onload: () => still && frame(performance.now()) }));
  const place = (k, t) => { // photo-like rendered set, with a slow camera drift; darker at night
    const m = img(`bg_${k}.webp`), n = isNight() && k !== 'ni';
    if (!m.complete || !m.naturalWidth) { x.fillStyle = '#9db4bd'; x.fillRect(-30, -30, W + 60, H + 60); return; }
    const q = Math.max(W / m.naturalWidth, H / m.naturalHeight) * 1.1, w = m.naturalWidth * q, h = m.naturalHeight * q, dx = Math.sin(t / 4) * Math.min(9, (w - W) / 2 - 2);
    x.drawImage(m, (W - w) / 2 + dx, H - h + H * .03, w, h); if (n) { x.fillStyle = 'rgba(10,18,52,.42)'; x.fillRect(-30, -30, W + 60, H + 60); } };
  const face = '"Apple Color Emoji","Noto Color Emoji","Segoe UI Emoji",sans-serif';
  function actor(v, a, z) { if (a.o <= 0 || a.s <= 0) return; x.save(); x.globalAlpha = cl(a.o); if (!a.air) { const up = cl(1 - Math.abs(a.y - gy(z)) / (z * .9)), r = z * .5 * a.s * (.7 + .3 * up); if (up > 0) { x.save(); x.translate(a.x, H * FL + z * .05); x.scale(1, .2); const g = x.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, `rgba(0,0,0,${.55 * up})`); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); x.restore(); } }
    if (v[0] === '=') a.x = Math.max(z * .8, a.x); x.translate(a.x, a.y); x.rotate(a.r); const q = v[0] === '=' ? Math.min(a.s, 1.12) : a.s; x.scale(q * a.sx, q * a.sy); x.textAlign = 'center'; x.textBaseline = 'middle';
    if (v[0] === '=') { const s = v.slice(1); let f = z * .5; x.font = `800 ${f}px system-ui,sans-serif`; const m = x.measureText(s).width; if (m > z * 1.25) f *= z * 1.25 / m; x.font = `800 ${f}px system-ui,sans-serif`; const w = Math.max(z * .8, Math.min(m, z * 1.25) + 18); x.shadowColor = '#0006'; x.shadowBlur = 8; box('#fff', -w / 2, -z * .36, w, z * .72, 12); x.shadowBlur = 0; x.strokeStyle = '#0a7a35'; x.lineWidth = 4; x.stroke(); x.fillStyle = '#10201c'; x.direction = 'ltr'; x.fillText(s, 0, 2); }
    else { const p = sprites[v], m = p && img(`s${p[0]}.webp`); if (m?.complete && m.naturalWidth) x.drawImage(m, p[1] * 160, p[2] * 160, 160, 160, -z / 2, -z / 2, z, z); else { x.font = `${z * .86}px ${face}`; x.fillStyle = '#111'; x.fillText(v, 0, z * .05); } } x.restore(); }
  const gy = z => H * FL - z * .43;
  function tag(s, px, col, done) { x.save(); x.font = '700 16px "IBM Plex Sans Arabic",system-ui,sans-serif'; x.direction = 'ltr'; x.textAlign = 'center'; x.textBaseline = 'middle'; const w = Math.min(W * .48, x.measureText(s).width + 18 + (done ? 20 : 0)); px = Math.max(w / 2 + 4, Math.min(W - w / 2 - 4, px)); x.shadowColor = '#0009'; x.shadowBlur = 8; box(col, px - w / 2, H * .93 - 14, w, 28, 8); x.shadowBlur = 0; x.fillStyle = '#111'; x.fillText(s, px - (done ? 9 : 0), H * .93 + 1, w - 10 - (done ? 20 : 0)); if (done) { x.strokeStyle = '#0a7a35'; x.lineWidth = 3.5; x.lineCap = 'round'; const c = px + w / 2 - 14; x.beginPath(); x.moveTo(c - 6, H * .93); x.lineTo(c - 2, H * .93 + 5); x.lineTo(c + 6, H * .93 - 5); x.stroke(); } x.restore(); }
  const burst = (a, b, n, cols, sp = 6) => { if (!still) for (let i = 0; i < n; i++) { const q = Math.random() * 2 * PI, v = Math.random() * sp + 1; parts.push({ x: a, y: b, vx: Math.cos(q) * v, vy: Math.sin(q) * v - 2, l: 36, c: cols[i % cols.length], r: 2 + Math.random() * 4 }); } };
  // u runs 0..1 in a loop. a = question actor (right), b = answer actor (left), z = size.
  const A = {
    hit(u, a, b, z, F) { const k = u < .3 ? ez(u / .3) : 1 - ez((u - .3) / .4); a.x -= (a.x - b.x - z * .62) * k; a.r = -.35 * k; if (u > .28 && u < .6) { b.r = Math.sin(u * 90) * .22; b.x -= 9 * hump((u - .28) / .32); } F(.29, () => burst(b.x + z * .3, b.y, 14, ['#ffd400', '#fff', '#ff7a1a'])); },
    boom(u, a, b, z, F) { a.s = 1 + .35 * cl(u / .3) * (u < .32); a.r = u < .32 ? Math.sin(u * 120) * .08 : 0; if (u > .32) { const k = cl((u - .32) / .12); b.s = .5 + .95 * back(k) - .35 * cl((u - .6) / .3); } else b.s = .5; F(.33, () => { burst(b.x, b.y, 46, ['#ff7a1a', '#ffd400', '#4a4a4a', '#fff'], 9); shake = 10; }); },
    grow(u, a, b) { b.s = .45 + 1.05 * back(u / .55) - .15 * cl((u - .7) / .3); b.y -= 14 * cl(u / .5); a.y -= 10 * Math.abs(Math.sin(u * 9)); },
    shrink(u, a, b) { b.s = 1.35 - .85 * ez(u / .7); a.y -= 7 * Math.abs(Math.sin(u * 8)); },
    spin(u, a, b, z) { const q = u * 2 * PI, cx = W / 2; a.x = cx; b.x = cx + Math.cos(q) * z * 1.15; b.y = a.y + Math.sin(q) * z * .42; b.s = .82 + Math.sin(q) * .16; b.air = 1; b.top = Math.sin(q) > 0; },
    fall(u, a, b, z, F) { const k = bounce(u / .42); a.x = b.x = W / 2; b.y = -z + (a.y - z * .52 + z) * k; b.air = 1; b.top = 1; const s = u > .24 ? hump((u - .24) / .4) : 0; a.sy = 1 - .38 * s; a.sx = 1 + .2 * s; a.y += z * .16 * s; F(.26, () => { burst(a.x, a.y, 14, ['#fff', '#d9c08a']); shake = 7; }); },
    rise(u, a, b, z) { const k = ez(u / .6); b.y -= H * .2 * k; a.x = W * .62; b.x = W * .38; b.s = 1 + .15 * k; b.air = 1; b.r = Math.sin(u * 14) * .06; a.y -= 5 * Math.abs(Math.sin(u * 12)); glow(b, z, k); },
    riseboth(u, a, b, z) { const k = Math.sin(u * PI); a.x = b.x = W / 2; a.y = H * .34 - k * 24; b.y = a.y + z * .85; a.air = b.air = 1; rope(a, b); },
    lock(u, a, b, z, F) { const k = u < .28 ? ez(u / .28) : 1; b.x += (a.x - b.x - z * .1) * k; a.x -= z * .1 * k; b.top = 1; b.s = 1 + .18 * hump((u - .2) / .25); a.o = 1 - .35 * k; if (u > .28 && u < .5) b.r = Math.sin(u * 80) * .1; F(.28, () => { burst(b.x, b.y, 12, ['#ffd400', '#fff']); shake = 6; }); },
    into(u, a, b, z) { const k = ez(u / .4), m = u > .72 ? ez((u - .72) / .2) : 0; a.x += (b.x - a.x) * k * (1 - m); a.y -= hump(u / .4) * z * .7; a.s = 1 - .78 * k * (1 - m); a.o = u > .38 && u < .74 ? .0 : 1; a.top = 1; b.s = 1 + .2 * hump((u - .34) / .2); },
    out(u, a, b, z, F) { const k = back((u - .15) / .45); b.x = a.x + (b.x - a.x) * k; b.y -= hump((u - .15) / .45) * z * .8; b.s = .2 + .85 * cl((u - .1) / .4); b.o = u > .1 ? 1 : 0; a.s = 1 + .14 * hump(u / .3); F(.16, () => burst(a.x, a.y, 10, ['#fff', '#ffd400'])); },
    run(u, a, b, z) { const q = u * W * 1.7; b.x = W * 1.18 - q; a.x = b.x + z * 1.5; for (const [o, i] of [[a, 0], [b, 1]]) { if (o.x < -z) o.x += W + z * 2.6; o.y -= Math.abs(Math.sin(u * 22 + i)) * 12; o.r = -.12; } if (!still && Math.random() < .3) parts.push({ x: a.x + z * .4, y: H * FL, vx: 2, vy: -1, l: 18, c: '#ffffffa0', r: 4 }); },
    pull(u, a, b, z) { const k = u < .7 ? ez(u / .7) : 1 - ez((u - .7) / .3); b.x += (a.x - b.x - z * 1.05) * k; a.r = .22 * hump(u / .7) + Math.sin(u * 40) * .03; b.r = Math.sin(u * 26) * .1; rope(a, b); },
    join(u, a, b, z, F) { const k = ez(u / .35) * (1 - ez((u - .85) / .15)); a.x -= (a.x - W / 2 - z * .46) * k; b.x += (W / 2 - z * .46 - b.x) * k; const j = u > .35 && u < .85 ? Math.abs(Math.sin(u * 16)) * 13 : 0; a.y -= j; b.y -= j; F(.36, () => burst(W / 2, a.y - z * .3, 18, ['#ff5c7a', '#ffd400', '#fff'])); },
    split(u, a, b, z, F) { const k = u < .3 ? 0 : ez((u - .3) / .35); a.x = W / 2 + z * .4 + (W * .25 - z * .1) * k; b.x = W / 2 - z * .4 - (W * .25 - z * .1) * k; a.r = .18 * k; b.r = -.18 * k; F(.3, () => burst(W / 2, a.y, 16, ['#fff', '#ff7a1a'])); if (k > 0) { x.strokeStyle = '#fff'; x.lineWidth = 4; x.setLineDash([9, 8]); x.beginPath(); x.moveTo(W / 2, H * .15); x.lineTo(W / 2, H * .75); x.stroke(); x.setLineDash([]); } },
    swap(u, a, b, z) { const k = u < .5 ? ez(u / .35) : 1 - ez((u - .5) / .35), d = (a.x - b.x) * k; a.x -= d; b.x += d; a.y -= hump(k) * z * .7; b.y += hump(k) * z * .12; a.air = 1; },
    wave(u, a, b, z) { x.lineWidth = 4; x.lineCap = 'round'; for (let i = 0; i < 4; i++) { const k = (u * 2 + i / 4) % 1; x.strokeStyle = `rgba(255,255,255,${1 - k})`; x.beginPath(); x.arc(a.x, a.y, z * .4 + k * (a.x - b.x - z * .5), PI * .8, PI * 1.2); x.stroke(); } a.s = 1 + .08 * Math.sin(u * 38); b.s = 1 + .14 * Math.abs(Math.sin(u * 19)); b.r = Math.sin(u * 38) * .1; },
    swing(u, a, b, z) { const q = Math.sin(u * 4 * PI) * .75; a.x = W / 2; a.y = H * .2; a.s = .8; b.x = a.x + Math.sin(q) * H * .38; b.y = a.y + Math.cos(q) * H * .38; b.r = -q * .6; a.air = b.air = 1; rope(a, b); },
    drip(u, a, b, z) { a.x = W * .6; a.y = H * .24; b.x = W * .42; a.air = 1; for (let i = 0; i < 6; i++) { const k = (u * 3 + i / 6) % 1; disc('#4db8ff', a.x - z * .3 - (a.x - z * .3 - b.x) * k + Math.sin(i * 9) * 7, a.y + z * .2 + (b.y - a.y - z * .4) * k * k, 5); } b.s = 1 + .12 * Math.abs(Math.sin(u * 14)); a.r = -.2; },
    dripB(u, a, b, z) { x.save(); const c = a.x; a.x = b.x; b.x = c; for (let i = 0; i < 8; i++) { const k = (u * 4 + i / 8) % 1; disc('#4db8ff', b.x - z * .3 - (b.x - a.x - z * .6) * k, b.y + Math.sin(k * 9 + i) * 5, 5); } x.restore(); a.r = Math.sin(u * 40) * .12; },
    squeeze(u, a, b, z) { const k = Math.abs(Math.sin(u * 2 * PI)); a.x -= (a.x - b.x - z * .72) * k; b.sx = 1 - .42 * k; b.sy = 1 + .22 * k; b.y -= z * .08 * k; },
    slide(u, a, b, z) { const k = Math.sin(u * 2 * PI); b.x = W * .38 + k * W * .24; b.r = k * .08; b.top = 1; a.x = W * .62; },
    hold(u, a, b, z) { a.x = W / 2; a.y = gy(z) - z * .62 + Math.sin(u * 30) * 3; b.x = W / 2; a.air = 1; b.sy = 1 - .06 * Math.abs(Math.sin(u * 14)); },
    shake(u, a, b) { b.r = Math.sin(u * 70) * .28; b.y -= Math.abs(Math.sin(u * 20)) * 12; a.r = Math.sin(u * 9) * .06; x.strokeStyle = '#fff'; x.lineWidth = 4; for (const s of [-1, 1]) { x.beginPath(); x.arc(b.x, b.y, 48 + 9 * Math.abs(Math.sin(u * 30)), s < 0 ? PI * .85 : -PI * .15, s < 0 ? PI * 1.15 : PI * .15); x.stroke(); } },
    count(u, a, b, z, F, n) { b.clones = Math.min(n, Math.floor(cl(u / .7) * n) + 1); },
    eat(u, a, b, z) { b.x += (a.x - b.x - z * .5) * ez(u / .3); a.s = Math.max(.25, 1 - Math.floor(cl(u / .85) * 5) * .16); b.r = Math.sin(u * 40) * .14; b.top = 1; }, eatA(u, a, b, z) { A.eat(u, a, b, z); },
    dropA(u, a, b, z) { const k = bounce(u / .5); a.x = W / 2; a.y = -z + (gy(z) - z * .5 + z) * k; a.r = u * 5; b.x = W / 2; b.sy = 1 - .2 * hump((u - .3) / .3); a.air = 1; a.top = 1; },
    fade(u, a, b) { b.o = .15 + .85 * Math.abs(Math.cos(u * PI)); b.y -= 16 * u; b.air = 1; },
    float(u, a, b, z) { b.x = a.x + Math.sin(u * 13) * 34 - z * .4; b.y = H * .12 + (gy(z) - H * .12) * ez(u); b.r = Math.sin(u * 13) * .5; b.air = 1; b.top = 1; },
    melt(u, a, b, z) { a.sy = 1 - .55 * u; a.y += z * .22 * u; a.sx = 1 + .25 * u; b.y += 18 * u; for (let i = 0; i < 4; i++) disc('#ffe9b0', a.x - 18 + i * 12, H * .62 + ((u * 3 + i / 4) % 1) * H * .1, 4); },
    count20(u, a, b, z, F) { A.count(u, a, b, z, F, 12); }, count8(u, a, b, z, F) { A.count(u, a, b, z, F, 8); }
  };
  function sparks() { parts = parts.filter(p => p.l-- > 0).slice(-240); for (const p of parts) { p.x += p.vx; p.y += p.vy; p.vy += .22; x.globalAlpha = cl(p.l / 16); disc(p.c, p.x, p.y, p.r); } x.globalAlpha = 1; }
  function rope(a, b) { x.strokeStyle = '#7a4b28'; x.lineWidth = 4; x.beginPath(); x.moveTo(a.x, a.y); x.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 + 8, b.x, b.y); x.stroke(); }
  function glow(b, z, k) { x.save(); x.translate(b.x, b.y); x.rotate(performance.now() / 1800); x.fillStyle = `rgba(255,236,130,${.45 * k})`; for (let i = 0; i < 10; i++) { x.rotate(PI / 5); x.beginPath(); x.moveTo(0, 0); x.lineTo(-10, -z); x.lineTo(10, -z); x.fill(); } x.restore(); }
  let shake = 0, T = null;
  function frame(now) {
    if (!S || W < 40) return; const [pl, va, vb, act] = S.v, t = still ? 9 : (now - t0) / 1000, tb = hidden ? -1 : still ? 9 : (now - tB) / 1000, z = Math.min(H * .5, W * .36), n = { x: 0, y: 0, s: 1, sx: 1, sy: 1, r: 0, o: 1 };
    const a = { ...n, x: W * .72, y: gy(z) }, b = { ...n, x: W * .28, y: gy(z) }, L = 3.4, raw = tb - 1, u = still ? .55 : raw < 0 ? 0 : (raw % L) / L, cyc = Math.floor(raw / L);
    x.save(); if (shake > .4) { x.translate((Math.random() - .5) * shake, (Math.random() - .5) * shake); shake *= .85; }
    x.save(); const zoom = 1.04 + .03 * Math.sin(t / 3); x.translate(W / 2, H / 2); x.scale(zoom, zoom); x.translate(-W / 2, -H / 2); place(pl, still ? 1 : t); x.restore();
    if (T) { // both characters stand and wait to be touched, or dragged onto each other
      const ta = back(t / .5), tq = back((t - .25) / .5), pulse = (o, on, c) => { if (on) return; const k = (t * .8) % 1; x.strokeStyle = c; x.lineWidth = 5 * (1 - k); x.globalAlpha = 1 - k; x.beginPath(); x.arc(o.x, o.y, z * (.45 + k * .3), 0, 7); x.stroke(); x.globalAlpha = 1; };
      a.x += W * .5 * (1 - ta); b.x -= W * .5 * (1 - tq); a.y -= T.a ? 0 : Math.abs(Math.sin(t * 2.6)) * 7; b.y -= T.b ? 0 : Math.abs(Math.sin(t * 2.6 + 1)) * 7; if (T.a) a.s = 1.08; if (T.b) b.s = 1.08;
      if (T.drag) { const o = T.drag === 'a' ? a : b; o.x = T.x; o.y = T.y; o.air = 1; o.s = 1.15; } pulse(a, T.a, '#ffc48a'); pulse(b, T.b, '#ffe600');
      if (T.drag === 'b') { actor(va, a, z); actor(vb, b, z); } else { actor(vb, b, z); actor(va, a, z); } tag(S.c, W * .74, '#ffc48a', T.a); tag(S.k, W * .26, '#ffe600', T.b); sparks(); x.restore(); return; }
    const num = act.startsWith('count') && +vb.slice(1) <= 9 ? +vb.slice(1) : 9;
    if (raw >= 0) A[act](u, a, b, z, (at, f) => { const k = cyc + at; if (u >= at && fired < k) { fired = k; f(); } }, num); else if (act === 'count') b.clones = 1;
    const ia = back(t / .55); a.x += (W * .5) * (1 - ia); a.y += Math.sin(t * 3) * 2.5; if (hidden) { a.y -= 8 * Math.abs(Math.sin(t * 2.4)); a.r += Math.sin(t * 1.7) * .06; }
    const ib = back((tb - .25) / .55); const drawB = () => { if (hidden) { const q = z * .42 + Math.sin(t * 4) * 3; x.shadowColor = '#0007'; x.shadowBlur = 12; disc('#ffe600', b.x, b.y, q); x.shadowBlur = 0; x.fillStyle = '#111'; x.font = `800 ${z * .56}px system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('؟', b.x, b.y + 3); return; }
      if (tb < .25) return; b.x -= W * .5 * (1 - ib); if (b.clones) { if (vb[0] === '=') { actor(vb, { ...b, s: .85 + .3 * hump(u * 2 % 1) }, z); const m = b.clones; for (let i = 0; i < m; i++) actor(va, { ...n, x: W * .1 + (i % 9) * W * .1, y: H * .16, s: .34, air: 1 }, z); } else for (let i = 0; i < b.clones; i++) actor(vb, { ...b, x: W * .12 + (i % 4) * z * .42, y: gy(z) - Math.floor(i / 4) * z * .42 + 8, s: .48, air: 1 }, z); } else actor(vb, b, z); };
    if (b.top || !a.top && !hidden) { actor(va, a, z); drawB(); } else { drawB(); actor(va, a, z); }
    sparks();
    if (t > .35) tag(S.c, W * .74, '#ffc48a'); if (tb > .7) tag(S.k, W * .26, '#ffe600'); x.restore();
  }
  const at = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const take = w => { if (T[w]) return; T[w] = 1; const X = W * (w === 'a' ? .72 : .28); burst(X, H * .5, 22, ['#ffd400', '#fff', '#58d67f']); T.on(w); };
  const done = () => { if (!T || !T.a || !T.b) return; const f = T.on; T = null; t0 = performance.now() - 2000; tB = performance.now() - 1000; fired = -1; f('all'); if (still) frame(tB); };
  cv.onpointerdown = e => { if (!T) { if (S && !hidden) S.tap?.(); return; } const [px, py] = at(e); T.drag = px > W / 2 ? 'a' : 'b'; T.x = W * (px > W / 2 ? .72 : .28); T.y = H * .5; T.sx = px; T.moved = 0; try { cv.setPointerCapture(e.pointerId); } catch { } take(T.drag); };
  cv.onpointermove = e => { if (!T?.drag) return;[T.x, T.y] = at(e); if (Math.abs(T.x - T.sx) > 14) T.moved = 1; };
  cv.onpointerup = cv.onpointercancel = () => { if (!T?.drag) return; const w = T.drag, o = w === 'a' ? 'b' : 'a'; if (T.moved && Math.abs(T.x - W * (o === 'a' ? .72 : .28)) < W * .24) take(o); T.drag = null; const me = T; setTimeout(() => { if (T === me) done(); }, 650); };
  const ro = new ResizeObserver(size); ro.observe(cv); size();
  const loop = now => { if (!run) return; if (!document.hidden && W && now - last > 14) { last = now; try { frame(now); } catch { x.setTransform(1, 0, 0, 1, 0, 0); size(); } } requestAnimationFrame(loop); }; if (!still) requestAnimationFrame(loop);
  return {
    play(v, c, k, hide) { S = { v, c, k }; hidden = !!hide; T = null; t0 = performance.now(); tB = t0 + 650; parts = []; fired = -1; if (still) frame(t0); },
    touch(v, c, k, on) { S = { v, c, k }; hidden = false; parts = []; fired = -1; t0 = performance.now(); T = { a: 0, b: 0, on }; if (still) frame(t0); },
    reveal() { hidden = false; tB = performance.now() - 250; fired = -1; if (still) frame(tB); }, stop() { run = false; ro.disconnect(); }
  };
}

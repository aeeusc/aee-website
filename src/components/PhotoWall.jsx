// src/components/PhotoWall.jsx
//
// The moving photo wall from the Policy Consortium preview, as a
// background. Photos run to the right in a loop, and the one under the
// mouse lifts a little. Nothing on it can be clicked.
//
// Fills its positioned parent, or the screen when `fixed`. All photos sit
// in one image, public/images/photo-wall.webp: 3:2 tiles of 360 by 240,
// 10 to a row. To change the set, rebuild that file and update COUNT.

import { useEffect, useRef, useState } from 'react';
import './PhotoWall.css';

const SRC = `${import.meta.env.BASE_URL}images/photo-wall.webp`;
const COUNT = 70;
const COLS = 10;
const TW = 360;
const TH = 240;
const LOOP = 36; // seconds for one full loop, same as the logo slider on the homepage
const LIFT = 0.14;
const GAP = 4;

const mod = (a, b) => ((a % b) + b) % b;
const prefersLessMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Runs one wall on a canvas. Returns setPaused and destroy.
function startWall(canvas, paused, onReady) {
  const ctx = canvas.getContext('2d');
  const wall = document.createElement('canvas');
  const atlas = new Image();
  const lifted = new Map(); // 'col,row' -> { col, row, k } while a photo is raised or settling
  const calm = prefersLessMotion();
  let W = 0, H = 0, dpr = 1, cols = 10, rows = 7, cw = 1, ch = 1;
  let offset = 0, speed = 0, last = 0, raf = 0, visible = true, mouse = null, hover = null;

  const drawTile = (c, col, row, x, y, w, h) => {
    const t = mod(col, cols) * rows + row;
    let sx = (t % COLS) * TW, sy = Math.floor(t / COLS) * TH, sw = TW, sh = TH;
    const r = w / h;
    if (r > sw / sh) { const n = sw / r; sy += (sh - n) * 0.4; sh = n; }
    else { const n = sh * r; sx += (sw - n) / 2; sw = n; }
    c.drawImage(atlas, sx, sy, sw, sh, x, y, w, h);
  };

  const layout = () => {
    if (!canvas.clientWidth || !atlas.naturalWidth) return;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    // As many rows as fit while the wall stays wider than the screen, so
    // no photo is ever on screen twice.
    const fit = (n) => { rows = n; cols = Math.floor(COUNT / n); ch = H / n; cw = Math.max(ch * 1.5, W / (cols - 1)); };
    let n = Math.max(3, Math.min(10, Math.floor(H / 84)));
    fit(n);
    while (cw > ch * 1.75 && n > 3) fit(--n);
    wall.width = Math.round(cols * cw * dpr); wall.height = H * dpr;
    const c = wall.getContext('2d');
    c.fillStyle = '#182032';
    c.fillRect(0, 0, wall.width, wall.height);
    c.scale(wall.width / (cols * cw), dpr);
    c.imageSmoothingQuality = 'high';
    for (let col = 0; col < cols; col++) {
      for (let row = 0; row < rows; row++) {
        drawTile(c, col, row, col * cw + GAP / 2, row * ch + GAP / 2, cw - GAP, ch - GAP);
      }
    }
    lifted.clear(); hover = null;
    queue();
  };

  const draw = () => {
    const loop = cols * cw, o = mod(offset, loop);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(wall, o - loop, 0, loop, H);
    ctx.drawImage(wall, o, 0, loop, H);
    ctx.fillStyle = 'rgba(24,32,50,.46)';
    ctx.fillRect(0, 0, W, H);
    [...lifted.values()].sort((a, b) => a.k - b.k).forEach(({ col, row, k }) => {
      const z = 1 + LIFT * k, w = (cw - GAP) * z, h = (ch - GAP) * z;
      const x = col * cw + offset + (cw - w) / 2, y = row * ch + (ch - h) / 2;
      ctx.save();
      ctx.globalAlpha = Math.min(1, k * 1.6);
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 6 * k);
      ctx.shadowColor = `rgba(8,12,24,${0.7 * k})`;
      ctx.shadowBlur = 24 * k * dpr;
      ctx.shadowOffsetY = 6 * k * dpr;
      ctx.fillStyle = '#1F3160';
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.clip();
      drawTile(ctx, col, row, x, y, w, h);
      ctx.restore();
    });
  };

  const aim = () => {
    if (!mouse) { hover = null; return; }
    const b = canvas.getBoundingClientRect();
    const col = Math.floor((mouse.x - b.left - offset) / cw);
    const row = Math.max(0, Math.min(rows - 1, Math.floor((mouse.y - b.top) / ch)));
    const key = `${col},${row}`;
    hover = lifted.get(key) || { col, row, k: 0 };
    lifted.set(key, hover);
  };

  const frame = (now) => {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    speed += ((paused ? 0 : (cols * cw) / LOOP) - speed) * (1 - Math.exp(-dt * 4));
    if (paused && Math.abs(speed) < 0.05) speed = 0;
    offset += speed * dt;
    aim();
    let moving = speed !== 0;
    lifted.forEach((p, key) => {
      const to = p === hover ? 1 : 0;
      p.k = calm ? to : p.k + (to - p.k) * (1 - Math.exp(-dt * (to ? 9 : 7)));
      if (Math.abs(to - p.k) > 0.003) moving = true;
      else { p.k = to; if (!to) lifted.delete(key); }
    });
    draw();
    if (moving) queue();
  };
  function queue() { if (!raf && visible && W) raf = requestAnimationFrame(frame); }

  // Mouse only: on a phone, a finger here is scrolling the page.
  const onMove = (e) => { if (e.pointerType === 'mouse') { mouse = { x: e.clientX, y: e.clientY }; queue(); } };
  const onLeave = () => { mouse = null; queue(); };
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerleave', onLeave);
  const resize = new ResizeObserver(() => {
    if (canvas.clientWidth !== W || canvas.clientHeight !== H) layout();
  });
  resize.observe(canvas);
  const seen = new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    last = performance.now();
    queue();
  });
  seen.observe(canvas);
  atlas.onload = () => { last = performance.now(); layout(); onReady(); };
  atlas.src = SRC;

  return {
    setPaused(value) { paused = value; last = performance.now(); queue(); },
    destroy() {
      atlas.onload = null;
      cancelAnimationFrame(raf);
      visible = false;
      resize.disconnect();
      seen.disconnect();
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
    },
  };
}

export default function PhotoWall({ fixed = false }) {
  const canvasRef = useRef(null);
  const wallRef = useRef(null);
  const [ready, setReady] = useState(false);
  // The server prerender has no window, so it renders as playing.
  const [paused, setPaused] = useState(() => typeof window !== 'undefined' && !!window.matchMedia && prefersLessMotion());

  useEffect(() => {
    wallRef.current = startWall(canvasRef.current, prefersLessMotion(), () => setReady(true));
    return () => wallRef.current.destroy();
  }, []);

  function toggle() {
    wallRef.current.setPaused(!paused);
    setPaused(!paused);
  }

  return (
    <div className={`photo-wall${fixed ? ' photo-wall-fixed' : ''}${ready ? ' is-ready' : ''}`}>
      <canvas ref={canvasRef} aria-hidden="true" />
      <button type="button" onClick={toggle} aria-label={paused ? 'Play the moving photos' : 'Pause the moving photos'}>
        <svg viewBox="0 0 20 20" width="16" aria-hidden="true">
          <path d={paused ? 'M6 3l11 7-11 7z' : 'M5 3h4v14H5zM11 3h4v14h-4z'} />
        </svg>
      </button>
    </div>
  );
}

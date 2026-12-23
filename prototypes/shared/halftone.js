// Two-plate halftone renderer (canvas 2D).
// A coarse ink dot base plus one color plate, each on its own screen angle,
// printed on newsprint. Used for Version 3 images; any image can be the source.
//
// <canvas data-halftone="../assets/halftone/photo-newspaper-reader.png"
//         data-plate="#0069FF" data-cell="9" data-resolve="true"></canvas>
// Options: data-fx / data-fy (0–1) set the crop focus. data-reveal="true" dissolves the
// dots into the real photo underneath once they have resolved (adds .revealed).

(function () {
  const PAPER = '#FFFFE8';
  const INK = '#191914';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function luminanceGrid(img, w, h, blur, fx = 0.5, fy = 0.5) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const x = c.getContext('2d', { willReadFrequently: true });
    // Cover-fit the source; blur first so pre-screened images don't moiré.
    const s = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    const dw = img.naturalWidth * s, dh = img.naturalHeight * s;
    x.filter = `grayscale(1) blur(${blur}px) contrast(1.15)`;
    x.drawImage(img, (w - dw) * fx, (h - dh) * fy, dw, dh);
    const d = x.getImageData(0, 0, w, h).data;
    const L = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) L[i] = (0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2]) / 255;
    return L;
  }

  function screen(ctx, L, w, h, { cell, angle, color, curve, t }) {
    const a = (angle * Math.PI) / 180, cos = Math.cos(a), sin = Math.sin(a);
    const diag = Math.hypot(w, h);
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let v = -diag; v < diag; v += cell) {
      for (let u = -diag; u < diag; u += cell) {
        const x = w / 2 + u * cos - v * sin;
        const y = h / 2 + u * sin + v * cos;
        if (x < -cell || y < -cell || x > w + cell || y > h + cell) continue;
        const px = Math.min(w - 1, Math.max(0, x | 0)), py = Math.min(h - 1, Math.max(0, y | 0));
        const dark = curve(1 - L[py * w + px]);
        const r = (cell / 2) * 1.12 * Math.sqrt(dark) * t;
        if (r < 0.35) continue;
        ctx.moveTo(x + r, y);
        ctx.arc(x, y, r, 0, Math.PI * 2);
      }
    }
    ctx.fill();
  }

  function render(canvas, img, t) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
    if (!w || !h) return;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; canvas._L = null; }
    const cell = (parseFloat(canvas.dataset.cell) || 9) * dpr;
    if (!canvas._L) canvas._L = luminanceGrid(img, w, h, parseFloat(canvas.dataset.blur ?? 2.5) * dpr, parseFloat(canvas.dataset.fx ?? 0.5), parseFloat(canvas.dataset.fy ?? 0.5));
    const ctx = canvas.getContext('2d');
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = canvas.dataset.paper || PAPER;
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'multiply';
    const plate = canvas.dataset.plate;
    if (plate) {
      // Color plate: carries midtones, 15° screen, slightly larger cell.
      screen(ctx, canvas._L, w, h, { cell: cell * 1.15, angle: 15, color: plate, curve: (d) => Math.min(1, d * 1.25), t });
    }
    // Ink plate: only the shadows, 45° screen.
    const inkCurve = plate ? (d) => Math.max(0, (d - 0.38) / 0.62) : (d) => d;
    screen(ctx, canvas._L, w, h, { cell, angle: 45, color: canvas.dataset.ink || INK, curve: inkCurve, t });
  }

  const mounted = [];
  let saved = null;
  try { saved = localStorage.getItem('tlo-motion'); } catch (e) {}
  let motion = !reduce && saved !== 'off';

  function resolve(canvas, img) {
    const reveal = canvas.dataset.reveal === 'true';
    canvas.classList.remove('revealed');
    if (!motion || canvas.dataset.resolve !== 'true') {
      render(canvas, img, 1);
      if (reveal) canvas.classList.add('revealed');
      return;
    }
    const start = performance.now(), dur = 1600;
    const tick = (now) => {
      const p = Math.min(1, (now - start) / dur);
      render(canvas, img, 1 - Math.pow(1 - p, 3));
      if (p < 1) requestAnimationFrame(tick);
      else if (reveal) setTimeout(() => canvas.classList.add('revealed'), 700);
    };
    requestAnimationFrame(tick);
  }

  function mount(canvas) {
    const img = new Image();
    img.src = canvas.dataset.halftone;
    img.onload = () => {
      mounted.push([canvas, img]);
      resolve(canvas, img);
      let rt;
      new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => render(canvas, img, 1), 120); }).observe(canvas);
    };
  }

  document.querySelectorAll('canvas[data-halftone]').forEach(mount);

  // Public API for the motion toggle.
  window.TLOHalftone = {
    get motion() { return motion; },
    setMotion(on) {
      motion = on;
      try { localStorage.setItem('tlo-motion', on ? 'on' : 'off'); } catch (e) {}
      if (on) mounted.forEach(([c, i]) => resolve(c, i));
    },
  };
})();

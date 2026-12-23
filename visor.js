// Visor 360 de Artesania Bonet.
// Uso: <div class="ab-visor" data-producto="gallina" data-fotos="4" data-nombre="Gallina en su nido"></div> y este script.
// Cada producto tiene una carpeta con sus fotos (1.jpg, 2.jpg...) y 48 vistas (giro/00.jpg a giro/47.jpg), una cada 7,5 grados.
(() => {
  const base = document.currentScript.src.replace(/visor\.js.*$/, '');
  const N = 48, mod = v => ((v % N) + N) % N, ok = q => q && q.complete && q.naturalWidth;
  const start = cont => {
    if (cont.dataset.listo) return;
    cont.dataset.listo = '1';
    const carpeta = base + cont.dataset.producto.replace(/[^a-z0-9-]/g, '') + '/', nombre = cont.dataset.nombre || '';
    const dir = carpeta + 'giro/', box = document.createElement('div'), fotos = document.createElement('div');
    cont.style.cssText += ';max-width:640px;margin:0 auto 24px';
    fotos.style.cssText = 'display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:8px';
    for (let i = 1; i <= Math.min(12, +cont.dataset.fotos || 0); i++) {
      const f = new Image();
      f.loading = 'lazy';
      f.alt = nombre + ', foto ' + i;
      f.style.cssText = 'width:100%;height:auto;aspect-ratio:1;object-fit:cover;display:block';
      f.src = carpeta + i + '.jpg';
      fotos.append(f);
    }
    cont.append(box, fotos);
    const im = [], c = document.createElement('canvas'), x = c.getContext('2d'), t = document.createElement('span');
    let a = 0, last = null, shown = -1, visible = true, auto = !matchMedia('(prefers-reduced-motion:reduce)').matches;
    box.style.cssText += ';position:relative;aspect-ratio:1;overflow:hidden';
    c.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;touch-action:pan-y;cursor:grab';
    c.tabIndex = 0;
    c.setAttribute('role', 'img');
    c.setAttribute('aria-label', nombre + ' 360°');
    t.style.cssText = 'position:absolute;left:50%;bottom:12px;transform:translateX(-50%);background:#fff;color:#111;border-radius:20px;padding:6px 14px;font-size:14px;line-height:1.4;white-space:nowrap;pointer-events:none';
    t.textContent = document.documentElement.lang.startsWith('ca') ? 'Arrossega per girar' : 'Arrastra para girar';
    const draw = () => {
      const i = mod(Math.round(a));
      let q = null;
      for (let d = 0; d <= N / 2 && !q; d++) q = [im[mod(i + d)], im[mod(i - d)]].find(ok);
      if (!q) return;
      const s = Math.round(c.clientWidth * Math.min(devicePixelRatio || 1, 2));
      if (c.width !== s) c.width = c.height = s;
      x.drawImage(q, 0, 0, s, s);
    };
    const load = i => new Promise(r => {
      const q = im[i] = new Image();
      q.onload = () => { draw(); r(); };
      q.onerror = r;
      q.src = dir + String(i).padStart(2, '0') + '.jpg';
    });
    const spin = () => {
      let b = performance.now();
      const f = n => {
        if (!auto) return;
        if (visible) { a += Math.min(60, n - b) * .006; const i = mod(Math.round(a)); if (i !== shown) { shown = i; draw(); } }
        b = n;
        requestAnimationFrame(f);
      };
      requestAnimationFrame(f);
    };
    const stop = () => { auto = false; t.remove(); };
    c.onpointerdown = e => { stop(); last = e.clientX; c.setPointerCapture(e.pointerId); };
    c.onpointermove = e => { if (last === null) return; a += (e.clientX - last) / c.clientWidth * N * .8; last = e.clientX; draw(); };
    c.onpointerup = c.onpointercancel = () => last = null;
    c.onkeydown = e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { stop(); a += d; draw(); e.preventDefault(); } };
    addEventListener('resize', draw);
    new IntersectionObserver(l => visible = l[0].isIntersecting).observe(box);
    (async () => {
      await load(0);
      if (!ok(im[0])) { box.remove(); return; } // si falla, quedan las fotos
      box.append(c, t);
      draw();
      const L = [...Array(N).keys()].slice(1);
      await Promise.all([0, 1, 2, 3].map(async () => { while (L.length) await load(L.shift()); }));
      if (auto) spin();
    })();
  };
  const all = () => document.querySelectorAll('.ab-visor[data-producto]').forEach(start);
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', all) : all();
})();

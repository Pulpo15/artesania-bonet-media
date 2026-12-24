// Galeria con visor 360 de Artesania Bonet.
// Uso: <div class="ab-visor" data-producto="gallina" data-fotos="4" data-nombre="Gallina en su nido"></div> y este script.
// Cada producto tiene una carpeta con sus fotos (1.jpg, 2.jpg...) y 48 vistas (giro/00.jpg a giro/47.jpg), una cada 7,5 grados.
// Opcional: data-zona="x,y,lado" (recorte de las vistas, en pixeles) y data-moneda="1" (boton que aleja la vista y muestra
// moneda.webp encima, con mini.jpg como miniatura ya recortada).
// Si la ficha ya tiene una foto de Hooba, la galeria ocupa su sitio. Si este script no carga, la foto de Hooba se queda.
(() => {
  const base = document.currentScript.src.replace(/visor\.js.*$/, '');
  const N = 48, mod = v => ((v % N) + N) % N, ok = q => q && q.complete && q.naturalWidth;
  const ca = document.documentElement.lang.startsWith('ca');
  const T = ca ? { g: 'Arrossega per girar', a: 'Anterior', s: 'Següent', f: 'foto', v: 'vista 360°', m: 'Veure amb moneda d’1 €', o: 'Amagar la moneda' } : { g: 'Arrastra para girar', a: 'Anterior', s: 'Siguiente', f: 'foto', v: 'vista 360°', m: 'Ver con moneda de 1 €', o: 'Ocultar moneda' };
  const el = (t, c, p) => { const e = document.createElement(t); if (c) e.className = c; if (p) p.append(e); return e; };
  const css = `.ab-visor{width:100%;min-width:0;max-width:640px;margin:0 auto 24px}.ab-visor *{box-sizing:border-box}
.ab-marco{border-radius:16px;overflow:hidden;position:relative}
.ab-pista{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;overscroll-behavior-x:contain}.ab-pista::-webkit-scrollbar{display:none}
.ab-hoja{position:relative;flex:0 0 100%;min-width:0;aspect-ratio:1;overflow:hidden;scroll-snap-align:start;scroll-snap-stop:always;background:#eee}
.ab-hoja img{display:block;width:100%;height:100%;max-width:none;object-fit:cover}
.ab-hoja canvas{position:absolute;left:0;top:0;width:100%;height:100%;touch-action:pan-y;cursor:grab}
.ab-pista span{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);background:#fff;color:#111;border-radius:20px;padding:6px 14px;font-size:14px;line-height:1.4;white-space:nowrap;pointer-events:none}
.ab-visor button{appearance:none;margin:0;font:inherit;color:#111;cursor:pointer}
.ab-visor .ab-fl{position:absolute;bottom:8px;width:44px;height:44px;padding:0;border:0;border-radius:50%;background:rgba(255,255,255,.9);display:flex;align-items:center;justify-content:center}.ab-fl svg{width:20px;height:20px}.ab-visor .ab-fl:disabled{opacity:0;pointer-events:none}
.ab-visor .ab-mon{position:absolute;left:12px;top:12px;min-height:44px;padding:0 16px;border:0;border-radius:22px;background:#fff;font-size:15px;line-height:1.2}
.ab-tira{display:flex;gap:8px;margin-top:8px;padding:2px;overflow-x:auto;scrollbar-width:thin}
.ab-visor .ab-mini{position:relative;flex:0 0 72px;width:72px;height:72px;padding:0;border:0;border-radius:6px;overflow:hidden;background:#eee;outline:1px solid #ccc}.ab-visor .ab-mini[aria-current=true]{outline:2px solid #c62828}
.ab-mini img{display:block;width:100%;height:100%;max-width:none;object-fit:cover}.ab-mini b{position:absolute;inset:auto 0 0;padding:2px 0;background:#c62828;color:#fff;font-size:12px;line-height:1.4;text-align:center}
.ab-visor :focus-visible{outline:3px solid #1565c0;outline-offset:-3px}`;

  // Columna de la foto propia de Hooba: hermano anterior, con lista y sin texto.
  const hueco = cont => {
    for (let e = cont; e && e !== document.body; e = e.parentElement) {
      const h = e.previousElementSibling;
      if (h && h.querySelector('li') && !h.querySelector('nav,h1,p') && h.textContent.trim().length < 6) return h;
    }
    return null;
  };

  const visor = (box, dir, nombre, zona, capa) => {
    const im = [], c = el('canvas'), x = c.getContext('2d'), t = el('span');
    let a = 0, last = null, shown = -1, visible = false, listo = false, auto = !matchMedia('(prefers-reduced-motion:reduce)').matches, empezado = false;
    let mon = null, k = 0, meta = 0, tk = 0; // k: 0 = recorte sin moneda, 1 = vista entera con moneda
    c.tabIndex = 0;
    c.setAttribute('role', 'img');
    c.setAttribute('aria-label', nombre + ', ' + T.v);
    t.textContent = T.g;
    const draw = () => {
      const i = mod(Math.round(a));
      let q = null;
      for (let d = 0; d <= N / 2 && !q; d++) q = [im[mod(i + d)], im[mod(i - d)]].find(ok);
      const s = Math.round(c.clientWidth * Math.min(devicePixelRatio || 1, 2));
      if (!q || !s) return;
      if (c.width !== s) c.width = c.height = s;
      const W = q.naturalWidth, z = zona && zona.length === 3 ? zona : [0, 0, W], e = k * k * (3 - 2 * k), m = v => v * (1 - e), l = z[2] + (W - z[2]) * e;
      const r = [m(z[0]), m(z[1]), l, l, 0, 0, s, s];
      x.imageSmoothingQuality = 'high';
      x.drawImage(q, ...r);
      if (e && ok(mon)) { x.globalAlpha = e; x.drawImage(mon, ...r); x.globalAlpha = 1; }
    };
    const load = i => new Promise(r => {
      const q = im[i] = new Image();
      q.onload = () => { draw(); r(); };
      q.onerror = r;
      q.src = dir + String(i).padStart(2, '0') + '.jpg';
    });
    let b = 0;
    const f = n => {
      if (!auto || !visible || !listo) return;
      a += Math.min(60, n - b) * .006;
      const i = mod(Math.round(a));
      if (i !== shown) { shown = i; draw(); }
      b = n;
      requestAnimationFrame(f);
    };
    const spin = () => { b = performance.now(); requestAnimationFrame(f); };
    const stop = () => { auto = false; t.remove(); };
    c.onpointerdown = e => { stop(); last = e.clientX; c.setPointerCapture(e.pointerId); };
    c.onpointermove = e => { if (last === null) return; a += (e.clientX - last) / c.clientWidth * N * .8; last = e.clientX; draw(); };
    c.onpointerup = c.onpointercancel = () => last = null;
    c.onkeydown = e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { stop(); a += d; draw(); e.preventDefault(); } };
    addEventListener('resize', draw);
    const anima = n => {
      const d = Math.min(60, n - tk) / 450;
      tk = n;
      k = matchMedia('(prefers-reduced-motion:reduce)').matches ? meta : meta > k ? Math.min(meta, k + d) : Math.max(meta, k - d);
      draw();
      if (k !== meta) requestAnimationFrame(anima);
    };
    const boton = () => {
      const b = el('button', 'ab-mon', box);
      b.type = 'button';
      b.textContent = T.m;
      mon = new Image();
      mon.onload = draw;
      mon.onerror = () => b.remove();
      mon.src = capa;
      b.onclick = () => {
        meta = meta ? 0 : 1;
        b.textContent = meta ? T.o : T.m;
        tk = performance.now();
        requestAnimationFrame(anima);
      };
    };
    const cargar = async () => { // las 48 vistas solo se bajan al llegar al visor
      if (empezado) return;
      empezado = true;
      await load(0);
      if (!ok(im[0])) return;
      box.append(c, t);
      if (capa) boton();
      draw();
      const L = [...Array(N).keys()].slice(1);
      await Promise.all([0, 1, 2, 3].map(async () => { while (L.length) await load(L.shift()); }));
      listo = true;
      if (visible) spin();
    };
    new IntersectionObserver(l => {
      const v = l[l.length - 1].intersectionRatio >= .5;
      if (v === visible) return;
      visible = v;
      if (v) { cargar(); if (listo) spin(); }
    }, { threshold: [0, .5, 1] }).observe(box);
  };

  const start = cont => {
    if (cont.dataset.listo) return;
    cont.dataset.listo = '1';
    const carpeta = base + cont.dataset.producto.replace(/[^a-z0-9-]/g, '') + '/', nombre = cont.dataset.nombre || '';
    if (!document.getElementById('ab-css')) { const s = el('style', '', document.head); s.id = 'ab-css'; s.textContent = css; }
    const marco = el('div', 'ab-marco', cont), pista = el('div', 'ab-pista', marco), tira = el('div', 'ab-tira', cont);
    const n = Math.min(12, +cont.dataset.fotos || 0), hojas = [], minis = [];
    const orden = [...Array(n).keys()].map(i => i + 1);
    orden.splice(Math.min(1, n), 0, 0); // 0 = visor 360, en segundo lugar
    let act = 0;
    const ir = (i, suave = true) => pista.scrollTo({ left: i * pista.clientWidth, behavior: suave && !matchMedia('(prefers-reduced-motion:reduce)').matches ? 'smooth' : 'auto' });
    orden.forEach((k, i) => {
      const h = el('div', 'ab-hoja', pista), f = el('img', '', h), m = el('button', 'ab-mini', tira), g = el('img', '', m);
      const src = carpeta + (k ? k + '.jpg' : cont.dataset.moneda ? 'mini.jpg' : 'giro/00.jpg'), alt = nombre + ', ' + (k ? T.f + ' ' + k : T.v);
      if (i) f.loading = 'lazy';
      f.alt = k ? alt : '';
      f.src = src;
      g.alt = '';
      g.src = src;
      m.type = 'button';
      m.setAttribute('aria-label', alt);
      m.onclick = () => ir(i);
      if (!k) { el('b', '', m).textContent = '3D'; visor(h, carpeta + 'giro/', nombre, (cont.dataset.zona || '').split(',').map(Number), cont.dataset.moneda && carpeta + 'moneda.webp'); }
      hojas.push(h);
      minis.push(m);
    });
    const flecha = (d, txt, lado, p) => {
      const b = el('button', 'ab-fl', marco);
      b.type = 'button';
      b.style[lado] = '8px';
      b.setAttribute('aria-label', txt);
      b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + p + '"/></svg>';
      b.onclick = () => ir(act + d);
      return b;
    };
    const ant = flecha(-1, T.a, 'left', 'M15 5l-7 7 7 7'), sig = flecha(1, T.s, 'right', 'M9 5l7 7-7 7');
    const marca = () => {
      minis.forEach((m, i) => m.setAttribute('aria-current', i === act));
      ant.disabled = !act;
      sig.disabled = act === hojas.length - 1;
      const m = minis[act];
      tira.scrollTo({ left: m.offsetLeft - tira.offsetLeft - (tira.clientWidth - m.offsetWidth) / 2, behavior: 'smooth' });
    };
    let ancho = 0;
    pista.addEventListener('scroll', () => {
      if (pista.clientWidth !== ancho) return; // cambio de tamaño, no gesto
      const i = Math.max(0, Math.min(hojas.length - 1, Math.round(pista.scrollLeft / ancho)));
      if (i !== act) { act = i; marca(); }
    }, { passive: true });
    new ResizeObserver(() => { ancho = pista.clientWidth; ir(act, false); }).observe(pista);
    marca();
    const primera = hojas[0].querySelector('img'), h = hueco(cont);
    const mover = () => { if (!h) return; [...h.children].forEach(e => e.style.setProperty('display', 'none', 'important')); h.append(cont); };
    ok(primera) ? mover() : primera.addEventListener('load', mover, { once: true });
  };
  const all = () => {
    document.querySelectorAll('.ab-visor[data-producto]').forEach(start);
    // foto pequeña de las piezas relacionadas
    document.querySelectorAll('a[data-foto]').forEach(a => {
      const i = new Image();
      i.alt = '';
      i.loading = 'lazy';
      i.src = base + a.dataset.foto.replace(/[^a-z0-9-]/g, '') + '/r.jpg';
      a.prepend(i);
    });
  };
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', all) : all();
})();

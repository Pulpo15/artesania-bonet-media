// Galeria con visor 360 de Artesania Bonet.
// Uso: <div class="ab-visor" data-producto="gallina" data-fotos="4" data-nombre="Gallina en su nido"></div> y este script.
// Cada producto tiene una carpeta con sus fotos (1.jpg, 2.jpg...) y 48 vistas (giro/00.jpg a giro/47.jpg), una cada 7,5 grados.
// Opcional: data-zona="x,y,lado" (recorte de las vistas, en pixeles) y data-moneda="1" (boton que aleja la vista y muestra
// moneda.webp encima, con mini.jpg como miniatura ya recortada).
// Opcional: data-puntos='[[x,y,"Titulo","Frase"],...]' (puntos sobre la foto 1, x e y en % de la foto).
// El boton de arriba a la derecha abre la galeria a pantalla completa; el visor 3D se acerca con dos dedos, doble toque, rueda o +/-.
// Si la ficha ya tiene una foto de Hooba, la galeria ocupa su sitio. Si este script no carga, la foto de Hooba se queda.
(() => {
  const base = document.currentScript.src.replace(/visor\.js.*$/, '');
  const N = 48, mod = v => ((v % N) + N) % N, ok = q => q && q.complete && q.naturalWidth;
  const ca = document.documentElement.lang.startsWith('ca');
  const T = ca ? { g: 'Arrossega per girar', a: 'Anterior', s: 'Següent', f: 'foto', v: 'vista 360°', m: 'Veure amb moneda d’1 €', o: 'Amagar la moneda', p: 'Pantalla completa', c: 'Tancar', z: 'Apropar', y: 'Allunyar', d: 'Toca els punts' } : { g: 'Arrastra para girar', a: 'Anterior', s: 'Siguiente', f: 'foto', v: 'vista 360°', m: 'Ver con moneda de 1 €', o: 'Ocultar moneda', p: 'Pantalla completa', c: 'Cerrar', z: 'Acercar', y: 'Alejar', d: 'Toca los puntos' };
  const el = (t, c, p) => { const e = document.createElement(t); if (c) e.className = c; if (p) p.append(e); return e; };
  const css = `.ab-visor{width:100%;min-width:0;max-width:640px;margin:0 auto 24px}.ab-visor *{box-sizing:border-box}
.ab-marco{border-radius:16px;overflow:hidden;position:relative}
.ab-pista{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;overscroll-behavior-x:contain}.ab-pista::-webkit-scrollbar{display:none}
.ab-hoja{position:relative;flex:0 0 100%;min-width:0;aspect-ratio:1;overflow:hidden;scroll-snap-align:start;scroll-snap-stop:always;background:#eee}
.ab-hoja img{display:block;width:100%;height:100%;max-width:none;object-fit:cover}
.ab-cuadro{position:absolute;inset:0;margin:auto;aspect-ratio:1;max-width:100%;max-height:100%;transition:transform .45s cubic-bezier(.3,.7,.2,1)}
.ab-visor .ab-pt,.ab-lleno .ab-pt{position:absolute;width:38px;height:38px;margin:-19px;padding:0;border:0;background:none;transition:opacity .2s}.ab-pt:before{content:'';position:absolute;inset:8px;border-radius:50%;background:#c62828;border:3px solid #fff;box-shadow:0 0 0 0 rgba(255,255,255,.7);animation:ab-l 2.4s infinite}@keyframes ab-l{60%,100%{box-shadow:0 0 0 12px rgba(255,255,255,0)}}
.ab-cerca .ab-pt{opacity:0;pointer-events:none}
.ab-nota{position:absolute;left:62px;right:62px;bottom:10px;background:#fff;color:#111;border-radius:14px;padding:10px 38px 11px 14px;font-size:14px;line-height:1.35;box-shadow:0 4px 16px rgba(0,0,0,.35)}.ab-nota b{display:block;font-size:16px}.ab-visor .ab-nota button,.ab-lleno .ab-nota button{position:absolute;right:0;top:0;width:40px;height:40px;padding:0;border:0;background:none;font-size:22px;line-height:1}
.ab-lleno{box-sizing:border-box;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;border:0;background:#111;overflow:hidden}.ab-lleno *{box-sizing:border-box}.ab-lleno .ab-marco,.ab-lleno .ab-pista{width:100%;height:100%;border-radius:0}.ab-lleno .ab-hoja{aspect-ratio:auto;height:100%;background:#111}.ab-lleno canvas{touch-action:none!important}
.ab-lleno button{appearance:none;margin:0;font:inherit;color:#111;cursor:pointer}.ab-lleno .ab-hoja>img{object-fit:contain}
.ab-zoom{position:absolute;left:50%;bottom:calc(12px + env(safe-area-inset-bottom));transform:translateX(-50%);display:none;gap:8px}.ab-lleno .ab-zoom{display:flex}.ab-lleno .ab-zoom button{width:48px;height:48px;border:0;border-radius:50%;background:#fff;font-size:26px;line-height:1;padding:0}.ab-lleno .ab-hoja>span{bottom:calc(76px + env(safe-area-inset-bottom))}
@media(prefers-reduced-motion:reduce){.ab-cuadro{transition:none}.ab-pt:before{animation:none}}
.ab-hoja canvas{position:absolute;left:0;top:0;width:100%;height:100%;touch-action:pan-y;cursor:grab}
.ab-pista span{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);background:#fff;color:#111;border-radius:20px;padding:6px 14px;font-size:14px;line-height:1.4;white-space:nowrap;pointer-events:none}
.ab-visor button{appearance:none;margin:0;font:inherit;color:#111;cursor:pointer}
.ab-visor .ab-fl,.ab-lleno .ab-fl{position:absolute;bottom:8px;width:44px;height:44px;padding:0;border:0;border-radius:50%;background:rgba(255,255,255,.9);display:flex;align-items:center;justify-content:center}.ab-fl svg{width:20px;height:20px}.ab-fl:disabled{opacity:0;pointer-events:none}
.ab-visor .ab-mon,.ab-lleno .ab-mon{position:absolute;left:12px;top:12px;min-height:44px;padding:0 16px;border:0;border-radius:22px;background:#fff;font-size:15px;line-height:1.2}
.ab-tira{display:flex;gap:8px;margin-top:8px;padding:2px;overflow-x:auto;scrollbar-width:thin}
.ab-visor .ab-mini{position:relative;flex:0 0 72px;width:72px;height:72px;padding:0;border:0;border-radius:6px;overflow:hidden;background:#eee;outline:1px solid #ccc}.ab-visor .ab-mini[aria-current=true]{outline:2px solid #c62828}
.ab-mini img{display:block;width:100%;height:100%;max-width:none;object-fit:cover}.ab-mini b{position:absolute;inset:auto 0 0;padding:2px 0;background:#c62828;color:#fff;font-size:12px;line-height:1.4;text-align:center}
.ab-visor :focus-visible,.ab-lleno :focus-visible{outline:3px solid #1565c0;outline-offset:-3px}`;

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
    let a = 0, shown = -1, visible = false, listo = false, auto = !matchMedia('(prefers-reduced-motion:reduce)').matches, empezado = false;
    let mon = null, k = 0, meta = 0, tk = 0; // k: 0 = recorte sin moneda, 1 = vista entera con moneda
    let zoom = 1, py = 0;
    const dedos = new Map(), lleno = () => !!c.closest('.ab-lleno');
    c.tabIndex = 0;
    c.setAttribute('role', 'img');
    c.setAttribute('aria-label', nombre + ', ' + T.v);
    t.textContent = T.g;
    const draw = () => {
      const i = mod(Math.round(a));
      let q = null;
      for (let d = 0; d <= N / 2 && !q; d++) q = [im[mod(i + d)], im[mod(i - d)]].find(ok);
      const d = Math.min(devicePixelRatio || 1, 2), A = Math.round(c.clientWidth * d), H = Math.round(c.clientHeight * d);
      if (!q || !A || !H) return;
      if (c.width !== A || c.height !== H) { c.width = A; c.height = H; }
      const W = q.naturalWidth, z = zona && zona.length === 3 ? zona : [0, 0, W], e = k * k * (3 - 2 * k), m = v => v * (1 - e), l = z[2] + (W - z[2]) * e;
      if (!lleno()) zoom = 1, py = 0;
      const g = Math.min(A, H) / l * zoom * (lleno() ? 1 + .3 * (1 - e) : 1), X = A / 2 - (lleno() ? 248 * (1 - e) + W / 2 * e : m(z[0]) + l / 2) * g, // 248 = eje de giro de la pieza
         Y0 = H / 2 - (m(z[1]) + l / 2) * g, tope = Math.max(0, (W * g - Math.min(A, H)) / 2);
      py = Math.max(-tope, Math.min(tope, py));
      const Y = Y0 + py * d;
      x.fillStyle = '#111';
      x.fillRect(0, 0, A, H);
      x.imageSmoothingQuality = 'high';
      x.drawImage(q, X, Y, W * g, W * g);
      if (e && ok(mon)) { x.globalAlpha = e; x.drawImage(mon, X, Y, W * g, W * g); x.globalAlpha = 1; }
      if (!lleno()) return;
      const f = Math.min(A, H) * .14; // funde los bordes de la foto con el fondo
      [[0, Y, 0, Y + f, Y > 0], [0, Y + W * g, 0, Y + W * g - f, Y + W * g < H], [X, 0, X + f, 0, X > 0], [X + W * g, 0, X + W * g - f, 0, X + W * g < A]].forEach(([a1, b1, a2, b2, si]) => {
        if (!si) return;
        const G = x.createLinearGradient(a1, b1, a2, b2);
        G.addColorStop(0, '#111');
        G.addColorStop(1, 'rgba(17,17,17,0)');
        x.fillStyle = G;
        x.fillRect(Math.min(a1, a2) - 1, Math.min(b1, b2) - 1, a1 === a2 ? A + 2 : f + 2, b1 === b2 ? H + 2 : f + 2);
      });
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
    const acerca = v => { zoom = Math.max(1, Math.min(2.5, v)); draw(); };
    let dist = 0, toque = 0;
    const sep = () => { const [p, q] = [...dedos.values()]; return Math.hypot(p.x - q.x, p.y - q.y); };
    c.onpointerdown = e => {
      stop();
      c.setPointerCapture(e.pointerId);
      dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (dedos.size === 2) dist = sep();
      else if (lleno()) { if (e.timeStamp - toque < 300) acerca(zoom > 1.2 ? 1 : 2); toque = e.timeStamp; }
    };
    c.onpointermove = e => {
      const p = dedos.get(e.pointerId);
      if (!p) return;
      const dx = e.clientX - p.x, dy = e.clientY - p.y;
      p.x = e.clientX; p.y = e.clientY;
      if (dedos.size > 1) { const n = sep(); if (dist) acerca(zoom * n / dist); dist = n; return; }
      a += dx / Math.min(c.clientWidth, 640) * N * .8 / zoom;
      py += dy;
      draw();
    };
    c.onpointerup = c.onpointercancel = e => { dedos.delete(e.pointerId); dist = 0; };
    c.addEventListener('wheel', e => { if (lleno()) { e.preventDefault(); acerca(zoom * Math.exp(-e.deltaY / 400)); } }, { passive: false });
    const zs = el('div', 'ab-zoom', box);
    [['−', T.y, 1 / 1.4], ['+', T.z, 1.4]].forEach(([s, t, v]) => { const b = el('button', '', zs); b.type = 'button'; b.textContent = s; b.setAttribute('aria-label', t); b.onclick = () => { stop(); acerca(zoom * v); }; });
    new ResizeObserver(draw).observe(c);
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
      box.append(c, t, zs);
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
      if (i !== act) { act = i; suelta(); marca(); }
    }, { passive: true });
    new ResizeObserver(() => { ancho = pista.clientWidth; ir(act, false); }).observe(pista);
    // puntos sobre la foto 1
    let suelta = () => {};
    let P = [];
    try { P = JSON.parse(cont.dataset.puntos || '[]'); } catch (e) {}
    if (P.length) {
      const h0 = hojas[0], q = el('div', 'ab-cuadro', h0), nota = el('div', 'ab-nota');
      q.append(h0.querySelector('img'));
      let desde = null;
      suelta = () => { q.style.transform = ''; h0.classList.remove('ab-cerca'); nota.remove(); marco.classList.remove('ab-nn'); if (desde) { const d = desde; desde = null; if (act === 0) d.focus({ preventScroll: true }); } };
      P.forEach(([x, y, t, f]) => {
        const b = el('button', 'ab-pt', q);
        b.type = 'button';
        b.style.left = x + '%';
        b.style.top = y + '%';
        b.setAttribute('aria-label', t);
        b.onclick = () => {
          const z = 2.6, c = v => Math.max(50 - 50 * z + 0, Math.min(0, 50 - v * z)); // sin salirse de la foto
          q.style.transformOrigin = '0 0';
          q.style.transform = `translate(${Math.max(100 - 100 * z, c(x))}%,${Math.max(100 - 100 * z, Math.min(0, 42 - y * z))}%) scale(${z})`;
          h0.classList.add('ab-cerca');
          nota.textContent = '';
          el('b', '', nota).textContent = t;
          nota.append(f || '');
          const x2 = el('button', '', nota);
          x2.type = 'button';
          x2.textContent = '×';
          x2.setAttribute('aria-label', T.c);
          x2.onclick = suelta;
          marco.append(nota);
          desde = b;
          x2.focus({ preventScroll: true });
        };
      });
      h0.addEventListener('click', e => { if (h0.classList.contains('ab-cerca') && !e.target.closest('button')) suelta(); });
    }
    // pantalla completa
    const pc = el('button', 'ab-fl', marco), ICO = d => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>';
    const cara = si => { pc.innerHTML = ICO(si ? 'M6 6l12 12M18 6L6 18' : 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5'); pc.setAttribute('aria-label', si ? T.c : T.p); };
    pc.type = 'button';
    pc.style.cssText = 'top:12px;right:12px;bottom:auto';
    cara(false);
    if (window.HTMLDialogElement) {
      const D = el('dialog', 'ab-lleno');
      let ov = '';
      pc.onclick = () => {
        if (D.open) return D.close();
        suelta();
        const i = act;
        cont.style.minHeight = cont.offsetHeight + 'px';
        document.body.append(D);
        D.append(marco);
        D.showModal();
        ov = document.documentElement.style.overflow;
        document.documentElement.style.overflow = 'hidden';
        cara(true);
        act = i;
        ir(i, false);
      };
      D.onclose = () => {
        suelta();
        const i = act;
        cont.prepend(marco);
        cont.style.minHeight = '';
        D.remove();
        document.documentElement.style.overflow = ov;
        cara(false);
        act = i;
        ir(i, false);
        marca();
        pc.focus({ preventScroll: true });
      };
    } else pc.remove();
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

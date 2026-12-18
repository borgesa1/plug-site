/* Carrossel circular 3D em JavaScript puro.
   Adaptado do CircularCarousel do React Bits (David Haz, licença MIT + Commons Clause).
   Uso: CircularCarousel(elemento, { items:[{src, alt, title, subtitle}], preset:'cylinder', intro:'rise', cardWidth:220, aspectRatio:1, speed:14, captions:true,
        captionSpace:76, renderCaption:(item,i)=>html, onActiveClick:(item,i)=>{} }) */
(function () {
  const PRESETS = {
    cylinder: { axis: 'y', tilt: -5, perspective: 2500, curve: 1, spread: 1, inward: false, billboard: false, backfaces: true, window: 0 },
    orbit: { axis: 'y', tilt: -16, perspective: 1500, curve: 0, spread: 1.45, inward: false, billboard: true, backfaces: false, window: 0 },
    wheel: { axis: 'x', tilt: 0, perspective: 1800, curve: 0, spread: 1, inward: false, billboard: false, backfaces: true, window: 1.7 },
    panorama: { axis: 'y', tilt: 0, perspective: 0, curve: 1, spread: 1, inward: true, billboard: false, backfaces: false, window: 0 }
  };
  const INTRO_LENGTH = { assemble: 1500, rise: 1400, spin: 1800, none: 0 };
  const TILES = 8, OVERLAP = 2.5, DRAG_THRESHOLD = 5, SPRING = 118, SETTLE_SPEED = 9, TO_RAD = Math.PI / 180;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const wrap = d => ((((d + 180) % 360) + 360) % 360) - 180;
  const easeOut = t => 1 - Math.pow(1 - t, 4);
  const easeOutQuint = t => 1 - Math.pow(1 - t, 5);
  const rotateX = (p, d) => { const r = d * TO_RAD, c = Math.cos(r), s = Math.sin(r); return [p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c]; };
  const rotateY = (p, d) => { const r = d * TO_RAD, c = Math.cos(r), s = Math.sin(r); return [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c]; };
  const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function CircularCarousel(root, opts) {
    const o = Object.assign({
      items: [], preset: 'cylinder', intro: 'rise', cardWidth: 220, aspectRatio: 1, gap: 25, curve: undefined, tilt: undefined, perspective: undefined,
      autoplay: 'drift', speed: 14, interval: 3, direction: 'left', draggable: true, momentum: 0.6, snap: true, pauseOnHover: true, focusOnClick: true,
      parallax: 0.3, stretch: 0.5, depthFade: 0.55, fadeColor: '#000000', innerShade: 0.6, cornerRadius: 12, captions: false, captionSpace: 76, renderCaption: null, onActiveClick: null, label: 'Carrossel de imagens',
      onChange: null, onItemClick: null
    }, opts || {});
    const list = o.items;
    const count = list.length;
    if (!count) return null;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const shape = PRESETS[o.preset] ? o.preset : 'cylinder';
    const layout = PRESETS[shape];
    const axis = layout.axis;
    const cardW = Math.max(40, o.cardWidth);
    const cardH = cardW / clamp(o.aspectRatio, 0.2, 5);
    const along = axis === 'x' ? cardH : cardW;
    const step = 360 / count;
    const curve = layout.billboard ? 0 : clamp(o.curve ?? layout.curve, 0, 1);
    const radius = (() => {
      const n = Math.max(count, 3), pitch = (along + o.gap) * layout.spread;
      const chord = pitch / (2 * Math.sin(Math.PI / n)), arc = (n * pitch) / (2 * Math.PI);
      return Math.max(chord + (arc - chord) * curve, along * 0.6);
    })();
    const s = {
      count, step, radius, layout, axis, cardW, cardH,
      tilt: o.tilt ?? layout.tilt,
      perspective: layout.inward ? radius : (o.perspective ?? layout.perspective),
      intro: reduced ? 'none' : (o.intro in INTRO_LENGTH ? o.intro : 'rise'),
      autoplay: reduced ? 'off' : o.autoplay,
      speed: o.speed, interval: Math.max(0.5, o.interval), draggable: o.draggable, momentum: clamp(o.momentum, 0, 1), snap: o.snap,
      pauseOnHover: o.pauseOnHover, parallax: reduced ? 0 : clamp(o.parallax, 0, 1), stretch: reduced ? 0 : clamp(o.stretch, 0, 1),
      depthFade: clamp(o.depthFade, 0, 1), captions: o.captions
    };
    const dragSign = layout.inward ? -1 : 1;

    // ladrilhos: cada cartão é cortado em faixas para poder curvar
    const tiles = (() => {
      const total = curve > 0.001 ? TILES : 1, length = along / total, bend = curve > 0.001 ? radius / curve : 0;
      return Array.from({ length: total }, (_, index) => {
        const start = index * length - (index > 0 ? OVERLAP / 2 : 0);
        const end = (index + 1) * length + (index < total - 1 ? OVERLAP / 2 : 0);
        const center = (start + end) / 2 - along / 2;
        const alpha = bend ? center / bend : 0;
        const shift = bend ? bend * Math.sin(alpha) : center;
        const sink = bend ? bend * (1 - Math.cos(alpha)) : 0;
        const depth = layout.inward ? sink : -sink;
        const turn = ((layout.inward ? -alpha : alpha) * 180) / Math.PI;
        const move = axis === 'x' ? `translate3d(0px, ${shift}px, ${depth}px) rotateX(${-turn}deg)` : `translate3d(${shift}px, 0px, ${depth}px) rotateY(${turn}deg)`;
        return { index, total, start, end, size: end - start, move };
      });
    })();

    const tileHTML = (item, tile, back) => {
      const strip = back ? tile.total - 1 - tile.index : tile.index, first = strip === 0, last = strip === tile.total - 1, r = 'var(--cc-radius)';
      const frameRadius = axis === 'x' ? `${first ? r : 0} ${first ? r : 0} ${last ? r : 0} ${last ? r : 0}` : `${first ? r : 0} ${last ? r : 0} ${last ? r : 0} ${first ? r : 0}`;
      const offset = back ? along - tile.end : tile.start, size = tile.size;
      const box = axis === 'x' ? `left:${-cardW / 2}px;top:${-size / 2}px;width:${cardW}px;height:${size}px` : `left:${-size / 2}px;top:${-cardH / 2}px;width:${size}px;height:${cardH}px`;
      const photo = axis === 'x' ? `left:0;top:${-offset}px;width:${cardW}px;height:${cardH}px` : `left:${-offset}px;top:0;width:${cardW}px;height:${cardH}px`;
      const flip = axis === 'x' ? ' rotateX(180deg)' : ' rotateY(180deg)';
      const pos = item.pos ? `;object-position:${item.pos}` : '';
      return `<div class="circular-carousel__tile" style="${box};transform:${tile.move}${back ? flip : ''}" aria-hidden="true"><div class="circular-carousel__frame" style="height:${axis === 'x' ? size : cardH}px;border-radius:${frameRadius}"><img class="circular-carousel__photo" src="${esc(item.src)}" alt="" draggable="false" decoding="async" style="${photo}${pos}">${back ? '<div class="circular-carousel__inner"></div>' : ''}<div class="circular-carousel__shade"></div></div></div>`;
    };

    root.classList.add('circular-carousel');
    root.style.setProperty('--cc-fade', o.fadeColor);
    root.style.setProperty('--cc-radius', `${Math.max(0, o.cornerRadius)}px`);
    root.style.setProperty('--cc-inner', (1 - clamp(o.innerShade, 0, 1)).toFixed(3));
    root.setAttribute('role', 'region');
    root.setAttribute('aria-roledescription', 'carousel');
    root.setAttribute('aria-label', o.label);
    root.tabIndex = 0;
    root.dataset.axis = axis;
    root.dataset.shape = shape;
    if (o.draggable) root.dataset.draggable = '';
    root.innerHTML = `<div class="circular-carousel__view"><div class="circular-carousel__stage"><div class="circular-carousel__camera"><div class="circular-carousel__ring">${list.map((item, i) =>
      `<div class="circular-carousel__card" data-cc-index="${i}" role="group" aria-roledescription="slide" aria-label="${esc(item.title || item.alt || 'Imagem ' + (i + 1))}, ${i + 1} de ${count}">${tiles.map(t => tileHTML(item, t, false)).join('')}${layout.backfaces ? tiles.map(t => tileHTML(item, t, true)).join('') : ''}</div>`).join('')}</div></div></div></div>` +
      (o.captions ? `<div class="circular-carousel__caption" aria-hidden="true"><span class="circular-carousel__title"></span><span class="circular-carousel__count"><span class="circular-carousel__digits"></span><span class="circular-carousel__slash">/</span><span>${String(count).padStart(2, '0')}</span></span></div>` : '') +
      `<div class="circular-carousel__live" aria-live="polite" aria-atomic="true"></div>`;

    const stage = root.querySelector('.circular-carousel__stage');
    const camera = root.querySelector('.circular-carousel__camera');
    const ring = root.querySelector('.circular-carousel__ring');
    const cards = [...root.querySelectorAll('.circular-carousel__card')];
    const live = root.querySelector('.circular-carousel__live');
    const capTitle = root.querySelector('.circular-carousel__title');
    const capDigits = root.querySelector('.circular-carousel__digits');

    const st = { angle: 0, velocity: 0, target: null, dir: (o.direction === 'right' ? 1 : -1) * dragSign, press: null, drag: false, hover: false, pointer: { inside: false, x: 0, y: 0 }, yaw: 0, pitch: 0, intro: null, introDone: false, holdUntil: 0, stepAt: 0, suppressClick: false, wheelTimer: 0, fit: 1, shift: 0, drop: 0, last: 0 };
    let ready = false, active = -1, raf = 0, visible = true;

    const digitsHTML = v => String(v).padStart(2, '0').split('').map(d => `<span class="circular-carousel__digit"><span class="circular-carousel__reel" style="transform:translateY(${-Number(d) * 10}%)">${'0123456789'.split('').map(n => `<span>${n}</span>`).join('')}</span></span>`).join('');
    const setActive = i => {
      active = i;
      const item = list[i], label = item.title || item.alt || `Imagem ${i + 1}`;
      live.textContent = `${label}, ${i + 1} de ${count}`;
      if (capRef.title) {
        const t = capRef.title.cloneNode(false);
        t.innerHTML = o.renderCaption ? o.renderCaption(item, i) : esc(item.title || item.alt) + (item.subtitle ? `<span class="circular-carousel__subtitle">${esc(item.subtitle)}</span>` : '');
        capRef.title.replaceWith(t);
        capRef.title = t;
        const reels = capDigits.querySelectorAll('.circular-carousel__reel');
        const ds = String(i + 1).padStart(2, '0').split('');
        if (reels.length !== ds.length) capDigits.innerHTML = digitsHTML(i + 1);
        else ds.forEach((d, k) => { reels[k].style.transform = `translateY(${-Number(d) * 10}%)`; });
      }
      if (o.onChange) o.onChange(i, item);
    };
    const capRef = { title: capTitle };
    if (capDigits) capDigits.innerHTML = digitsHTML(1);

    const nearest = a => Math.round(a / step) * step;

    const measure = () => {
      const rect = root.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const room = s.captions ? o.captionSpace : 0, width = rect.width * 0.94, height = (rect.height - room) * 0.92, P = s.perspective;
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      if (layout.inward) { minX = -width / 2; maxX = width / 2; minY = -cardH / 2; maxY = cardH / 2; }
      else {
        const corners = [[-cardW / 2, -cardH / 2], [cardW / 2, -cardH / 2], [-cardW / 2, cardH / 2], [cardW / 2, cardH / 2]];
        const limit = layout.window ? layout.window * step : 180;
        for (let a = -limit; a <= limit; a += limit / 24) {
          for (const [cx, cy] of corners) {
            let p;
            if (axis === 'x') p = rotateY(rotateX([cx, cy, radius], -a), s.tilt);
            else if (layout.billboard) { const c = rotateY([0, 0, radius], a); p = rotateX([c[0] + cx, cy, c[2]], s.tilt); }
            else p = rotateX(rotateY([cx, cy, radius], a), s.tilt);
            p = [p[0], p[1], p[2] - radius];
            if (p[2] >= P * 0.95) continue;
            const k = P / (P - p[2]);
            minX = Math.min(minX, p[0] * k); maxX = Math.max(maxX, p[0] * k); minY = Math.min(minY, p[1] * k); maxY = Math.max(maxY, p[1] * k);
          }
        }
      }
      const fit = Math.min(1, width / Math.max(maxX - minX, 1), height / Math.max(maxY - minY, 1));
      st.fit = fit;
      st.shift = -((minY + maxY) / 2) * fit - room / 2;
      st.drop = axis === 'x' ? (rect.width / fit) * 0.55 + cardW : (rect.height / fit) * 0.55 + cardH;
      stage.style.perspective = `${P}px`;
      stage.style.transform = `translate3d(0, ${st.shift}px, 0) scale(${fit})`;
    };

    const introCard = (elapsed, landing) => {
      if (!st.intro) return { radius: 1, lift: 0 };
      const type = st.intro.type, reach = Math.abs(wrap(landing + st.angle));
      if (type === 'assemble') { const p = easeOut(clamp((elapsed - (reach / 180) * 420) / 1080, 0, 1)); return { radius: 1 + 0.6 * (1 - p), lift: 0 }; }
      if (type === 'rise') { const p = easeOutQuint(clamp((elapsed - (reach / 180) * 480) / 900, 0, 1)); return { radius: 1, lift: (1 - p) * st.drop }; }
      if (type === 'spin') { const p = easeOut(clamp(elapsed / INTRO_LENGTH.spin, 0, 1)); return { radius: 1 + 0.28 * (1 - p), lift: 0 }; }
      return { radius: 1, lift: 0 };
    };

    const advance = (dt, now) => {
      if (!st.introDone && ready) {
        if (!st.intro) { if (s.intro === 'none') st.introDone = true; else st.intro = { type: s.intro, start: now }; }
        if (st.intro && now - st.intro.start >= INTRO_LENGTH[st.intro.type]) { st.intro = null; st.introDone = true; }
      }
      const paused = (s.pauseOnHover && st.hover) || st.drag || now < st.holdUntil;
      const cruise = s.autoplay === 'drift' && !paused && !st.intro ? s.speed * st.dir : 0;
      let busy = Boolean(st.intro) || st.drag;
      if (st.drag || st.intro) st.velocity = st.drag ? st.velocity : 0;
      else if (st.target !== null) {
        let remaining = dt; const damping = 2 * Math.sqrt(SPRING);
        while (remaining > 0) { const h = Math.min(remaining, 1 / 240); const acc = SPRING * (st.target - st.angle) - damping * st.velocity; st.velocity += acc * h; st.angle += st.velocity * h; remaining -= h; }
        if (Math.abs(st.target - st.angle) < 0.004 && Math.abs(st.velocity) < 0.03) { st.angle = st.target; st.velocity = 0; st.target = null; }
        busy = true;
      } else {
        const tau = 0.18 + s.momentum * 1.5;
        st.velocity += (cruise - st.velocity) * (1 - Math.exp(-dt / tau));
        st.angle += st.velocity * dt;
        if (cruise === 0 && s.snap && Math.abs(st.velocity) < SETTLE_SPEED) st.target = nearest(st.angle);
        busy = busy || cruise !== 0 || Math.abs(st.velocity) > 0.01 || st.target !== null;
      }
      if (s.autoplay === 'step' && !paused && !st.intro && st.introDone) {
        if (!st.stepAt) st.stepAt = now + s.interval * 1000;
        if (now >= st.stepAt) { st.target = (st.target ?? nearest(st.angle)) + step * st.dir; st.stepAt = now + s.interval * 1000; }
        busy = true;
      } else st.stepAt = 0;
      if (now < st.holdUntil) busy = true;
      const ease = 1 - Math.exp(-dt / 0.35);
      const aimYaw = st.pointer.inside ? st.pointer.x * s.parallax * 9 : 0;
      const aimPitch = st.pointer.inside ? -st.pointer.y * s.parallax * 6 : 0;
      st.yaw += (aimYaw - st.yaw) * ease; st.pitch += (aimPitch - st.pitch) * ease;
      if (Math.abs(aimYaw - st.yaw) > 0.01 || Math.abs(aimPitch - st.pitch) > 0.01) busy = true;
      return busy;
    };

    const render = now => {
      const elapsed = st.intro ? now - st.intro.start : 0;
      const swell = 1 + s.stretch * 0.12 * Math.min(1, Math.abs(st.velocity) / 420);
      let spinOffset = 0;
      if (st.intro?.type === 'spin') spinOffset = -300 * st.dir * (1 - easeOut(clamp(elapsed / INTRO_LENGTH.spin, 0, 1)));
      else if (st.intro?.type === 'assemble') spinOffset = -32 * st.dir * (1 - easeOut(clamp(elapsed / INTRO_LENGTH.assemble, 0, 1)));
      const angle = st.angle + spinOffset, R = radius * swell;
      if (axis === 'x') { camera.style.transform = `translate3d(0, 0, ${-R}px) rotateY(${s.tilt + st.yaw}deg) rotateX(${st.pitch}deg)`; ring.style.transform = `rotateX(${-angle}deg)`; }
      else if (layout.inward) { camera.style.transform = `translate3d(0, 0, ${s.perspective - 1}px) rotateX(${s.tilt + st.pitch}deg) rotateY(${st.yaw}deg)`; ring.style.transform = `rotateY(${angle}deg)`; }
      else { camera.style.transform = `translate3d(0, 0, ${-R}px) rotateX(${s.tilt + st.pitch}deg) rotateY(${st.yaw}deg)`; ring.style.transform = `rotateY(${angle}deg)`; }
      for (let i = 0; i < count; i++) {
        const card = cards[i], base = i * step, mod = introCard(elapsed, base), r = R * mod.radius;
        let t;
        if (axis === 'x') t = `rotateX(${-base}deg) translateZ(${r}px)`;
        else if (layout.inward) t = `rotateY(${base}deg) translateZ(${-r}px)`;
        else { t = `rotateY(${base}deg) translateZ(${r}px)`; if (layout.billboard) t += ` rotateY(${-(base + angle)}deg)`; }
        if (mod.lift) t += axis === 'x' ? ` translateX(${mod.lift}px)` : ` translateY(${mod.lift}px)`;
        card.style.transform = t;
        const world = wrap(base + angle), facing = Math.cos(world * TO_RAD);
        if (layout.inward) card.style.visibility = Math.abs(world) > 86 ? 'hidden' : '';
        card.style.setProperty('--cc-depth', (s.depthFade * Math.pow((1 - facing) / 2, 1.25)).toFixed(3));
      }
      const idx = ((Math.round(-st.angle / step) % count) + count) % count || 0;
      if (idx !== active) setActive(idx);
    };

    const frame = now => {
      raf = 0;
      const dt = st.last ? Math.min((now - st.last) / 1000, 0.05) : 1 / 60;
      st.last = now;
      const busy = advance(dt, now);
      render(now);
      if (busy && visible && !document.hidden) raf = requestAnimationFrame(frame); else st.last = 0;
    };
    const wake = () => { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame); };

    const focusIndex = index => { let target = -index * step; target += 360 * Math.round((st.angle - target) / 360); st.target = target; st.holdUntil = performance.now() + 2800; wake(); };
    const stepBy = delta => { const base = st.target ?? Math.round(st.angle / step) * step; st.target = base - delta * step * dragSign; st.holdUntil = performance.now() + 2800; wake(); };

    // eventos
    const updatePointer = e => { const r = root.getBoundingClientRect(); st.pointer.x = clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1); st.pointer.y = clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1); };
    root.addEventListener('pointerdown', e => {
      st.suppressClick = false;
      if (!s.draggable || e.button !== 0) return;
      st.press = { id: e.pointerId, x: e.clientX, y: e.clientY, angle: st.angle, moved: false, origin: 0, samples: [{ time: performance.now(), angle: st.angle }] };
    });
    root.addEventListener('pointermove', e => {
      if (e.pointerType === 'mouse') { st.pointer.inside = true; updatePointer(e); }
      const press = st.press;
      if (!press || press.id !== e.pointerId) { wake(); return; }
      const delta = axis === 'x' ? e.clientY - press.y : e.clientX - press.x;
      const cross = axis === 'x' ? e.clientX - press.x : e.clientY - press.y;
      if (!press.moved) {
        if (Math.abs(delta) < DRAG_THRESHOLD) return;
        if (Math.abs(cross) > Math.abs(delta) * 1.2 && e.pointerType !== 'mouse') { st.press = null; return; }
        press.moved = true; press.origin = delta; st.drag = true; st.target = null; st.velocity = 0; root.dataset.dragging = '';
        try { root.setPointerCapture(e.pointerId); } catch (_) {}
      }
      const perPixel = 180 / (Math.PI * radius * st.fit);
      st.angle = press.angle + (delta - press.origin) * perPixel * dragSign;
      const now = performance.now();
      press.samples.push({ time: now, angle: st.angle });
      while (press.samples.length > 2 && now - press.samples[0].time > 110) press.samples.shift();
      wake();
    });
    const release = e => {
      const press = st.press;
      if (!press || press.id !== e.pointerId) return;
      st.press = null;
      if (!press.moved) return;
      st.drag = false; delete root.dataset.dragging; st.suppressClick = true;
      const first = press.samples[0], last = press.samples[press.samples.length - 1], span = (last.time - first.time) / 1000;
      const velocity = span > 0.008 ? clamp((last.angle - first.angle) / span, -1400, 1400) : 0;
      st.velocity = velocity;
      if (Math.abs(velocity) > 60) st.dir = Math.sign(velocity);
      const coasting = s.autoplay === 'drift' && !(s.pauseOnHover && st.hover && e.pointerType === 'mouse');
      if (s.snap && !coasting) { const tau = 0.18 + s.momentum * 1.5; st.target = Math.round((st.angle + velocity * tau * 0.55) / step) * step; }
      wake();
    };
    root.addEventListener('pointerup', release);
    root.addEventListener('pointercancel', release);
    root.addEventListener('pointerenter', e => { if (e.pointerType !== 'mouse') return; st.hover = true; wake(); });
    root.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { st.hover = false; st.pointer.inside = false; } wake(); });
    root.addEventListener('click', e => {
      if (st.suppressClick) { st.suppressClick = false; return; }
      const card = e.target.closest && e.target.closest('[data-cc-index]');
      if (!card) return;
      const i = Number(card.getAttribute('data-cc-index'));
      if (i === active && o.onActiveClick) { o.onActiveClick(list[i], i); return; }
      if (o.focusOnClick) focusIndex(i);
      if (o.onItemClick) o.onItemClick(list[i], i);
    });
    root.addEventListener('keydown', e => {
      const fwd = axis === 'x' ? 'ArrowDown' : 'ArrowRight', back = axis === 'x' ? 'ArrowUp' : 'ArrowLeft';
      if (e.key === fwd) stepBy(1); else if (e.key === back) stepBy(-1);
      else if (e.key === 'Home') focusIndex(0); else if (e.key === 'End') focusIndex(count - 1);
      else if ((e.key === 'Enter' || e.key === ' ') && (o.onActiveClick || o.onItemClick)) (o.onActiveClick || o.onItemClick)(list[active], active);
      else return;
      e.preventDefault();
    });
    root.addEventListener('wheel', e => {
      if (!s.draggable) return;
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : 0;
      if (!delta) return;
      e.preventDefault();
      const perPixel = 180 / (Math.PI * radius * st.fit);
      st.target = null;
      st.angle -= delta * perPixel * dragSign;
      st.velocity = -delta * perPixel * dragSign * 30;
      st.holdUntil = performance.now() + 1600;
      clearTimeout(st.wheelTimer);
      st.wheelTimer = setTimeout(() => { if (s.snap) st.target = nearest(st.angle + st.velocity * 0.12); wake(); }, 140);
      wake();
    }, { passive: false });
    document.addEventListener('visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; st.last = 0; } else wake(); });
    new ResizeObserver(() => { measure(); wake(); }).observe(root);
    new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) wake(); else { cancelAnimationFrame(raf); raf = 0; st.last = 0; } }).observe(root);

    measure();
    render(performance.now());

    // espera as fotos (até 2,4 s) antes de mostrar e rodar a entrada
    const load = src => new Promise(res => { const im = new Image(); im.decoding = 'async'; im.onload = () => (im.decode ? im.decode().then(res, res) : res()); im.onerror = res; im.src = src; });
    Promise.race([Promise.all(list.slice(0, 16).map(i => load(i.src))), new Promise(r => setTimeout(r, 2400))]).then(() => {
      ready = true; root.dataset.ready = ''; st.introDone = false; st.intro = null; wake();
    });

    return { focus: focusIndex, next: () => stepBy(1), prev: () => stepBy(-1) };
  }
  window.CircularCarousel = CircularCarousel;
})();

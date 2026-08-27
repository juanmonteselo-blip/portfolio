// ── Idioma: ES por defecto, selector ES/EN en el header ──
const LANG_STORAGE_KEY = 'jpm_lang';
let currentLang = localStorage.getItem(LANG_STORAGE_KEY) || window.DEFAULT_LANG || 'es';

function t(key) {
  const dict = (window.I18N && window.I18N[currentLang]) || {};
  return dict[key] !== undefined ? dict[key] : key;
}

function applyStaticI18n() {
  document.documentElement.lang = currentLang;
  document.title = t('meta_title');
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute('content', t('meta_description'));

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    el.setAttribute('placeholder', t(el.dataset.i18nPlaceholder));
  });
  document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
    el.setAttribute('aria-label', t(el.dataset.i18nAria));
  });
  document.querySelectorAll('.lang-switch__btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.lang === currentLang);
  });
}

function setLang(lang) {
  if (!window.I18N || !window.I18N[lang] || lang === currentLang) return;
  currentLang = lang;
  localStorage.setItem(LANG_STORAGE_KEY, lang);
  applyStaticI18n();
  if (window.rebuildVideoCarousel) window.rebuildVideoCarousel();
  if (window.rebuildVideoCategories) window.rebuildVideoCategories();
  if (window.refreshOpenGalleryTitle) window.refreshOpenGalleryTitle();
}

document.querySelectorAll('.lang-switch__btn').forEach((btn) => {
  btn.addEventListener('click', () => setLang(btn.dataset.lang));
});

applyStaticI18n();

// ── Film Grain ──────────────────────────────────────
// El grano es puramente decorativo: si algo falla acá NUNCA debe cortar la
// ejecución del resto del script (menú, carrusel, galerías, idioma).
(function () {
  const canvas = document.getElementById('grain');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  let w = 0, h = 0;

  // El mínimo de 1px evita que el canvas quede en 0 cuando la página carga
  // sin tamaño todavía (pestaña en segundo plano, webview de Instagram, etc.):
  // con 0, createImageData lanza IndexSizeError y tumba todo el script.
  function targetW() { return Math.max(1, Math.floor(window.innerWidth  * 1.5)); }
  function targetH() { return Math.max(1, Math.floor(window.innerHeight * 1.5)); }

  function resize() {
    w = canvas.width  = targetW();
    h = canvas.height = targetH();
  }

  function render() {
    try {
      // Si la ventana recién ahora tomó su tamaño real, reajustar el canvas
      if (w !== targetW() || h !== targetH()) resize();

      const img  = ctx.createImageData(w, h);
      const data = img.data;
      for (let i = 0; i < data.length; i += 4) {
        const v = (Math.random() * 255) | 0;
        data[i] = data[i+1] = data[i+2] = v;
        data[i+3] = 255;
      }
      ctx.putImageData(img, 0, 0);
      canvas.style.transform =
        `translate(${Math.random()*4-2}px, ${Math.random()*4-2}px)`;
      requestAnimationFrame(render);
    } catch (e) {
      // Ante cualquier problema se apaga el grano y el sitio sigue funcionando
      canvas.style.display = 'none';
    }
  }

  window.addEventListener('resize', resize);
  try { resize(); render(); } catch (e) { canvas.style.display = 'none'; }
})();

// ── Hero: Logo Zoom → Showreel → Logo ────────────────
(function () {
  const hero      = document.getElementById('hero');
  const logo      = document.getElementById('heroLogo');
  const videoWrap = document.getElementById('heroVideoWrap');
  const video     = document.getElementById('heroVideo');
  const placeholder = document.getElementById('heroPlaceholder');
  const hint      = document.getElementById('heroHint');
  const vhsSkip   = hero.querySelector('.vhs-skip');
  let triggered   = false;   // está corriendo el showreel ahora
  let seenShowreel = false;  // ya se reprodujo al menos una vez (por scroll)
  let skipTimer   = null;    // timer del aviso "click para salir"

  // Muestra el aviso inferior unos segundos y luego lo desvanece
  function showSkipHint() {
    if (!vhsSkip) return;
    vhsSkip.classList.add('is-visible');
    clearTimeout(skipTimer);
    skipTimer = setTimeout(() => vhsSkip.classList.remove('is-visible'), 3500);
  }

  // ── Sonido de transición (Web Audio API) ──
  function playWhoosh() {
    try {
      const ac = new (window.AudioContext || window.webkitAudioContext)();

      // Capa 1: whoosh (ruido blanco filtrado con barrido)
      const bufSize = ac.sampleRate * 1.8;
      const buf     = ac.createBuffer(1, bufSize, ac.sampleRate);
      const data    = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;

      const noise  = ac.createBufferSource();
      noise.buffer = buf;

      const filter = ac.createBiquadFilter();
      filter.type  = 'bandpass';
      filter.frequency.setValueAtTime(120, ac.currentTime);
      filter.frequency.exponentialRampToValueAtTime(4000, ac.currentTime + 1.0);
      filter.Q.value = 0.7;

      const gNoise = ac.createGain();
      gNoise.gain.setValueAtTime(0, ac.currentTime);
      gNoise.gain.linearRampToValueAtTime(0.5, ac.currentTime + 0.2);
      gNoise.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 1.6);

      noise.connect(filter);
      filter.connect(gNoise);
      gNoise.connect(ac.destination);
      noise.start();

      // Capa 2: sub-boom grave
      const osc  = ac.createOscillator();
      osc.type   = 'sine';
      osc.frequency.setValueAtTime(80, ac.currentTime);
      osc.frequency.exponentialRampToValueAtTime(22, ac.currentTime + 0.8);

      const gOsc = ac.createGain();
      gOsc.gain.setValueAtTime(0.65, ac.currentTime);
      gOsc.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 1.0);

      osc.connect(gOsc);
      gOsc.connect(ac.destination);
      osc.start();
      osc.stop(ac.currentTime + 1.1);

    } catch (e) {}
  }

  // ── Desbloqueo del audio ────────────────────────────
  // Los navegadores solo permiten reproducir CON SONIDO si el visitante
  // interactuó antes con la página. Scrollear con la rueda NO cuenta como
  // interacción, y por eso el showreel disparado por scroll arrancaba mudo.
  // Solución: ante el PRIMER gesto real (click, tap o tecla) en cualquier
  // parte de la página, se "desbloquea" el video reproduciéndolo a volumen
  // 0 y pausándolo al instante. Desde ahí el navegador ya lo considera
  // habilitado, y el showreel puede arrancar con audio aunque lo dispare
  // el scroll.
  let audioUnlocked = false;
  function unlockAudio() {
    if (audioUnlocked || !video || triggered) return;
    const prevVol = video.volume;
    video.volume = 0;
    video.muted  = false;
    const p = video.play();
    if (p && p.then) {
      p.then(() => {
        // Si el showreel ya arrancó mientras tanto, no lo cortamos
        if (!triggered) { video.pause(); video.currentTime = 0; }
        video.volume = prevVol;
        audioUnlocked = true;
      }).catch(() => { video.volume = prevVol; });
    }
  }
  ['pointerdown', 'touchend', 'keydown'].forEach((ev) =>
    window.addEventListener(ev, unlockAudio, { once: true, passive: true }));

  // ── Reproducir el showreel con audio; fallback a muteado ──
  function playShowreel() {
    if (!video) return;
    if (placeholder) placeholder.style.display = 'none';
    videoWrap.classList.add('visible');
    hero.classList.add('showreel-playing'); // muestra el OSD VHS y permite salir
    showSkipHint();                          // aviso inferior unos segundos
    video.muted = false;
    video.volume = 1;
    const p = video.play();
    if (p && p.catch) {
      p.catch(() => {
        // El navegador bloqueó el audio (visitante que solo scrolleó, sin
        // ningún gesto previo): reproducir muteado y ofrecer activarlo.
        video.muted = true;
        video.play().catch(() => {});
        updateSoundBtn();
      });
    }
    showSoundBtn();
  }

  // ── Botón de sonido: siempre visible mientras corre el showreel ──
  // Refleja el estado actual y permite silenciar o activar a voluntad.
  let soundBtn = null;
  function updateSoundBtn() {
    if (!soundBtn) return;
    soundBtn.innerHTML = (video && video.muted) ? '🔇 Activar sonido' : '🔊 Silenciar';
  }
  function showSoundBtn() {
    if (!soundBtn) {
      soundBtn = document.createElement('button');
      soundBtn.className = 'unmute-btn';
      soundBtn.addEventListener('click', (e) => {
        e.stopPropagation();   // que no cierre el showreel al tocarlo
        if (!video) return;
        video.muted = !video.muted;
        if (!video.muted) { video.volume = 1; video.play().catch(() => {}); }
        updateSoundBtn();
      });
      hero.appendChild(soundBtn);
    }
    updateSoundBtn();
  }
  function hideSoundBtn() {
    if (soundBtn) { soundBtn.remove(); soundBtn = null; }
  }

  // ── Lock / unlock del scroll de la página ──
  function lockScroll()   { document.body.style.overflow = 'hidden'; }
  function unlockScroll() { document.body.style.overflow = ''; }

  // ── Cerrar el showreel y volver al logo (al terminar o al salir) ──
  let ending = false;
  function endShowreel() {
    if (ending) return;            // evita doble ejecución (ended + click)
    ending = true;

    hero.classList.remove('showreel-playing'); // oculta el OSD VHS
    clearTimeout(skipTimer);
    if (vhsSkip) vhsSkip.classList.remove('is-visible');
    if (video) video.pause();

    // Fade out video
    videoWrap.style.transition = 'opacity 1s ease';
    videoWrap.style.opacity    = '0';

    setTimeout(() => {
      videoWrap.classList.remove('visible');
      videoWrap.style.opacity    = '';
      videoWrap.style.transition = '';
      if (video) video.currentTime = 0;
      // Restaurar placeholder para la próxima reproducción
      if (placeholder) placeholder.style.display = 'flex';
      hideSoundBtn();

      // Resetear logo con animación de retorno
      logo.style.animation = 'none';
      void logo.offsetWidth; // reflow
      logo.style.animation = 'logoReturn 1.4s cubic-bezier(0.22,1,0.36,1) forwards';
      triggered = false;
      ending    = false;

      // Liberar el scroll: recién ahora se puede bajar a los videos
      unlockScroll();

      // Volver a mostrar hint
      if (hint) {
        hint.style.opacity = '0';
        hint.style.display = 'block';
        setTimeout(() => { hint.style.opacity = '1'; }, 200);
      }
    }, 1000);
  }

  // Al terminar el video naturalmente → volver al logo
  if (video) {
    video.addEventListener('ended', endShowreel);
  }

  // ── Secuencia completa: whoosh + zoom + showreel ──
  function triggerShowreel() {
    if (triggered) return;
    triggered = true;
    seenShowreel = true;          // a partir de acá, el scroll navega normal

    lockScroll();                 // evita que el scroll baje a los videos
    if (hint) hint.style.opacity = '0';

    playWhoosh();
    logo.style.animation = 'logoZoom 1.4s cubic-bezier(0.4,0,0.2,1) forwards';

    setTimeout(playShowreel, 900); // al terminar el zoom, mostrar el video
  }

  // ── Disparadores: click, rueda del mouse y swipe ──
  hero.style.cursor = 'pointer';
  hero.addEventListener('click', () => {
    if (triggered) {
      endShowreel();      // el showreel está corriendo → salir y seguir navegando
    } else {
      triggerShowreel();  // mostrar el showreel
    }
  });

  // Al mover el mouse durante el showreel, reaparece el aviso y vuelve a desvanecerse
  hero.addEventListener('mousemove', () => {
    if (triggered) showSkipHint();
  });

  // Scroll hacia abajo (rueda) estando arriba de todo abre el showreel,
  // pero SOLO la primera vez. Después, el scroll navega la página normal.
  window.addEventListener('wheel', (e) => {
    if (seenShowreel || triggered) return; // ya se vio: dejar scrollear normal
    if (window.scrollY > 4) return;        // solo desde el tope de la página
    if (e.deltaY > 0) {                    // solo al deslizar hacia abajo
      e.preventDefault();
      triggerShowreel();
    }
  }, { passive: false });

  // Equivalente táctil: swipe hacia arriba (deslizar para subir contenido)
  let touchStartY = null;
  window.addEventListener('touchstart', (e) => {
    touchStartY = e.touches[0].clientY;
  }, { passive: true });
  window.addEventListener('touchmove', (e) => {
    if (seenShowreel || triggered || touchStartY === null) return;
    if (window.scrollY > 4) return;
    const dy = touchStartY - e.touches[0].clientY;
    if (dy > 24) triggerShowreel();        // deslizó hacia arriba ≈ scroll down
  }, { passive: true });

  // ── Hint aparece después de la entrada del logo ──
  if (hint) {
    setTimeout(() => { hint.style.opacity = '1'; }, 2000);
  }
})();

// ── Header scroll ────────────────────────────────────
const header = document.getElementById('siteHeader');
window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 60);
});

// ── Menu Overlay ─────────────────────────────────────
const menuBtn     = document.getElementById('menuBtn');
const menuOverlay = document.getElementById('menuOverlay');
const navLinks    = document.querySelectorAll('.overlay-nav__link');
const sections    = document.querySelectorAll('.overlay-section');

function openMenu() {
  menuBtn.classList.add('open');
  menuOverlay.classList.add('open');
  header.classList.add('menu-open');
  document.body.style.overflow = 'hidden';
}

function closeMenu() {
  menuBtn.classList.remove('open');
  menuOverlay.classList.remove('open');
  header.classList.remove('menu-open');
  document.body.style.overflow = '';
  // Ocultar todas las secciones al cerrar
  navLinks.forEach(l => l.classList.remove('active'));
  sections.forEach(s => s.classList.remove('visible'));
}

menuBtn.addEventListener('click', () => {
  if (menuOverlay.classList.contains('open')) {
    closeMenu();
  } else {
    openMenu();
  }
});

// Click en links del overlay → mostrar sección
navLinks.forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    const target = link.dataset.section;

    // Toggle: si ya está activo, colapsar
    if (link.classList.contains('active')) {
      link.classList.remove('active');
      document.getElementById('overlay-' + target)?.classList.remove('visible');
      return;
    }

    // Desactivar otros
    navLinks.forEach(l => l.classList.remove('active'));
    sections.forEach(s => s.classList.remove('visible'));

    // Activar este
    link.classList.add('active');
    const section = document.getElementById('overlay-' + target);
    if (section) {
      section.classList.add('visible');
      // Smooth scroll dentro del overlay
      setTimeout(() => {
        section.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 60);
    }
  });
});

// Cerrar con Escape
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menuOverlay.classList.contains('open')) {
    closeMenu();
  }
});

// ── Portfolio: play video en hover ───────────────────
document.querySelectorAll('.portfolio-item, .video-solo').forEach(item => {
  const video = item.querySelector('video');
  if (!video) return;
  item.addEventListener('mouseenter', () => video.play().catch(() => {}));
  item.addEventListener('mouseleave', () => { video.pause(); video.currentTime = 0; });
});

// ── Videography: carrusel de avances (desde data/videos.js) ──
const VIDEO_CAT_KEYS = { Videoclip: 'video_cat_musicvideo' };

// Listener de visibilidad del carrusel: se guarda afuera para poder quitarlo
// si el carrusel se reconstruye (p.ej. al cambiar de idioma) y no acumularlos.
let vcarouselOnScroll = null;

function buildVideoCarousel() {
  const track = document.getElementById('vcarouselTrack');
  const prev  = document.getElementById('vcPrev');
  const next  = document.getElementById('vcNext');
  const dots  = document.getElementById('vcarouselDots');
  if (!track) return;

  const videos = window.VIDEOS || [];
  if (!videos.length) return;

  const prevIdx = track.dataset.idx ? parseInt(track.dataset.idx, 10) : 0;
  track.innerHTML = '';
  dots.innerHTML = '';
  prev.style.display = '';
  next.style.display = '';
  dots.style.display = '';

  const vids = [];
  let idx = prevIdx < videos.length ? prevIdx : 0;

  videos.forEach((v) => {
    const a = document.createElement('a');
    a.className = 'vslide';
    if (v.youtube) { a.href = v.youtube; a.target = '_blank'; a.rel = 'noopener'; }
    else { a.href = '#'; a.addEventListener('click', (e) => e.preventDefault()); }

    const vid = document.createElement('video');
    vid.className = 'vslide__media';
    vid.src = encodeURI(v.file);
    vid.muted = true; vid.loop = true; vid.playsInline = true; vid.preload = 'metadata';

    const catLabel = VIDEO_CAT_KEYS[v.cat] ? t(VIDEO_CAT_KEYS[v.cat]) : (v.cat || '');

    const ov = document.createElement('div');
    ov.className = 'vslide__overlay';
    ov.innerHTML =
      '<span class="vslide__cat">' + catLabel + '</span>' +
      '<h3 class="vslide__name">' + (v.title || '') + '</h3>' +
      (v.youtube ? '<span class="vslide__yt">' + t('video_watch_youtube') + '</span>' : '');

    a.appendChild(vid);
    a.appendChild(ov);
    track.appendChild(a);
    vids.push(vid);

    const dot = document.createElement('button');
    dot.className = 'vcarousel__dot';
    dot.addEventListener('click', () => go(vids.indexOf(vid)));
    dots.appendChild(dot);
  });

  // El carrusel arranca abajo de la pantalla: si reprodujéramos apenas carga
  // la página, el navegador bajaría el video entero sin que nadie lo vea.
  // Solo se reproduce mientras el carrusel está efectivamente a la vista.
  let isVisible = false;

  function syncPlayback() {
    vids.forEach((vd, i) => {
      if (i === idx && isVisible) { vd.play().catch(() => {}); }
      else { vd.pause(); }
    });
  }

  function update() {
    track.dataset.idx = idx;
    track.style.transform = 'translateX(' + (-idx * 100) + '%)';
    syncPlayback();
    dots.querySelectorAll('.vcarousel__dot').forEach((d, i) => d.classList.toggle('active', i === idx));
  }
  function go(i) { idx = (i + videos.length) % videos.length; update(); }

  prev.onclick = () => go(idx - 1);
  next.onclick = () => go(idx + 1);

  // Con un solo avance no hacen falta flechas ni puntos
  if (videos.length <= 1) {
    prev.style.display = 'none';
    next.style.display = 'none';
    dots.style.display = 'none';
  }

  update();

  // ¿El carrusel está entrando en la ventana ahora mismo?
  function checkVisibility() {
    const el = document.getElementById('vcarousel');
    if (!el) return;
    const r  = el.getBoundingClientRect();
    const vh = window.innerHeight || document.documentElement.clientHeight || 0;
    const nowVisible = vh > 0 && r.top < vh && r.bottom > 0;
    if (nowVisible !== isVisible) { isVisible = nowVisible; syncPlayback(); }
  }

  // Se reevalúa al scrollear (limitado a un chequeo por frame), al
  // redimensionar y al volver a la pestaña. Se quita el listener anterior
  // para no acumularlos si el carrusel se reconstruye (cambio de idioma).
  if (vcarouselOnScroll) {
    window.removeEventListener('scroll', vcarouselOnScroll);
    window.removeEventListener('resize', vcarouselOnScroll);
    document.removeEventListener('visibilitychange', vcarouselOnScroll);
  }
  // Chequeo directo (leer un solo getBoundingClientRect por evento es barato).
  // No se usa requestAnimationFrame acá porque no se ejecuta cuando la página
  // no se está renderizando, y el estado quedaría desactualizado.
  vcarouselOnScroll = checkVisibility;
  window.addEventListener('scroll', vcarouselOnScroll, { passive: true });
  window.addEventListener('resize', vcarouselOnScroll);
  document.addEventListener('visibilitychange', vcarouselOnScroll);

  checkVisibility();
}

window.rebuildVideoCarousel = buildVideoCarousel;
buildVideoCarousel();

// ── Videography: carruseles por categoría (data/video-categorias.js) ──
const VCAT_TITLE_KEYS = {
  Musicales: 'vcat_musicales',
  Institucionales: 'vcat_institucionales',
  Cortos: 'vcat_cortos'
};

function buildVideoCategories() {
  const mount = document.getElementById('videoCats');
  const cats  = window.VIDEO_CATEGORIES || [];
  if (!mount || !cats.length) return;
  mount.innerHTML = '';

  const isTouch = window.matchMedia('(hover: none)').matches;

  // "Componente" reutilizable: arma un carrusel de categoría con { title, verMas, videos }
  function buildCategoryCarousel(cat) {
    if (!cat.videos || !cat.videos.length) return null;

    const section = document.createElement('section');
    section.className = 'vcat';

    const catTitle = VCAT_TITLE_KEYS[cat.title] ? t(VCAT_TITLE_KEYS[cat.title]) : (cat.title || '');
    const isGrid = cat.layout === 'grid';       // grilla fija 2x2, sin scroll ni flechas
    const showTitles = cat.showTitles !== false; // false = no mostrar el nombre del video

    // Encabezado: título + "Ver más" (opcional)
    const head = document.createElement('div');
    head.className = 'vcat__head';
    head.innerHTML =
      '<h3 class="vcat__title">' + catTitle + '</h3>' +
      (cat.verMas ? '<a class="vcat__more" href="' + cat.verMas + '">' + t('video_see_more') + '</a>' : '');
    section.appendChild(head);

    const wrap = document.createElement('div');
    wrap.className = 'vcat__row-wrap';

    let prev = null, next = null;
    if (!isGrid) {
      prev = document.createElement('button');
      prev.className = 'vcat__arrow vcat__arrow--prev';
      prev.setAttribute('aria-label', t('vcarousel_prev_aria'));
      prev.innerHTML = '&#8249;';

      next = document.createElement('button');
      next.className = 'vcat__arrow vcat__arrow--next';
      next.setAttribute('aria-label', t('vcarousel_next_aria'));
      next.innerHTML = '&#8250;';

      // Con 3 videos o menos, todas las tarjetas entran en la fila:
      // no hace falta scroll ni flechas en desktop
      if (cat.videos.length <= 3) {
        prev.style.display = 'none';
        next.style.display = 'none';
      }
    }

    const row = document.createElement('div');
    row.className = isGrid ? 'vcat__row vcat__row--grid' : 'vcat__row';
    if (!isGrid) {
      // Con menos de 3 videos, las tarjetas se agrandan para llenar
      // la fila de forma simétrica (ver .vcard en styles.css)
      row.style.setProperty('--vcat-cols', Math.min(cat.videos.length, 3));
    }

    const ioTargets = [];

    cat.videos.forEach(function (v) {
      const card = document.createElement('a');
      card.className = 'vcard';
      if (v.youtube) { card.href = v.youtube; card.target = '_blank'; card.rel = 'noopener'; }
      else { card.href = '#'; card.addEventListener('click', function (e) { e.preventDefault(); }); }

      const media = document.createElement('div');
      media.className = 'vcard__media';
      const vid = document.createElement('video');
      vid.src = encodeURI(v.file);
      vid.muted = true; vid.loop = true; vid.playsInline = true; vid.preload = 'metadata';
      media.appendChild(vid);

      card.appendChild(media);
      if (showTitles) {
        const cap = document.createElement('span');
        cap.className = 'vcard__title';
        cap.textContent = v.title || '';
        card.appendChild(cap);
      }
      row.appendChild(card);

      if (isTouch) {
        ioTargets.push({ card: card, vid: vid });
      } else {
        card.addEventListener('mouseenter', function () { vid.play().catch(function () {}); });
        card.addEventListener('mouseleave', function () { vid.pause(); });
      }
    });

    if (prev) wrap.appendChild(prev);
    wrap.appendChild(row);
    if (next) wrap.appendChild(next);
    section.appendChild(wrap);

    // Flechas (desktop): scrollear una tarjeta
    if (prev && next) {
      function cardStep() {
        const first = row.querySelector('.vcard');
        if (!first) return 320;
        const cs = getComputedStyle(row);
        const gap = parseFloat(cs.columnGap || cs.gap || 0) || 0;
        return first.getBoundingClientRect().width + gap;
      }
      prev.addEventListener('click', function () { row.scrollBy({ left: -cardStep(), behavior: 'smooth' }); });
      next.addEventListener('click', function () { row.scrollBy({ left: cardStep(), behavior: 'smooth' }); });
    }

    // Mobile: reproducir automáticamente la tarjeta más visible
    if (isTouch && ioTargets.length && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          const t = ioTargets.find(function (o) { return o.card === e.target; });
          if (!t) return;
          if (e.isIntersecting && e.intersectionRatio >= 0.6) t.vid.play().catch(function () {});
          else t.vid.pause();
        });
      }, { threshold: [0, 0.6, 1] });
      ioTargets.forEach(function (o) { io.observe(o.card); });
    }

    return section;
  }

  // Repetir el "componente" por cada categoría
  cats.forEach(function (cat) {
    const el = buildCategoryCarousel(cat);
    if (el) mount.appendChild(el);
  });
}

window.rebuildVideoCategories = buildVideoCategories;
buildVideoCategories();

// ── Fotos: "my work" despliega las categorías ────────
(function () {
  const cover = document.querySelector('.fotos-cover');
  const cats  = document.getElementById('foto-cats');
  if (!cover || !cats) return;

  cover.addEventListener('click', (e) => {
    e.preventDefault();
    cats.classList.add('is-open');
    // Esperar a que se muestren para hacer scroll hacia el primer panel
    requestAnimationFrame(() => {
      cats.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
})();

// ── Galería de categoría (carga desde data/<slug>.json) ──
(function () {
  const gallery  = document.getElementById('gallery');
  const grid     = document.getElementById('galleryGrid');
  const titleEl  = document.getElementById('galleryTitle');
  const closeBtn = document.getElementById('galleryClose');
  if (!gallery || !grid) return;

  const cache = {};
  const GAP = 14;              // separación entre fotos (coincide con el CSS)
  let currentRows = [];        // filas visibles, para recalcular al redimensionar
  let currentSlug = null;      // galería abierta actualmente, para retraducir el título

  const GALLERY_TITLE_KEYS = { performers: 'cat_performers', concerts: 'cat_concerts', people: 'cat_people' };
  function galleryTitle(slug, data) {
    return GALLERY_TITLE_KEYS[slug] ? t(GALLERY_TITLE_KEYS[slug]) : (data.title || '');
  }

  // Codifica cada parte de la ruta (soporta espacios, acentos, etc.)
  function encodePath(path) {
    return path.split('/').map(encodeURIComponent).join('/');
  }

  // Calcula el alto de cada fila para llenar el ancho conservando proporciones
  function layoutRows() {
    const cs = getComputedStyle(grid);
    const avail = grid.clientWidth
      - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const maxH = window.innerHeight * 0.82;   // tope para fotos solas altas

    currentRows.forEach(({ imgs }) => {
      // proporción (ancho/alto) de cada foto; 1.5 provisorio si aún no cargó
      const ars = imgs.map(im =>
        (im.naturalWidth && im.naturalHeight) ? im.naturalWidth / im.naturalHeight : 1.5);
      const sumAR = ars.reduce((s, a) => s + a, 0);
      let h = (avail - GAP * (imgs.length - 1)) / sumAR;
      h = Math.min(h, maxH);
      imgs.forEach((im, i) => {
        im.style.width  = Math.round(h * ars[i]) + 'px';
        im.style.height = Math.round(h) + 'px';
      });
    });
  }

  let scheduled = false;
  function scheduleLayout() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => { scheduled = false; layoutRows(); });
  }

  function render(data, slug) {
    currentSlug = slug;
    titleEl.textContent = galleryTitle(slug, data);
    grid.innerHTML = '';
    currentRows = [];
    const folder = data.folder ? data.folder + '/' : '';
    // Soporta "rows" (filas curadas) o "images" (una foto por fila, compat.)
    const rows = data.rows || (data.images || []).map(n => [n]);

    rows.forEach((row, ri) => {
      const rowEl = document.createElement('div');
      rowEl.className = 'gal-row';
      const imgs = [];
      row.forEach((name, ci) => {
        const img = document.createElement('img');
        img.src = encodePath(folder + name);
        img.alt = galleryTitle(slug, data);
        img.style.animationDelay = (ri * 0.06 + ci * 0.03) + 's';
        img.addEventListener('load', scheduleLayout);   // recalcula al conocer su tamaño
        rowEl.appendChild(img);
        imgs.push(img);
      });
      grid.appendChild(rowEl);
      currentRows.push({ imgs });
    });

    gallery.classList.add('is-open');
    gallery.setAttribute('aria-hidden', 'false');
    gallery.scrollTop = 0;
    document.body.style.overflow = 'hidden';
    layoutRows();
  }

  window.addEventListener('resize', scheduleLayout);

  function openGallery(slug) {
    // 1) Datos embebidos (funciona incluso abriendo el archivo directo, file://)
    if (window.GALLERIES && window.GALLERIES[slug]) {
      render(window.GALLERIES[slug], slug);
      return;
    }
    // 2) Respaldo: cargar el JSON (solo si el sitio se sirve por http)
    if (cache[slug]) { render(cache[slug], slug); return; }
    fetch('data/' + slug + '.json')
      .then(r => r.json())
      .then(d => { cache[slug] = d; render(d, slug); })
      .catch(() => { console.warn('No se pudo cargar la galería:', slug); });
  }

  window.refreshOpenGalleryTitle = function () {
    if (currentSlug && gallery.classList.contains('is-open')) {
      titleEl.textContent = t(GALLERY_TITLE_KEYS[currentSlug] || '');
    }
  };

  function closeGallery() {
    gallery.classList.remove('is-open');
    gallery.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  // Cada panel de categoría con data-gallery abre su galería
  document.querySelectorAll('.foto[data-gallery]').forEach(panel => {
    panel.addEventListener('click', (e) => {
      e.preventDefault();
      openGallery(panel.dataset.gallery);
    });
  });

  closeBtn && closeBtn.addEventListener('click', closeGallery);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && gallery.classList.contains('is-open')) closeGallery();
  });
})();

// ── Form submit ──────────────────────────────────────
document.getElementById('contactForm')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const btn  = e.target.querySelector('.overlay-form__btn');
  const text = btn.querySelector('.btn-text');
  const arrow = btn.querySelector('.btn-arrow');
  text.textContent  = t('form_btn_sent');
  arrow.textContent = '✓';
  btn.style.background   = 'var(--text)';
  btn.style.borderColor  = 'var(--text)';
  btn.style.color        = 'var(--bg)';
  btn.disabled = true;
  setTimeout(() => {
    text.textContent  = t('form_btn_send');
    arrow.textContent = '→';
    btn.style.cssText = '';
    btn.disabled = false;
    e.target.reset();
  }, 3000);
});

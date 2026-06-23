(function () {
  'use strict';

  /* ── Theme ── */
  const root = document.documentElement;
  const saved = localStorage.getItem('mayhemTheme');
  const preferred = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  root.dataset.theme = saved || preferred;

  function syncTheme() {
    const isLight = root.dataset.theme === 'light';
    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.textContent = isLight ? 'Dark' : 'Light';
      btn.setAttribute('aria-label', `Switch to ${isLight ? 'dark' : 'light'} mode`);
    });
  }
  syncTheme();

  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
      localStorage.setItem('mayhemTheme', root.dataset.theme);
      syncTheme();
    });
  });

  /* ── Mobile menu ── */
  const menuToggle = document.querySelector('[data-menu-toggle]');
  if (menuToggle) {
    menuToggle.addEventListener('click', () => {
      const open = document.body.classList.toggle('menu-open');
      menuToggle.setAttribute('aria-expanded', String(open));
      menuToggle.textContent = open ? 'Close' : 'Menu';
    });
  }
  document.querySelectorAll('.mobile-nav a').forEach((link) => {
    link.addEventListener('click', () => {
      document.body.classList.remove('menu-open');
      if (menuToggle) {
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.textContent = 'Menu';
      }
    });
  });

  /* ── Service pre-selection via data-project links ── */
  document.querySelectorAll('[data-project]').forEach((link) => {
    link.addEventListener('click', () => {
      localStorage.setItem('mayhemSelectedService', link.dataset.project || '');
    });
  });
  const serviceSelect = document.querySelector('#service');
  const selectedService = localStorage.getItem('mayhemSelectedService');
  if (serviceSelect && selectedService) {
    serviceSelect.value = selectedService;
    localStorage.removeItem('mayhemSelectedService');
  }

  /* ── Contact form ── */
  const form = document.querySelector('#project-form');
  const toast = document.querySelector('#toast');
  if (form && toast) {
    let toastTimer;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const name = String(data.get('name') || '').trim();
      const email = String(data.get('email') || '').trim();

      clearTimeout(toastTimer);
      toast.classList.remove('show');

      if (!name || !email) {
        toast.textContent = 'Please enter your name and email so Mayhem can respond.';
      } else {
        toast.textContent = `Thanks ${name} — your enquiry is on its way to Mayhem Collectives.`;
        form.reset();
      }

      // Re-trigger animation
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          toast.classList.add('show');
          toastTimer = setTimeout(() => toast.classList.remove('show'), 5000);
        });
      });
    });
  }

  /* ── Custom cursor (pointer devices only) ── */
  if (window.matchMedia('(pointer: fine)').matches) {
    const dot = document.createElement('div');
    const ring = document.createElement('div');
    dot.className = 'studio-cursor';
    ring.className = 'studio-cursor-ring';
    document.body.append(dot, ring);

    let mx = window.innerWidth / 2, my = window.innerHeight / 2;
    let rx = mx, ry = my;

    window.addEventListener('mousemove', (e) => {
      mx = e.clientX; my = e.clientY;
      dot.style.left = `${mx}px`;
      dot.style.top  = `${my}px`;
      document.body.classList.add('cursor-ready');
    });

    (function tick() {
      rx += (mx - rx) * 0.13;
      ry += (my - ry) * 0.13;
      ring.style.left = `${rx}px`;
      ring.style.top  = `${ry}px`;
      requestAnimationFrame(tick);
    })();

    const hoverEls = 'a, button, input, select, textarea, .card, .service-card, .media-card, .process-step, .contact-card, .vision-card, .stat';
    document.querySelectorAll(hoverEls).forEach((el) => {
      el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
      el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
    });

    window.addEventListener('mouseleave', () => document.body.classList.remove('cursor-ready'));
    window.addEventListener('mouseenter', () => document.body.classList.add('cursor-ready'));
  }


  function initMediaFallbacks() {
    document.querySelectorAll('.media-card img').forEach((img) => {
      const card = img.closest('.media-card');
      if (!card) return;

      function sync() {
        card.classList.toggle('is-generated-media', img.complete && img.naturalWidth === 0);
      }

      img.addEventListener('load', sync);
      img.addEventListener('error', sync);
      sync();
    });
  }

  function initMissionDeck() {
    const missionData = {
      production: {
        title: 'Production Bay',
        copy: 'Cinematic TVCs, micro-films, product photography and personal brand content built for premium launch moments.'
      },
      growth: {
        title: 'Growth Lab',
        copy: 'SEO, performance campaigns and launch strategy tuned like a live control system.'
      },
      design: {
        title: 'Design Deck',
        copy: 'UI/UX websites, brand systems and interface design with a sharp visual signature.'
      },
      studio: {
        title: 'Studio Core',
        copy: 'Podcast rooms, multi-camera recording, distribution systems and creator infrastructure.'
      }
    };

    const triggers = document.querySelectorAll('[data-zone-trigger]');
    const title = document.querySelector('[data-mission-title]');
    const copy = document.querySelector('[data-mission-copy]');
    const status = document.querySelector('[data-system-status]');
    if (!triggers.length) return;

    function activate(zone) {
      const data = missionData[zone] || missionData.production;
      root.dataset.activeZone = zone;
      if (title) title.textContent = data.title;
      if (copy) copy.textContent = data.copy;
      if (status) status.textContent = `${data.title} armed`;
      triggers.forEach((trigger) => {
        trigger.classList.toggle('is-active', trigger.dataset.zoneTrigger === zone);
      });
    }

    triggers.forEach((trigger) => {
      trigger.addEventListener('mouseenter', () => activate(trigger.dataset.zoneTrigger));
      trigger.addEventListener('focus', () => activate(trigger.dataset.zoneTrigger));
      trigger.addEventListener('click', () => activate(trigger.dataset.zoneTrigger));
      trigger.addEventListener('mousemove', (event) => {
        const rect = trigger.getBoundingClientRect();
        trigger.style.setProperty('--mx', `${event.clientX - rect.left}px`);
        trigger.style.setProperty('--my', `${event.clientY - rect.top}px`);
      });
    });

    activate(root.dataset.activeZone || 'production');
  }
  /* --- Three.js world net + clean parallax --- */
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function initParallax() {
    const targets = [
      ...document.querySelectorAll('.media-card img'),
      ...document.querySelectorAll('.banner, .section-head, .stats-row, .process-grid')
    ];
    if (!targets.length || reduceMotion) return;

    let ticking = false;
    const maxScroll = () => Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

    function update() {
      const scrollRatio = window.scrollY / maxScroll();
      root.style.setProperty('--scroll-ratio', scrollRatio.toFixed(4));

      targets.forEach((el) => {
        const rect = el.getBoundingClientRect();
        const visible = rect.bottom > -120 && rect.top < window.innerHeight + 120;
        if (!visible) return;

        const centerOffset = (rect.top + rect.height / 2 - window.innerHeight / 2) / window.innerHeight;
        const depth = el.matches('img') ? -34 : 18;
        el.style.setProperty('--parallax-y', `${(centerOffset * depth).toFixed(2)}px`);
      });

      ticking = false;
    }

    function requestUpdate() {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }

    update();
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
  }

  function initWorldNet() {
    if (!window.THREE) return;

    const canvas = document.createElement('canvas');
    canvas.className = 'world-net-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.prepend(canvas);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x060412, 0.0038);

    const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 1, 1200);
    camera.position.set(0, 86, 220);

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
    renderer.setSize(window.innerWidth, window.innerHeight);

    const group = new THREE.Group();
    group.rotation.x = -0.18;
    scene.add(group);

    scene.add(new THREE.AmbientLight(0x7b2fff, 0.55));
    const cyanLight = new THREE.PointLight(0x18d8ff, 1.6, 420);
    cyanLight.position.set(90, 90, 90);
    scene.add(cyanLight);
    const pinkLight = new THREE.PointLight(0xff1f7d, 1.3, 420);
    pinkLight.position.set(-110, 42, 80);
    scene.add(pinkLight);

    const floor = new THREE.GridHelper(360, 28, 0x18d8ff, 0x5f2fff);
    floor.material.transparent = true;
    floor.material.opacity = 0.18;
    floor.position.y = -48;
    group.add(floor);

    const core = new THREE.Group();
    group.add(core);

    const coreRing = new THREE.Mesh(
      new THREE.TorusGeometry(34, 1.4, 12, 96),
      new THREE.MeshBasicMaterial({ color: 0x18d8ff, transparent: true, opacity: 0.72 })
    );
    coreRing.rotation.x = Math.PI / 2;
    core.add(coreRing);

    const coreInner = new THREE.Mesh(
      new THREE.IcosahedronGeometry(18, 1),
      new THREE.MeshStandardMaterial({ color: 0xff1f7d, emissive: 0xff1f7d, emissiveIntensity: 0.42, metalness: 0.2, roughness: 0.38, transparent: true, opacity: 0.72 })
    );
    core.add(coreInner);

    const zoneColors = {
      production: 0xff7a1a,
      growth: 0x18d8ff,
      design: 0xff1f7d,
      studio: 0x7b2fff
    };
    const zones = [
      { id: 'production', label: 'PROD', x: -92, z: -26, y: -20 },
      { id: 'growth', label: 'GROW', x: 92, z: -18, y: -14 },
      { id: 'design', label: 'UI', x: -58, z: 82, y: -10 },
      { id: 'studio', label: 'REC', x: 68, z: 78, y: -24 }
    ];

    const zoneMeshes = new Map();
    const beamPositions = [];

    zones.forEach((zone) => {
      const zoneGroup = new THREE.Group();
      zoneGroup.position.set(zone.x, zone.y, zone.z);
      zoneGroup.userData.zone = zone.id;

      const color = zoneColors[zone.id];
      const base = new THREE.Mesh(
        new THREE.CylinderGeometry(18, 22, 9, 6),
        new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.18, metalness: 0.22, roughness: 0.42, transparent: true, opacity: 0.72 })
      );
      zoneGroup.add(base);

      const halo = new THREE.Mesh(
        new THREE.TorusGeometry(25, 0.9, 8, 56),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.48 })
      );
      halo.rotation.x = Math.PI / 2;
      halo.position.y = 8;
      zoneGroup.add(halo);

      const tower = new THREE.Mesh(
        new THREE.BoxGeometry(8, 30, 8),
        new THREE.MeshStandardMaterial({ color: 0xf5eeff, emissive: color, emissiveIntensity: 0.24, transparent: true, opacity: 0.78 })
      );
      tower.position.y = 22;
      zoneGroup.add(tower);

      zoneMeshes.set(zone.id, { group: zoneGroup, halo, tower, base });
      group.add(zoneGroup);

      beamPositions.push(0, 0, 0, zone.x, zone.y + 8, zone.z);
    });

    const beams = new THREE.LineSegments(
      new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(beamPositions, 3)),
      new THREE.LineBasicMaterial({ color: 0x18d8ff, transparent: true, opacity: 0.28 })
    );
    group.add(beams);

    const starPositions = [];
    for (let i = 0; i < 220; i += 1) {
      starPositions.push(
        (Math.random() - 0.5) * 480,
        (Math.random() - 0.5) * 240,
        (Math.random() - 0.5) * 360
      );
    }
    const stars = new THREE.Points(
      new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(starPositions, 3)),
      new THREE.PointsMaterial({ color: 0xf5eeff, size: 1.15, transparent: true, opacity: 0.42, sizeAttenuation: true })
    );
    scene.add(stars);

    const pointer = { x: 0, y: 0 };
    window.addEventListener('mousemove', (event) => {
      pointer.x = (event.clientX / window.innerWidth - 0.5) * 2;
      pointer.y = (event.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });

    function render(time) {
      const t = time * 0.001;
      const activeZone = root.dataset.activeZone || 'production';

      core.rotation.y = t * 0.58;
      core.rotation.z = Math.sin(t * 0.7) * 0.08;
      stars.rotation.y = t * 0.018;

      group.rotation.y += ((pointer.x * 0.12) - group.rotation.y) * 0.035;
      group.rotation.x += ((-0.18 + pointer.y * 0.055) - group.rotation.x) * 0.035;
      group.position.y = Math.sin(t * 0.9) * 3;

      zoneMeshes.forEach((parts, id) => {
        const active = id === activeZone;
        const pulse = active ? 1 + Math.sin(t * 4.6) * 0.1 : 1;
        parts.group.rotation.y += active ? 0.018 : 0.006;
        parts.halo.scale.setScalar(active ? 1.24 * pulse : 1);
        parts.halo.material.opacity = active ? 0.86 : 0.34;
        parts.tower.position.y = 22 + (active ? Math.sin(t * 3.2) * 4 : Math.sin(t + parts.group.position.x) * 1.2);
        parts.base.material.opacity = active ? 0.92 : 0.56;
      });

      renderer.render(scene, camera);
      if (!reduceMotion) requestAnimationFrame(render);
    }

    render(0);
  }

  initMediaFallbacks();
  initMissionDeck();
  initParallax();
  initWorldNet();

})();
/* ============================================================
   Nucleus Consultant — Premium Animation Engine v5
   28 Signature Animations · GPU-composited · Zero jank
   ============================================================ */
(function () {
  document.documentElement.classList.add('js');

  // ── Apply Site Settings (from Admin) ────────────────────────────────────
  function applySiteSettings() {
    let s;
    try { s = JSON.parse(localStorage.getItem('nucleus_site_settings')); } catch(e) {}
    if (!s) return;
    if (s.email) {
      document.querySelectorAll('a[href^="mailto:"]').forEach(a => {
        a.href = 'mailto:' + s.email;
        if (a.textContent.includes('@')) a.textContent = s.email;
      });
    }
    if (s.phone) {
      document.querySelectorAll('a[href^="tel:"]').forEach(a => {
        a.href = 'tel:' + s.phone.replace(/[^0-9+]/g,'');
        if (a.textContent.includes('+91')) a.textContent = s.phone;
      });
    }
    if (s.address) {
      document.querySelectorAll('.info-block .value, .map-card .meta').forEach(el => {
        if (el.textContent.includes('VESU') || el.textContent.includes('SURAT')) {
          if (el.classList.contains('meta')) el.textContent = s.address;
          else if (!el.querySelector('a')) el.innerHTML = s.address.replace(/·/g, '<br/>');
        }
      });
    }
    document.querySelectorAll('a').forEach(a => {
      const txt = a.textContent.trim().toLowerCase();
      if (s.insta && txt === 'instagram') a.href = s.insta;
      if (s.linkedin && txt === 'linkedin') a.href = s.linkedin;
      if (s.twitter && txt === 'twitter') a.href = s.twitter;
    });
    if (s.form) {
      document.querySelectorAll('form').forEach(f => {
        if (f.action.includes('formspree.io')) f.action = s.form;
      });
    }
    if (s.lives) {
      document.querySelectorAll('span[data-counter]').forEach(el => { if(el.dataset.counter == '2400') el.dataset.counter = s.lives; });
    }
    if (s.biz) {
      document.querySelectorAll('span[data-counter]').forEach(el => { if(el.dataset.counter == '180') el.dataset.counter = s.biz; });
    }
    if (s.years) {
      document.querySelectorAll('span[data-counter]').forEach(el => { if(el.dataset.counter == '15') el.dataset.counter = s.years; });
    }
    if (s.lift) {
      document.querySelectorAll('span[data-counter]').forEach(el => { if(el.dataset.counter == '30') el.dataset.counter = s.lift; });
    }
  }

  applySiteSettings();

  // ── #1: Scroll Progress Bar ─────────────────────────────────────────────
  function initScrollProgress() {
    const bar = document.createElement('div');
    bar.className = 'scroll-progress';
    document.body.appendChild(bar);
    let spTicking = false;
    window.addEventListener('scroll', () => {
      if (spTicking) return;
      spTicking = true;
      requestAnimationFrame(() => {
        const h = document.documentElement.scrollHeight - window.innerHeight;
        bar.style.width = h > 0 ? (window.scrollY / h * 100) + '%' : '0%';
        spTicking = false;
      });
    }, { passive: true });
  }

  // ── #5: Cursor-following light glow on dark sections ────────────────────
  function initCursor() {
    if (window.matchMedia('(pointer: coarse)').matches) return;
    const dot = document.createElement('div');
    dot.className = 'cursor-dot';
    document.body.appendChild(dot);

    // Cursor glow for dark sections
    const glow = document.createElement('div');
    glow.className = 'cursor-glow';
    document.body.appendChild(glow);

    let mx = 0, my = 0, dx = 0, dy = 0;
    let gx = 0, gy = 0;

    function moveCursor() {
      dx += (mx - dx) * 0.15;
      dy += (my - dy) * 0.15;
      gx += (mx - gx) * 0.08;
      gy += (my - gy) * 0.08;
      dot.style.transform = `translate(${dx}px, ${dy}px) translate(-50%, -50%)`;
      glow.style.transform = `translate(${gx}px, ${gy}px) translate(-50%, -50%)`;
      requestAnimationFrame(moveCursor);
    }

    document.addEventListener('mousemove', (e) => {
      mx = e.clientX;
      my = e.clientY;
      if (!dot.classList.contains('visible')) dot.classList.add('visible');

      // Show glow only over dark sections
      const el = document.elementFromPoint(e.clientX, e.clientY);
      const inDark = el && el.closest('.dark-section, .hero, .footer');
      glow.classList.toggle('active', !!inDark);
    }, { passive: true });

    document.addEventListener('mouseover', (e) => {
      if (e.target.closest('a, button, .btn, .prog, .card, input, textarea, select')) {
        dot.classList.add('hover');
      }
    }, { passive: true });

    document.addEventListener('mouseout', (e) => {
      if (e.target.closest('a, button, .btn, .prog, .card, input, textarea, select')) {
        dot.classList.remove('hover');
      }
    }, { passive: true });

    document.addEventListener('mouseleave', () => {
      dot.classList.remove('visible');
      glow.classList.remove('active');
    }, { passive: true });

    requestAnimationFrame(moveCursor);
  }

  // ── #14: Nav + #22: Mobile menu stagger ─────────────────────────────────
  function initNav() {
    const nav = document.querySelector('.nav');
    if (!nav) return;

    let navTicking = false;
    window.addEventListener('scroll', () => {
      if (navTicking) return;
      navTicking = true;
      requestAnimationFrame(() => {
        nav.classList.toggle('scrolled', window.scrollY > 32);
        navTicking = false;
      });
    }, { passive: true });
    nav.classList.toggle('scrolled', window.scrollY > 32);

    const burger = nav.querySelector('.nav-burger');
    const links = nav.querySelector('.nav-links');
    if (burger && links) {
      burger.addEventListener('click', () => {
        links.classList.toggle('open');
        burger.classList.toggle('active');
        // #22: Stagger mobile links
        if (links.classList.contains('open')) {
          links.querySelectorAll('a').forEach((a, i) => {
            a.style.transitionDelay = `${i * 60}ms`;
            a.style.opacity = '0';
            a.style.transform = 'translateY(20px)';
            requestAnimationFrame(() => {
              requestAnimationFrame(() => {
                a.style.opacity = '1';
                a.style.transform = 'none';
              });
            });
          });
        }
      });
    }

    // Active link
    const path = location.pathname.split('/').pop() || 'index.html';
    nav.querySelectorAll('.nav-links a').forEach(a => {
      const href = a.getAttribute('href');
      if (href === path || (path === '' && href === 'index.html')) {
        a.classList.add('active');
      }
    });
  }

  // ── #6: Reveal on Scroll + #28: Stagger bullet points ──────────────────
  function initReveals() {
    const selectors = '.reveal, .reveal-left, .reveal-right, .reveal-scale, [data-stagger], .split-line, .stagger-list';
    const els = document.querySelectorAll(selectors);
    if (!els.length) return;

    // Stagger child delays
    document.querySelectorAll('[data-stagger]').forEach(parent => {
      const delay = parseInt(parent.dataset.stagger, 10) || 80;
      Array.from(parent.children).forEach((child, i) => {
        child.style.transitionDelay = `${i * delay}ms`;
      });
    });

    // #28: Pain mirror bullet points appear one by one
    document.querySelectorAll('.stagger-list').forEach(list => {
      const items = list.querySelectorAll('li');
      items.forEach((li, i) => {
        li.style.opacity = '0';
        li.style.transform = 'translateX(-20px)';
        li.style.transition = `opacity 0.5s ease ${i * 150}ms, transform 0.5s ease ${i * 150}ms`;
      });
    });

    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('in');

          // Trigger stagger-list items
          if (e.target.classList.contains('stagger-list')) {
            e.target.querySelectorAll('li').forEach(li => {
              li.style.opacity = '1';
              li.style.transform = 'none';
            });
          }

          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.01, rootMargin: '0px 0px -80px 0px' });

    els.forEach(el => io.observe(el));
  }

  // ── #7: Counter number count-up ─────────────────────────────────────────
  function initCounters() {
    const counters = document.querySelectorAll('[data-counter]');
    if (!counters.length) return;

    const cio = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const el = e.target;
        const target = parseFloat(el.dataset.counter);
        const dur = parseInt(el.dataset.dur || '2000', 10);
        const decimals = parseInt(el.dataset.decimals || '0', 10);
        const suffix = el.dataset.suffix || '';
        const prefix = el.dataset.prefix || '';
        const start = performance.now();

        const tick = t => {
          const p = Math.min(1, (t - start) / dur);
          const eased = 1 - Math.pow(1 - p, 4);
          el.textContent = prefix + (target * eased).toFixed(decimals) + suffix;
          if (p < 1) requestAnimationFrame(tick);
        };

        requestAnimationFrame(tick);
        cio.unobserve(el);
      });
    }, { threshold: 0.5 });

    counters.forEach(c => cio.observe(c));
  }

  // ── #8: Progress bar fill on journey stages ─────────────────────────────
  function initProgressBars() {
    const bars = document.querySelectorAll('[data-progress]');
    if (!bars.length) return;

    const pio = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const target = parseInt(e.target.dataset.progress, 10) || 100;
        e.target.querySelector('.progress-fill').style.width = target + '%';
        pio.unobserve(e.target);
      });
    }, { threshold: 0.3 });

    bars.forEach(b => pio.observe(b));
  }

  // ── #9: Left-border grow on service cards ───────────────────────────────
  function initBorderGrow() {
    const cards = document.querySelectorAll('.service-row, .card');
    if (!cards.length) return;

    const bio = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('border-grown');
          bio.unobserve(e.target);
        }
      });
    }, { threshold: 0.2 });

    cards.forEach(c => bio.observe(c));
  }

  // ── #10: Timeline draw connecting stages ────────────────────────────────
  function initTimelineDraw() {
    const timeline = document.querySelector('.journey-timeline');
    if (!timeline) return;

    const tio = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          timeline.classList.add('drawn');
          tio.unobserve(e.target);
        }
      });
    }, { threshold: 0.15 });

    tio.observe(timeline);
  }

  // ── #11: Parallax (RAF-throttled) ───────────────────────────────────────
  function initParallax() {
    const items = document.querySelectorAll('[data-parallax]');
    if (!items.length) return;

    let pTicking = false;
    window.addEventListener('scroll', () => {
      if (pTicking) return;
      pTicking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        items.forEach(el => {
          const f = parseFloat(el.dataset.parallax) || 0.1;
          el.style.transform = `translate3d(0, ${y * f}px, 0)`;
        });
        pTicking = false;
      });
    }, { passive: true });
  }

  // ── #1: Hero Title Staggered Reveal ─────────────────────────────────────
  function initHero() {
    const heroTitle = document.getElementById('heroTitle');
    if (!heroTitle) return;
    setTimeout(() => heroTitle.classList.add('in'), 120);

    // #2: Rotating sunburst SVG
    const sunburst = document.querySelector('.hero-sunburst');
    if (sunburst) sunburst.classList.add('spinning');

    // #3: Floating golden orbs
    initFloatingOrbs();

    // #4: Grid line draw-on
    const heroGrid = document.querySelector('.hero-grid');
    if (heroGrid) {
      setTimeout(() => heroGrid.classList.add('drawn'), 300);
    }
  }

  // ── #3: Floating golden orbs ────────────────────────────────────────────
  function initFloatingOrbs() {
    const hero = document.querySelector('.hero');
    if (!hero) return;

    const orbContainer = document.createElement('div');
    orbContainer.className = 'orb-field';
    orbContainer.setAttribute('aria-hidden', 'true');

    for (let i = 0; i < 6; i++) {
      const orb = document.createElement('div');
      orb.className = 'golden-orb';
      orb.style.setProperty('--size', (Math.random() * 40 + 10) + 'px');
      orb.style.setProperty('--x', (Math.random() * 100) + '%');
      orb.style.setProperty('--y', (Math.random() * 100) + '%');
      orb.style.setProperty('--delay', (Math.random() * 5) + 's');
      orb.style.setProperty('--dur', (Math.random() * 8 + 8) + 's');
      orbContainer.appendChild(orb);
    }

    hero.appendChild(orbContainer);
  }

  // ── #19: Dot particle field ─────────────────────────────────────────────
  function initParticles() {
    const hero = document.querySelector('.hero');
    if (!hero) return;

    const canvas = document.createElement('canvas');
    canvas.className = 'particle-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    hero.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    let W, H, particles = [];

    function resize() {
      W = canvas.width = hero.offsetWidth;
      H = canvas.height = hero.offsetHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    for (let i = 0; i < 50; i++) {
      particles.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: Math.random() * 1.5 + 0.5,
        dx: (Math.random() - 0.5) * 0.3,
        dy: (Math.random() - 0.5) * 0.3,
        o: Math.random() * 0.4 + 0.1
      });
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      particles.forEach(p => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(240, 192, 64, ${p.o})`;
        ctx.fill();
        p.x += p.dx;
        p.y += p.dy;
        if (p.x < 0 || p.x > W) p.dx *= -1;
        if (p.y < 0 || p.y > H) p.dy *= -1;
      });
      requestAnimationFrame(draw);
    }
    draw();
  }

  // ── #18: Diagonal light ray sweep on dark sections ──────────────────────
  function initLightRays() {
    document.querySelectorAll('.dark-section').forEach(section => {
      if (section.querySelector('.light-ray')) return;
      const ray = document.createElement('div');
      ray.className = 'light-ray';
      ray.setAttribute('aria-hidden', 'true');
      section.appendChild(ray);
    });
  }

  // ── #20: Gold gradient wave behind final CTA ────────────────────────────
  function initGoldWave() {
    const cta = document.querySelector('.final-cta');
    if (!cta) return;
    const wave = document.createElement('div');
    wave.className = 'gold-wave';
    wave.setAttribute('aria-hidden', 'true');
    cta.insertBefore(wave, cta.firstChild);
  }

  // ── #25: Typewriter effect for philosophy quote ─────────────────────────
  function initTypewriter() {
    const els = document.querySelectorAll('[data-typewriter]');
    if (!els.length) return;

    const twio = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const el = e.target;
        const text = el.dataset.typewriter || el.textContent;
        el.textContent = '';
        el.style.visibility = 'visible';
        let i = 0;
        const speed = parseInt(el.dataset.typewriterSpeed || '30', 10);

        function type() {
          if (i < text.length) {
            el.textContent += text.charAt(i);
            i++;
            setTimeout(type, speed);
          }
        }
        type();
        twio.unobserve(el);
      });
    }, { threshold: 0.3 });

    els.forEach(el => twio.observe(el));
  }

  // ── #26: Transformation journey stages light up on scroll ───────────────
  function initJourneyStages() {
    const stages = document.querySelectorAll('.journey-stage');
    if (!stages.length) return;

    const jio = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('stage-active');
          jio.unobserve(e.target);
        }
      });
    }, { threshold: 0.4 });

    stages.forEach(s => jio.observe(s));
  }

  // ── #27: Logo sunburst arc draw on page load ────────────────────────────
  function initLogoArcDraw() {
    const arc = document.querySelector('.logo-arc-draw');
    if (!arc) return;
    setTimeout(() => arc.classList.add('drawn'), 500);
  }

  // ── Word Cycler ─────────────────────────────────────────────────────────
  function initCycler() {
    document.querySelectorAll('.word-cycle').forEach(el => {
      const words = el.dataset.words ? JSON.parse(el.dataset.words) : [];
      if (!words.length) return;
      let i = 0;
      el.textContent = words[0];
      el.style.transition = 'opacity .35s, transform .35s';

      setInterval(() => {
        i = (i + 1) % words.length;
        el.style.opacity = '0';
        el.style.transform = 'translateY(8px)';
        setTimeout(() => {
          el.textContent = words[i];
          el.style.opacity = '';
          el.style.transform = '';
        }, 350);
      }, 3000);
    });
  }

  // ── #21: Page Transitions ───────────────────────────────────────────────
  function initPageTransitions() {
    document.addEventListener('click', (e) => {
      const link = e.target.closest('a');
      if (!link) return;
      const href = link.getAttribute('href');
      if (href && !href.startsWith('http') && !href.startsWith('#') && !href.startsWith('mailto') && !href.startsWith('tel') && link.target !== '_blank') {
        e.preventDefault();
        document.body.classList.add('page-loading');
        setTimeout(() => { window.location.href = href; }, 350);
      }
    });
  }

  // ── Marquee Duplication ─────────────────────────────────────────────────
  function initMarquee() {
    document.querySelectorAll('.marquee-track').forEach(track => {
      if (track.children.length < 12) {
        const items = Array.from(track.children);
        items.forEach(item => {
          const clone = item.cloneNode(true);
          track.appendChild(clone);
        });
      }
    });
  }

  // ── #16: Icon rotate/pulse on service card hover ────────────────────────
  function initIconHover() {
    document.querySelectorAll('.service-icon, .card-icon').forEach(icon => {
      const parent = icon.closest('.service-row, .card, .prog');
      if (!parent) return;
      parent.addEventListener('mouseenter', () => icon.classList.add('icon-hovered'));
      parent.addEventListener('mouseleave', () => icon.classList.remove('icon-hovered'));
    });
  }

  // ── Init All ────────────────────────────────────────────────────────────
  function initAll() {
    initScrollProgress();
    initCursor();
    initNav();
    initReveals();
    initCounters();
    initProgressBars();
    initBorderGrow();
    initTimelineDraw();
    initParallax();
    initHero();
    initParticles();
    initLightRays();
    initGoldWave();
    initTypewriter();
    initJourneyStages();
    initLogoArcDraw();
    initCycler();
    initPageTransitions();
    initMarquee();
    initIconHover();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }
})();

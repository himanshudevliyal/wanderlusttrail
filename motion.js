/* Scroll animation shared by index.html and index-2.html. Skipped when the visitor asks for less motion. */
if (window.gsap && window.ScrollTrigger && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    gsap.registerPlugin(ScrollTrigger);
    const all = (s, root = document) => [...root.querySelectorAll(s)];

    // Headings: letters slide in one after another
    function splitLetters(node) {
        [...node.childNodes].forEach((child) => {
            if (child.nodeType !== Node.TEXT_NODE) return splitLetters(child);
            const parts = child.textContent.split(/(\s+)/).filter(Boolean).map((part) => {
                if (!part.trim()) return ' ';
                const word = Object.assign(document.createElement('span'), { className: 'fx-word' });
                word.append(...[...part].map((c) => Object.assign(document.createElement('span'), { className: 'fx-letter', textContent: c })));
                return word;
            });
            child.replaceWith(...parts);
        });
    }
    all('main h2').filter((h) => !h.closest('.hero, .isles, .cinema, .banner')).forEach((h) => {
        h.setAttribute('aria-label', h.textContent.replace(/\s+/g, ' ').trim());
        splitLetters(h);
        [...h.children].forEach((el) => el.setAttribute('aria-hidden', 'true'));
        gsap.from(all('.fx-letter', h), {
            x: 36, opacity: 0, duration: .7, stagger: .022, ease: 'power2.out',
            scrollTrigger: { trigger: h, start: 'top 88%', once: true },
        });
    });

    // Card groups: each card rises after the one before it
    all('.regions__list, .places__grid, .trending__grid, .deals__grid, .steps__list, .arches, .packs, .notes, .reasons').forEach((group) => {
        gsap.from(group.children, {
            y: 90, opacity: 0, duration: .9, stagger: .12, ease: 'power3.out', clearProps: 'transform,opacity',
            scrollTrigger: { trigger: group, start: 'top 88%', once: true },
        });
    });

    // Plane crossing a section: climbs from the bottom left to the top right of what is on screen,
    // leaving vapour that drifts, spreads and fades
    const puffShapes = [0, 1, 2].map(() => { // soft cloud shapes, drawn once and reused for every puff
        const shape = Object.assign(document.createElement('canvas'), { width: 128, height: 128 });
        const ink = shape.getContext('2d');
        for (let i = 0; i < 16; i++) {
            const angle = Math.random() * Math.PI * 2;
            const off = Math.random() * 30;
            const x = 64 + Math.cos(angle) * off;
            const y = 64 + Math.sin(angle) * off * .7;
            const r = 14 + Math.random() * 18;
            const glow = ink.createRadialGradient(x, y, 0, x, y, r);
            const tone = y > 66 ? '176,200,214' : '214,229,237'; // darker underneath, like a real cloud
            glow.addColorStop(0, `rgba(${tone},.5)`);
            glow.addColorStop(1, `rgba(${tone},0)`);
            ink.fillStyle = glow;
            ink.fillRect(0, 0, 128, 128);
        }
        return shape;
    });
    all('[data-flyby]').forEach((section) => {
        const sky = Object.assign(document.createElement('div'), { className: 'flyby' });
        const trail = document.createElement('canvas');
        const plane = Object.assign(document.createElement('img'), { src: 'assets/images/plane-climb.webp', alt: '', width: 800, height: 600 });
        sky.setAttribute('aria-hidden', 'true');
        sky.append(trail, plane);
        section.append(sky);
        const ink = trail.getContext('2d');
        const TILT = 24; // degrees the plane already climbs in the picture
        let puffs = [];
        let flight, wait, last;

        function drawTrail(time, delta) {
            const dt = Math.min(delta, 50) / 1000;
            ink.clearRect(0, 0, trail.width, trail.height);
            puffs = puffs.filter((p) => (p.age += dt) < p.life);
            puffs.forEach((p) => {
                const k = p.age / p.life;
                const size = p.size * (1 + 2.6 * Math.sqrt(k));
                ink.globalAlpha = Math.min(1, p.age * 6) * (1 - k) ** 1.4 * .8;
                ink.drawImage(puffShapes[p.shape], p.x + p.vx * p.age - size / 2, p.y + p.vy * p.age - size / 2, size, size);
            });
        }
        function stop() {
            flight?.kill();
            wait?.kill();
            gsap.ticker.remove(drawTrail);
            puffs = [];
            ink.clearRect(0, 0, trail.width, trail.height);
            gsap.set(plane, { autoAlpha: 0 });
        }
        function launch() {
            stop();
            const box = section.getBoundingClientRect();
            const top = Math.max(0, -box.top);
            const bottom = Math.min(box.height, innerHeight - box.top);
            const w = sky.offsetWidth;
            const size = plane.offsetWidth;
            trail.width = w;
            trail.height = bottom - top;
            trail.style.top = `${top}px`;
            const from = { x: -size * .6, y: bottom - size * .3 };
            const run = w + size * 1.2;
            const rise = Math.min(bottom - top, run * .8);
            const at = (t) => [from.x + run * t, from.y - rise * (t * .7 + t * t * .3)]; // the climb gets a little steeper
            last = null;
            const state = { t: 0 };
            const draw = () => {
                const [x, y] = at(state.t);
                const [x2, y2] = at(state.t + .01);
                const angle = Math.atan2(y - y2, x2 - x);
                const scale = .85 + state.t * .3;
                gsap.set(plane, { x, y: y + Math.sin(state.t * 14) * 3, xPercent: -50, yPercent: -50, scale, rotation: TILT - angle * 180 / Math.PI + Math.sin(state.t * 9) * 1.2 });
                // two streams from behind the wings; one puff every few pixels keeps them unbroken
                const gap = size * .055;
                last ??= { x, y };
                const far = Math.hypot(x - last.x, y - last.y);
                for (let d = gap; d <= far; d += gap) {
                    const px = last.x + (x - last.x) * d / far;
                    const py = last.y + (y - last.y) * d / far;
                    [-1, 1].forEach((side) => puffs.push({
                        x: px - Math.cos(angle) * size * .36 * scale + Math.sin(angle) * side * size * .07 + (Math.random() - .5) * 4,
                        y: py - top + Math.sin(angle) * size * .36 * scale + Math.cos(angle) * side * size * .07 + (Math.random() - .5) * 4,
                        vx: -6 - Math.random() * 8, vy: (Math.random() - .35) * 9,
                        size: size * (.1 + Math.random() * .06), age: 0, life: 2.6 + Math.random() * 1.6, shape: Math.floor(Math.random() * 3),
                    }));
                }
                if (far >= gap) last = { x: x - (x - last.x) / far * (far % gap), y: y - (y - last.y) / far * (far % gap) };
            };
            draw();
            gsap.set(plane, { autoAlpha: 1 });
            gsap.ticker.add(drawTrail);
            flight = gsap.to(state, { t: 1, duration: innerWidth > 700 ? 7 : 5, ease: 'none', onUpdate: draw, onComplete: () => {
                wait = gsap.delayedCall(4.5, () => { // let the vapour clear, then rest before the next flight
                    stop();
                    wait = gsap.delayedCall(5, launch);
                });
            } });
        }
        gsap.set(plane, { autoAlpha: 0 });
        ScrollTrigger.create({ // flies only while the section fills a good part of the screen
            trigger: section, start: 'top 45%', end: 'bottom 40%',
            onToggle: ({ isActive }) => { if (isActive) { wait?.kill(); if (!flight?.isActive()) wait = gsap.delayedCall(.4, launch); } },
        });
        ScrollTrigger.create({ trigger: section, start: 'top bottom', end: 'bottom top', onToggle: ({ isActive }) => { if (!isActive) stop(); } });
    });

    // Footer: starts tucked under the form section and slides out as the form moves up
    const footer = document.querySelector('.footer');
    const shown = () => Math.min(innerHeight, footer.offsetHeight);
    gsap.fromTo(footer, { y: () => -shown() * .55 }, {
        y: 0, ease: 'none',
        scrollTrigger: { trigger: '.enquiry', start: 'bottom bottom', end: () => `+=${shown() - 40}`, scrub: true, invalidateOnRefresh: true },
    });

    // Clouds drift sideways with the scroll
    all('.cloud').forEach((cloud) => gsap.fromTo(cloud, { xPercent: cloud.dataset.from || 25 }, {
        xPercent: -(cloud.dataset.from || 25), ease: 'none',
        scrollTrigger: { trigger: cloud.parentElement, start: 'top bottom', end: 'bottom top', scrub: 1 },
    }));
}

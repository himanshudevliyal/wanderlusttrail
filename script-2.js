/* index-2.html: header, search, forms and page motion. Shared scroll effects are in motion.js */
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Header and menus ---------- */
const regions = $('.nav__toggle');
const burger = $('.header__burger');
function setRegions(open) {
    regions.setAttribute('aria-expanded', open);
    $('#regions').hidden = !open;
}
function setNav(open) {
    burger.setAttribute('aria-expanded', open);
    $('#nav').classList.toggle('is-open', open);
    if (!open) setRegions(false);
}
// See-through at the top of the page; slides away while scrolling down and returns as a white bar on a small scroll up
const header = $('.header');
let lastY = scrollY;
let turnY = scrollY; // where the scroll last changed direction
let goingDown = false;
function showHeader(show) {
    header.classList.toggle('is-away', !show);
    if (show) header.classList.toggle('is-top', scrollY < 120);
}
showHeader(true);
addEventListener('scroll', () => {
    const y = Math.max(0, scrollY);
    if (y === lastY) return;
    if (y > lastY !== goingDown) { goingDown = !goingDown; turnY = lastY; }
    lastY = y;
    if (y < 120 || (!goingDown && turnY - y > 8)) showHeader(true);
    else if (goingDown && y - turnY > 60 && !$('#nav').classList.contains('is-open')) { setRegions(false); showHeader(false); }
}, { passive: true });
header.addEventListener('focusin', () => showHeader(true)); // reachable by keyboard
regions.addEventListener('click', () => setRegions($('#regions').hidden));
burger.addEventListener('click', () => setNav(burger.getAttribute('aria-expanded') !== 'true'));
$$('#nav a').forEach((a) => a.addEventListener('click', () => setNav(false)));
document.addEventListener('click', (e) => {
    if (!e.target.closest('.nav__group')) setRegions(false);
    if (!e.target.closest('.header')) setNav(false);
});
document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!$('#regions').hidden) { setRegions(false); regions.focus(); }
    else if (burger.getAttribute('aria-expanded') === 'true') { setNav(false); burger.focus(); }
});

/* ---------- Search: the list is read from the page ---------- */
const search = $('.search');
const searchInput = $('.search input');
const searchItems = [
    ...$$('.pack a').map((a) => [a, $('strong', a).textContent, `Package, ${$('.pack__meta', a).lastElementChild.textContent}, ${$('.pack__price', a).textContent.toLowerCase()}`]),
    ...$$('.tile').map((a) => [a, $('.tile__name', a).textContent.trim(), 'Destination']),
    ...$$('.arches a, #regions a').map((a) => [a, a.textContent.trim(), 'Region']),
].map(([a, title, note]) => ({
    href: a.href, title, note, img: $('img', a)?.getAttribute('src'),
    text: ` ${title} ${a.textContent} ${a.pathname}`.toLowerCase().replace(/[^a-z0-9]+/g, ' '),
}));
function showResults() {
    const words = searchInput.value.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
    const seen = new Set();
    const found = searchItems.filter((item) => {
        const key = item.title + item.note;
        if (seen.has(key) || !words.every((word) => item.text.includes(` ${word}`))) return false;
        return seen.add(key);
    }).slice(0, words.length ? 12 : 5);
    $('.search__status').textContent = !words.length ? 'Popular packages'
        : found.length ? `${found.length} ${found.length === 1 ? 'result' : 'results'}`
        : 'Nothing found. Try a country or region, or send us an enquiry.';
    $('.search__results').replaceChildren(...found.map((item) => {
        const li = document.createElement('li');
        const a = Object.assign(document.createElement('a'), { href: item.href });
        if (item.img) a.append(Object.assign(document.createElement('img'), { src: item.img, alt: '' }));
        const box = document.createElement('span');
        box.append(Object.assign(document.createElement('b'), { textContent: item.title }), Object.assign(document.createElement('span'), { textContent: item.note }));
        a.append(box);
        li.append(a);
        return li;
    }));
}
$('.header__search').addEventListener('click', () => {
    setNav(false);
    searchInput.value = '';
    showResults();
    search.showModal();
    searchInput.focus();
});
searchInput.addEventListener('input', showResults);
$('.search__bar').addEventListener('submit', (e) => {
    e.preventDefault();
    if (searchInput.value.trim()) $('.search__results a')?.click();
});
$('.search__close').addEventListener('click', () => search.close());
search.addEventListener('click', (e) => { if (e.target === search) search.close(); });

/* ---------- Forms: no backend yet, so each opens a filled-in email ---------- */
[['.planner', 'Trip plan'], ['.enquiry__form', 'Trip enquiry'], ['.newsletter', 'Newsletter sign-up']].forEach(([form, subject]) => {
    $(form).addEventListener('submit', (e) => {
        e.preventDefault();
        const lines = [...new FormData(e.target)].filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`);
        location.href = `mailto:sales@wanderlusttrail.co.in?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`;
    });
});
const now = new Date();
for (let i = 0; i < 12; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
    $('#month').add(new Option(d.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })));
}
$('#year').textContent = now.getFullYear();

/* ---------- Mobile bar: hidden while a form is on screen ---------- */
const formsInView = new Set();
const formWatcher = new IntersectionObserver((entries) => {
    entries.forEach((e) => formsInView[e.isIntersecting ? 'add' : 'delete'](e.target));
    $('.mobile-bar').classList.toggle('is-hidden', formsInView.size > 0);
});
[$('.intro__slides'), $('.planner'), $('.enquiry__form')].forEach((el) => formWatcher.observe(el));

/* ---------- Hero slides: the next photo wipes in from the right behind a bank of mist ---------- */
const hero = $('.intro');
const slides = $$('.intro__slide');
const stops = $$('.intro__rail li');
let slide = 0;
let turning = false;
function showSlide(next) {
    if (turning || next === slide) return;
    const [from, to] = [slides[slide], slides[next]];
    slide = next;
    stops.forEach((li, i) => {
        li.classList.toggle('is-active', i === next);
        $('button', li).setAttribute('aria-pressed', i === next);
    });
    to.classList.add('is-active');
    if (!window.gsap || calm) { from.classList.remove('is-active'); return; }
    turning = true;
    const wipe = { p: 0 };
    gsap.set(to, { zIndex: 2 });
    gsap.set(from, { zIndex: 1 });
    const draw = () => {
        const mask = `linear-gradient(to left, #000 ${wipe.p * 135 - 35}%, transparent ${wipe.p * 135}%)`;
        to.style.webkitMaskImage = mask;
        to.style.maskImage = mask;
    };
    draw();
    gsap.timeline({ onComplete: () => {
        from.classList.remove('is-active');
        to.style.webkitMaskImage = to.style.maskImage = '';
        turning = false;
    } })
        .to(wipe, { p: 1, duration: 1.4, ease: 'power2.inOut', onUpdate: draw })
        .fromTo('.intro__mist', { left: '118%' }, { left: '-18%', duration: 1.4, ease: 'power2.inOut' }, 0)
        .fromTo('.intro__mist', { opacity: 0 }, { opacity: 1, duration: .7, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 0)
        .fromTo($('img', to), { scale: 1.16, xPercent: 2 }, { scale: 1.04, xPercent: 0, duration: 1.6, ease: 'power2.out' }, 0)
        .to($('img', from), { xPercent: -2, duration: 1.4, ease: 'power2.inOut' }, 0)
        .fromTo($$('.intro__title span span', to), { yPercent: 105 }, { yPercent: 0, duration: 1, stagger: .08, ease: 'power3.out' }, .35);
}
stops.forEach((li, i) => $('button', li).addEventListener('click', () => { showSlide(i); rest(); }));
let slideTimer;
let heroSeen = true;
function rest() { // changes by itself every 6 seconds, but not while someone points at it, tabs into it or has scrolled past
    clearInterval(slideTimer);
    if (!calm) slideTimer = setInterval(() => {
        if (heroSeen && !document.hidden && !hero.matches(':has(.intro__rail:hover, .intro__planner:hover, :focus-visible, select:focus)')) showSlide((slide + 1) % slides.length);
    }, 6000);
}
new IntersectionObserver(([e]) => { heroSeen = e.isIntersecting; }, { threshold: .4 }).observe(hero);
addEventListener('load', () => { $$('img', hero).forEach((img) => { img.loading = 'eager'; }); rest(); });

/* ---------- Package filter ---------- */
const packs = $$('.pack');
$$('.picks__tabs button').forEach((tab, i, tabs) => tab.addEventListener('click', () => {
    tabs.forEach((t) => t.setAttribute('aria-pressed', t === tab));
    packs.forEach((p) => { p.hidden = tab.dataset.show !== 'all' && !p.dataset.tags.split(' ').includes(tab.dataset.show); });
    if (window.gsap && !calm) gsap.fromTo(packs.filter((p) => !p.hidden), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .5, stagger: .07, ease: 'power3.out', overwrite: true, clearProps: 'transform,opacity' });
    window.ScrollTrigger?.refresh(); // the page height changed
}));

/* ---------- Reviews ---------- */
new Swiper('.praise__slider', {
    effect: 'fade',
    fadeEffect: { crossFade: true },
    speed: calm ? 0 : 500,
    rewind: true,
    navigation: { prevEl: '.praise__prev', nextEl: '.praise__next' },
});

/* ---------- Motion ---------- */
if (window.gsap && window.ScrollTrigger && !calm) {
    gsap.registerPlugin(ScrollTrigger);
    if (window.Lenis) {
        const lenis = new Lenis({ lerp: .075, // lower is smoother and slower
            wheelMultiplier: .9, anchors: true, prevent: (el) => (el.id === 'nav' && el.classList.contains('is-open')) || el.classList.contains('search') });
        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add((time) => lenis.raf(time * 1000));
        gsap.ticker.lagSmoothing(0);
    }

    // Hero: title and round photos arrive; on scroll the photo stays back while the clouds rise over it
    gsap.from($$('.intro__title span span', slides[0]), { yPercent: 105, duration: 1.2, stagger: .1, delay: .15, ease: 'power3.out' });
    gsap.from('.intro__rail button', { scale: 0, duration: .9, stagger: .14, delay: .45, ease: 'back.out(1.6)', clearProps: 'scale' });
    gsap.from('.intro__planner', { y: 50, opacity: 0, duration: 1, delay: .7, ease: 'power3.out' });
    gsap.from('.intro__clouds', { yPercent: 35, opacity: 0, duration: 1.8, ease: 'power3.out' });
    const leaving = { trigger: hero, start: 'top top', end: 'bottom top', scrub: true };
    gsap.to('.intro__slides', { yPercent: 38, ease: 'none', scrollTrigger: leaving });
    gsap.fromTo('.intro__clouds', { scale: 1 }, { scale: 1.35, transformOrigin: '50% 100%', ease: 'none', immediateRender: false, scrollTrigger: leaving });
    gsap.fromTo('.intro__rail', { opacity: 1 }, { opacity: 0, ease: 'none', immediateRender: false, scrollTrigger: { trigger: hero, start: 'top top', end: '45% top', scrub: true } });

    $$('[data-parallax] img').forEach((img) => gsap.fromTo(img, { yPercent: -7, scale: 1.16 }, {
        yPercent: 7, scale: 1.16, ease: 'none',
        scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
    }));

    // Leads and buttons follow their heading
    $$('.showcase__copy > :not(h2), .partner__copy > :not(h2), .offer__copy > :not(h2), .picks__tabs, .badges, .praise__box, .enquiry__form').forEach((el) => gsap.from(el, {
        y: 40, opacity: 0, duration: .9, ease: 'power3.out', clearProps: 'transform', scrollTrigger: { trigger: el, start: 'top 90%', once: true },
    }));

    // Planning cards and photo
    gsap.from('.ease__card', { y: 120, opacity: 0, duration: .9, stagger: .18, ease: 'power3.out', clearProps: 'transform', scrollTrigger: { trigger: '.ease__cards', start: 'top 85%', once: true } });
    gsap.from('.ease__photo', { clipPath: 'inset(100% 0% 0% 0% round 1.5rem)', duration: 1.2, ease: 'power3.inOut', clearProps: 'clipPath', scrollTrigger: { trigger: '.ease__cards', start: 'top 85%', once: true } });

    // Prints are dealt onto the table
    $$('.partner__photos').forEach((group) => gsap.from($$('.snap', group), {
        x: -120, y: 60, rotation: -25, opacity: 0, duration: 1, stagger: .18, ease: 'power3.out', scrollTrigger: { trigger: group, start: 'top 75%', once: true },
    }));
    gsap.from('.offer__brush', { clipPath: 'inset(0% 100% 0% 0%)', duration: 1.4, ease: 'power2.inOut', clearProps: 'clipPath', scrollTrigger: { trigger: '.offer', start: 'top 65%', once: true } });
    gsap.from('.trust__photo', { clipPath: 'inset(100% -2rem 0% 0%)', duration: 1.3, ease: 'power3.inOut', clearProps: 'clipPath', scrollTrigger: { trigger: '.trust__photo', start: 'top 75%', once: true } });
    gsap.from('.trust__photo b', { textContent: 0, snap: { textContent: 1 }, duration: 1.6, delay: .8, ease: 'power1.out', scrollTrigger: { trigger: '.trust__photo', start: 'top 75%', once: true } });

    // Rows and the destination panel move sideways with the scroll
    gsap.matchMedia().add('(min-width: 961px)', () => {
        const track = $('.showcase__track');
        gsap.to(track, { x: () => -Math.max(0, track.scrollWidth - track.parentElement.clientWidth + 20), ease: 'none', scrollTrigger: { trigger: '.showcase', start: 'top 35%', end: 'bottom 65%', scrub: 1, invalidateOnRefresh: true } });
        $$('.has-doodle > .doodle').forEach((img) => gsap.fromTo(img, { y: 24 }, { y: -16, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));
    });
    $$('.reel__row').forEach((row, i) => {
        const far = () => -Math.min(row.scrollWidth - innerWidth, innerWidth * .6);
        gsap.fromTo(row, { x: i ? far : 0 }, { x: i ? 0 : far, ease: 'none', scrollTrigger: { trigger: '.reel', start: 'top bottom', end: 'bottom top', scrub: 1, invalidateOnRefresh: true } });
    });
    addEventListener('load', () => ScrollTrigger.refresh());
}

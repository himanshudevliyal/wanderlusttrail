/* Shared by every page except the home page: header, menus, search, smooth scrolling and forms. Loads before trip.js and trips.js. */
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const trip = document.body.dataset; // on a trip page: name, picture and search words of that trip
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Header and menus: same behaviour as script.js ---------- */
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
header.addEventListener('focusin', () => showHeader(true));
regions.addEventListener('click', () => setRegions($('#regions').hidden));
burger.addEventListener('click', () => setNav(burger.getAttribute('aria-expanded') !== 'true'));
// Destinations menu: the large photo follows the link under the pointer or the keyboard
$$('.nav__region').forEach((a) => ['pointerenter', 'focus'].forEach((type) => a.addEventListener(type, () => {
    $('.nav__region.is-shown').classList.remove('is-shown');
    a.classList.add('is-shown');
})));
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

/* ---------- Search: packages and regions found on this page ---------- */
const search = $('.search');
const searchInput = $('.search input');
const searchItems = [
    ...(trip.trip ? [{ href: location.pathname, title: trip.trip, note: 'Package, this page', img: trip.img, words: trip.words }] : []),
    ...$$('.tour a').map((a) => ({ href: a.href, title: $('strong', a).textContent, note: `Package, ${$('.tour__meta', a).firstElementChild.textContent}, ${$('.tour__foot span', a).textContent.replace('From', 'from')}`, img: $('img', a).getAttribute('src'), words: a.textContent })),
    ...$$('.dir li a').map((a) => ({ href: a.href, title: $('b', a).textContent, note: `Package, ${$('span', a).textContent}`, words: $('summary b', a.closest('.dir__row')).textContent })),
    ...(typeof POSTS === 'undefined' ? [] : POSTS).map((p) => ({ href: `blog-post.html?post=${p.slug}`, title: p.title, note: `Article, ${p.topic}`, img: `assets/images/${p.img}`, words: p.text })),
    ...$$('.nav__region').map((a) => ({ href: a.href, title: $('b', a).textContent, note: 'Region', img: $('img', a).getAttribute('src'), words: $('small', a).textContent })),
].map((item) => ({ ...item, text: ` ${item.title} ${item.words}`.toLowerCase().replace(/[^a-z0-9]+/g, ' ') }));
function showResults() {
    const words = searchInput.value.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
    const found = searchItems.filter((item) => words.every((word) => item.text.includes(` ${word}`))).slice(0, words.length ? 12 : 5);
    $('.search__status').textContent = !words.length ? (typeof POSTS === 'undefined' ? 'Popular packages' : 'From the journal')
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

/* ---------- Smooth scrolling, on GSAP's clock ---------- */
let lenis;
if (window.gsap && window.ScrollTrigger && !calm) {
    gsap.registerPlugin(ScrollTrigger);
    if (window.Lenis) {
        lenis = new Lenis({ lerp: .075, wheelMultiplier: .9, anchors: true, prevent: (el) => (el.id === 'nav' && el.classList.contains('is-open')) || el.classList.contains('search') || el.classList.contains('booking') });
        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add((time) => lenis.raf(time * 1000));
        gsap.ticker.lagSmoothing(0);
    }
    addEventListener('load', () => ScrollTrigger.refresh());
}

/* ---------- Forms: no backend yet, so each opens a filled-in email ---------- */
function mailForm(form, subject) {
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const lines = [...new FormData(form)].filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`);
        location.href = `mailto:sales@wanderlusttrail.co.in?subject=${encodeURIComponent(subject())}&body=${encodeURIComponent(lines.join('\n'))}`;
    });
}
mailForm($('.newsletter'), () => 'Newsletter sign-up');
$('#year').textContent = new Date().getFullYear();

/* ---------- Pages with a photo title: title, enquiry form and phone bar ---------- */
if ($('.list-hero')) {
    $$('.dir__row').forEach((row) => row.addEventListener('toggle', () => window.ScrollTrigger?.refresh())); // the page got longer or shorter
    const form = $('.enquiry__form');
    mailForm(form, () => 'Trip enquiry');
    new IntersectionObserver(([e]) => $('.mobile-bar').classList.toggle('is-hidden', e.isIntersecting)).observe(form);
    if (window.gsap && !calm) {
        gsap.timeline({ defaults: { ease: 'power3.out' } })
            .from('.list-hero img', { scale: 1.15, duration: 1.8 }, 0)
            .from('.list-hero__copy > *', { y: 40, opacity: 0, duration: .9, stagger: .1, clearProps: 'all' }, .2);
    }
}

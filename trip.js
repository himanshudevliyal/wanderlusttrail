const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const trip = document.body.dataset; // name, picture and search words of the trip on this page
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
    { href: location.pathname, title: trip.trip, note: 'Package, this page', img: trip.img, words: trip.words },
    ...$$('.tour a').map((a) => ({ href: a.href, title: $('strong', a).textContent, note: `Package, ${$('.tour__meta', a).firstElementChild.textContent}, from ${$('.tour__foot b', a).textContent}`, img: $('img', a).getAttribute('src'), words: a.textContent })),
    ...$$('#regions a').map((a) => ({ href: a.href, title: a.textContent, note: 'Region', words: '' })),
].map((item) => ({ ...item, text: ` ${item.title} ${item.words}`.toLowerCase().replace(/[^a-z0-9]+/g, ' ') }));
function showResults() {
    const words = searchInput.value.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
    const found = searchItems.filter((item) => words.every((word) => item.text.includes(` ${word}`))).slice(0, words.length ? 12 : 5);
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

/* ---------- Section links: mark the section being read ---------- */
const tabs = $$('.tabs__bar a');
const tabSections = tabs.map((a) => $(a.hash));
let activeTab = -1;
function placeLine() { // the line under the current link
    $('.tabs__bar').style.setProperty('--tab-x', `${tabs[activeTab].offsetLeft}px`);
    $('.tabs__bar').style.setProperty('--tab-w', `${tabs[activeTab].offsetWidth}px`);
}
function markTab() {
    const line = innerHeight * .4;
    const now = Math.max(0, tabSections.findLastIndex((s) => s.getBoundingClientRect().top < line));
    if (now === activeTab) return;
    activeTab = now;
    tabs.forEach((a, i) => (i === now ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
    placeLine();
    const bar = $('.tabs__bar'); // on phones the row scrolls sideways to keep the current link in view
    bar.scrollTo({ left: tabs[now].offsetLeft - (bar.clientWidth - tabs[now].offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' });
}
const tabsNav = $('.tabs');
function onScroll() {
    markTab();
    const stuck = tabsNav.getBoundingClientRect().top <= header.offsetHeight + 1; // touching the top of the screen or the header
    tabsNav.classList.toggle('is-stuck', stuck);
    header.classList.toggle('is-flat', stuck);
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();
addEventListener('resize', placeLine);
document.fonts.ready.then(placeLine);

/* ---------- Itinerary: one button opens or closes every day ---------- */
const dayList = $$('.day details');
const openAll = $('.days__all');
openAll.addEventListener('click', () => {
    const open = !dayList.every((d) => d.open);
    dayList.forEach((d) => { d.open = open; });
});
dayList.forEach((d) => d.addEventListener('toggle', () => {
    const all = dayList.every((day) => day.open);
    openAll.textContent = all ? 'Close all days' : 'Open all days';
    openAll.setAttribute('aria-pressed', all);
    window.ScrollTrigger?.refresh(); // the page got longer or shorter
}));

/* ---------- Price card: its choices go into the popup (booking.js) and the enquiry form ---------- */
const month = $('.price__form select');
const today = new Date();
for (let i = 0; i < 12; i++) {
    month.add(new Option(new Date(today.getFullYear(), today.getMonth() + i, 1).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })));
}
function stepper(row, onChange) { // a number with − and + beside it
    const out = $('output', row);
    const [less, more] = $$('button', row);
    const show = (n) => {
        out.value = n;
        less.disabled = n <= +out.dataset.min;
        more.disabled = n >= 20;
    };
    [less, more].forEach((button) => button.addEventListener('click', () => {
        show(+out.value + +button.dataset.step);
        onChange?.(+out.value);
    }));
    show(+out.value);
    return { get value() { return +out.value; }, set: show };
}
const counts = $$('.price__count').map((row) => stepper(row));
const enquiry = $('.enquiry__form');
const tripNote = $('textarea', enquiry);
function fillEnquiry(line = month.selectedIndex ? `We would like to travel in ${month.value}.` : 'Our dates are flexible.') {
    [enquiry.elements.Adults.value, enquiry.elements.Children.value] = counts.map((c) => c.value);
    if (!tripNote.value || tripNote.value === tripNote.dataset.auto) tripNote.value = line; // never replaces what the visitor typed
    else if (tripNote.dataset.auto && tripNote.value.startsWith(tripNote.dataset.auto)) tripNote.value = line + tripNote.value.slice(tripNote.dataset.auto.length);
    tripNote.dataset.auto = line;
}
let lenis;

/* ---------- Forms: no backend yet, so each opens a filled-in email ---------- */
[[enquiry, () => enquiry.elements.Subject.value], [$('.newsletter'), () => 'Newsletter sign-up']].forEach(([form, subject]) => form.addEventListener('submit', (e) => {
    e.preventDefault();
    const lines = [...new FormData(form)].filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`);
    location.href = `mailto:sales@wanderlusttrail.co.in?subject=${encodeURIComponent(subject())}&body=${encodeURIComponent(lines.join('\n'))}`;
}));
$('#year').textContent = today.getFullYear();

/* ---------- Photo viewer: Fancybox, opened from the gallery or the button in the hero ---------- */
Fancybox.bind('[data-fancybox]', {
    theme: 'dark',
    on: { init: () => lenis?.stop(), destroy: () => lenis?.start() }, // the page behind holds still
});

/* ---------- More trips ---------- */
new Swiper('.tours__slider', {
    slidesPerView: 'auto', spaceBetween: 24, speed: calm ? 0 : 600, grabCursor: true, longSwipesRatio: .15,
    rewind: true, keyboard: { enabled: true }, navigation: { prevEl: '.tours__prev', nextEl: '.tours__next' },
});

/* ---------- Mobile bar, and the button in the section menu: hidden while the price card or the form is on screen ---------- */
const inView = new Set();
const watcher = new IntersectionObserver((entries) => {
    entries.forEach((e) => inView[e.isIntersecting ? 'add' : 'delete'](e.target));
    $$('.mobile-bar, .tabs__ask').forEach((el) => el.classList.toggle('is-hidden', inView.size > 0));
});
[$('.price'), enquiry].forEach((el) => watcher.observe(el));

/* ---------- Motion ---------- */
if (window.gsap && window.ScrollTrigger && !calm) {
    gsap.registerPlugin(ScrollTrigger);
    if (window.Lenis) { // smooth scrolling, on GSAP's clock
        lenis = new Lenis({ lerp: .075, wheelMultiplier: .9, anchors: true, prevent: (el) => (el.id === 'nav' && el.classList.contains('is-open')) || el.classList.contains('search') || el.classList.contains('booking') });
        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add((time) => lenis.raf(time * 1000));
        gsap.ticker.lagSmoothing(0);
    }

    gsap.timeline({ defaults: { ease: 'power3.out' } })
        .from('.trip-hero__photo img', { scale: 1.25, duration: 2 }, 0)
        .from('.trip-hero__copy > *', { y: 60, opacity: 0, duration: 1, stagger: .12, clearProps: 'all' }, .3)
        .from('.trip-hero__foot > *', { y: 30, opacity: 0, duration: .8, stagger: .1, clearProps: 'all' }, .8);

    // While the sheet slides over it, the photo zooms in slowly and darkens, and the title lifts and fades
    const cover = (end) => ({ trigger: '.trip-sheet', start: 'top bottom', end, scrub: true });
    gsap.to('.trip-hero__photo', { scale: 1.1, opacity: .35, ease: 'none', scrollTrigger: cover('top top') });
    gsap.fromTo('.trip-hero__copy', { y: 0, opacity: 1 }, { y: -80, opacity: 0, ease: 'none', scrollTrigger: cover('top 35%') });
    gsap.fromTo('.trip-hero__foot', { opacity: 1 }, { opacity: 0, ease: 'none', scrollTrigger: cover('top 80%') });

    const below = $$('[data-reveal], .points li, .stays li, .covers > div').filter((el) => el.getBoundingClientRect().top > innerHeight);
    gsap.set(below, { y: 36, opacity: 0 });
    ScrollTrigger.batch(below, { start: 'top 90%', once: true, onEnter: (els) => {
            const seen = els.filter((el) => el.getBoundingClientRect().bottom > 0);
            gsap.set(els.filter((el) => !seen.includes(el)), { y: 0, opacity: 1 }); // jumped past: no waiting
            if (seen.length) gsap.to(seen, { y: 0, opacity: 1, duration: .8, stagger: .08, ease: 'power3.out', clearProps: 'all' });
        } });

    // The route photos open one after another, and the line beside the days fills up while scrolling
    gsap.from('.route__photo', { clipPath: 'inset(0% 100% 0% 0%)', duration: 1.1, stagger: .25, ease: 'power3.inOut', clearProps: 'clipPath', scrollTrigger: { trigger: '.route', start: 'top 85%', once: true } });
    gsap.fromTo('.days', { '--done': 0 }, { '--done': 1, ease: 'none', scrollTrigger: { trigger: '.days', start: 'top 55%', end: 'bottom 55%', scrub: true } });
    gsap.from('.shots__grid .frame', { y: 70, opacity: 0, duration: .9, stagger: .1, ease: 'power3.out', clearProps: 'all', scrollTrigger: { trigger: '.shots__grid', start: 'top 85%', once: true } });
    addEventListener('load', () => ScrollTrigger.refresh());
}

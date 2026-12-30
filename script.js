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
// Destinations menu: the large photo follows the link under the pointer or the keyboard
$$('.nav__region').forEach((a) => ['pointerenter', 'focus'].forEach((type) => a.addEventListener(type, () => {
    $('.nav__region.is-shown').classList.remove('is-shown');
    a.classList.add('is-shown');
})));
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

/* ---------- Search: the list is read from the page, so new cards are found automatically ---------- */
const search = $('.search');
const searchInput = $('.search input');
const searchItems = [];
function addItems(selector, title, note) {
    $$(selector).forEach((a) => {
        const item = { href: a.href, title: title(a), note: note(a), img: $('img', a)?.getAttribute('src') };
        item.text = ` ${item.title} ${a.innerHTML.replace(/<[^>]+>/g, ' ')} ${a.pathname}`.toLowerCase().replace(/[^a-z0-9]+/g, ' ');
        searchItems.push(item);
    });
}
const textOf = (selector) => (a) => $(selector, a).textContent.trim();
addItems('.tour a', textOf('strong'), (a) => `Package, ${$('.tour__meta', a).firstElementChild.textContent}, from ${$('.tour__foot b', a).textContent}`);
addItems('.place', textOf('.place__name'), () => 'Destination');
addItems('.trend', textOf('strong'), () => 'Destination');
addItems('.regions__list a', (a) => a.textContent.trim(), () => 'Region');
addItems('.nav__region', (a) => $('b', a).textContent, () => 'Region');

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
$('.search__bar').addEventListener('submit', (e) => { // Enter opens the first result
    e.preventDefault();
    if (searchInput.value.trim()) $('.search__results a')?.click();
});
$('.search__close').addEventListener('click', () => search.close());
search.addEventListener('click', (e) => { if (e.target === search) search.close(); });

/* ---------- Hero video: loads after the page, over a still of its first frame ---------- */
const film = $('.hero__photo video');
if (!calm && !navigator.connection?.saveData) addEventListener('load', () => {
    film.src = matchMedia('(max-width: 600px)').matches ? 'assets/video/hero-m.mp4' : 'assets/video/hero.mp4';
    film.addEventListener('playing', () => film.classList.add('is-playing'), { once: true });
    // Plays only while the hero is on screen; if the browser blocks autoplay, the still stays
    new IntersectionObserver(([e]) => (e.isIntersecting ? film.play().catch(() => {}) : film.pause())).observe(film);
});

/* ---------- Film: plays while on screen, unless the visitor paused it ---------- */
const clip = $('.film video');
const clipToggle = $('.film__toggle');
let clipPaused = calm || !!navigator.connection?.saveData;
function playClip() {
    if (!clip.src) clip.src = matchMedia('(max-width: 600px)').matches ? 'assets/video/film-m.mp4' : 'assets/video/film.mp4';
    clip.play().catch(() => {});
}
['play', 'pause'].forEach((type) => clip.addEventListener(type, () => { clipToggle.textContent = clip.paused ? 'Play' : 'Pause'; }));
clipToggle.addEventListener('click', () => {
    clipPaused = !clip.paused;
    if (clipPaused) clip.pause(); else playClip();
});
new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) clip.pause();
    else if (!clipPaused) playClip();
}, { threshold: .25 }).observe(clip);

/* ---------- Forms: no backend yet, so each opens a filled-in email ---------- */
function sendByEmail(form, subject) {
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const lines = [...new FormData(form)].filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`);
        location.href = `mailto:sales@wanderlusttrail.co.in?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`;
    });
}
sendByEmail($('.planner'), 'Trip plan');
sendByEmail($('.enquiry__form'), 'Trip enquiry');
sendByEmail($('.newsletter'), 'Newsletter sign-up');

const now = new Date();
for (let i = 0; i < 12; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
    $('#month').add(new Option(d.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })));
}
$('#year').textContent = now.getFullYear();

/* ---------- Experiences ---------- */
const moods = $$('.mood');
const moodPhotos = $$('.moods__photos img');
let mood = 0;
function openMood(i) {
    if (i === mood) return;
    moods.forEach((m, n) => {
        m.classList.toggle('is-open', n === i);
        $('button', m).setAttribute('aria-expanded', n === i);
    });
    moodPhotos.forEach((p, n) => {
        p.classList.toggle('was-active', n === mood); // stays underneath while the next one wipes in
        p.classList.toggle('is-active', n === i);
    });
    mood = i;
}
// Hidden photos never trigger lazy loading, so fetch them as the section approaches
new IntersectionObserver((entries, self) => {
    if (!entries[0].isIntersecting) return;
    moodPhotos.forEach((p) => { p.loading = 'eager'; });
    self.disconnect();
}, { rootMargin: '600px' }).observe($('.moods'));
moods.forEach((m, i) => $('button', m).addEventListener('click', () => openMood(i)));

/* ---------- Sliders (Swiper) ---------- */
const autoplay = (delay) => !calm && { delay, disableOnInteraction: false, pauseOnMouseEnter: true };
const tours = new Swiper('.tours__slider', {
    autoplay: autoplay(3500),
    rewind: true,
    slidesPerView: 'auto',
    spaceBetween: 24,
    speed: calm ? 0 : 600,
    grabCursor: true,
    longSwipesRatio: .15, // a short, slow drag is enough to change card
    keyboard: { enabled: true },
    navigation: { prevEl: '.tours__prev', nextEl: '.tours__next' },
});
const banners = new Swiper('.banners__slider', {
    autoplay: autoplay(4500),
    speed: calm ? 0 : 700,
    rewind: true,
    navigation: { prevEl: '.banners__prev', nextEl: '.banners__next' },
});
const upcoming = new Swiper('.upcoming__slider', {
    autoplay: autoplay(4000),
    rewind: true,
    slidesPerView: 1.15,
    spaceBetween: 16,
    speed: calm ? 0 : 600,
    navigation: { prevEl: '.upcoming__prev', nextEl: '.upcoming__next' },
    breakpoints: { 700: { slidesPerView: 2, spaceBetween: 24 } },
});
if (!calm) [tours, banners, upcoming].forEach((slider) => { // autoplay only while the slider is on screen
    slider.autoplay.stop();
    new IntersectionObserver(([e]) => slider.autoplay[e.isIntersecting ? 'start' : 'stop'](), { threshold: .3 }).observe(slider.el);
});

/* ---------- Reviews: cards drift upwards while on screen; one button stops them ---------- */
const voices = $('.voices');
const voicesPause = $('.voices__pause');
let voicesSeen = false;
if (!calm) {
    $$('.voices__track').forEach((track) => [...track.children].forEach((card) => {
        const copy = card.cloneNode(true);
        copy.setAttribute('aria-hidden', 'true');
        track.append(copy);
    }));
    voices.classList.add('is-rolling');
}
function playVoices() {
    const paused = voices.classList.contains('is-paused');
    voices.classList.toggle('is-seen', voicesSeen);
    voicesPause.setAttribute('aria-label', paused ? 'Play the moving reviews' : 'Pause the moving reviews');
}
voices.classList.toggle('is-paused', calm || !!navigator.connection?.saveData);
voicesPause.addEventListener('click', () => { voices.classList.toggle('is-paused'); playVoices(); });
new IntersectionObserver(([e]) => { voicesSeen = e.isIntersecting; playVoices(); }, { threshold: .1 }).observe(voices);

/* ---------- Mobile bar: hidden while a form is on screen ---------- */
const formsInView = new Set();
const formWatcher = new IntersectionObserver((entries) => {
    entries.forEach((e) => formsInView[e.isIntersecting ? 'add' : 'delete'](e.target));
    $('.mobile-bar').classList.toggle('is-hidden', formsInView.size > 0);
});
[$('.hero'), $('.planner'), $('.enquiry__form')].forEach((el) => formWatcher.observe(el));

/* ---------- Motion ---------- */
if (window.gsap && window.ScrollTrigger && !calm) {
    gsap.registerPlugin(ScrollTrigger);

    // Smooth scrolling: Lenis runs on GSAP's clock so scroll animations stay in step
    let lenis;
    if (window.Lenis) {
        lenis = new Lenis({
            lerp: .075, // lower is smoother and slower
            wheelMultiplier: .9,
            anchors: true,
            prevent: (el) => (el.id === 'nav' && el.classList.contains('is-open')) || el.classList.contains('search'), // the open menu and search scroll by themselves
        });
        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add((time) => lenis.raf(time * 1000));
    }

    // Intro, plays by itself when the page opens: the plane flies past and the window opens into the hero
    const root = document.documentElement;
    if (root.classList.contains('is-intro')) {
        window.introStarted = true;
        history.scrollRestoration = 'manual'; // a reload starts at the top, where the intro is
        scrollTo({ top: 0, behavior: 'instant' });
        lenis?.stop();
        const opening = $('.opening');
        const stage = $('.opening__stage');
        const hero = $('.hero');
        const ring = $('.opening__ring');
        const view = { size: .55, open: 0, sky: 1 };
        const drawWindow = () => {
            const { offsetLeft: x, offsetTop: y, offsetWidth: w, offsetHeight: h } = hero;
            const seen = Math.min(h, innerHeight - y); // part of the hero on screen
            const startH = Math.min(seen * (innerWidth <= 700 ? .48 : .68), 560) * view.size;
            const mix = (from, to) => from + (to - from) * view.open;
            const width = mix(startH * .7, w);
            const height = mix(startH, h);
            const left = (w - width) / 2;
            const top = mix((seen - startH) / 2, 0);
            const round = mix(startH * .32, 24);
            stage.style.setProperty('--sky', view.sky);
            hero.style.clipPath = `inset(${top}px ${left}px ${h - top - height}px round ${round}px)`;
            const edge = parseFloat(getComputedStyle(ring).borderTopWidth) - 1;
            Object.assign(ring.style, { left: `${x + left - edge}px`, top: `${y + top - edge}px`, width: `${width + edge * 2}px`, height: `${height + edge * 2}px`, borderRadius: `${round + edge}px` });
        };
        const words = $$('.opening__words > span');
        words.forEach((word) => word.replaceChildren(...[...word.textContent].map((c) => Object.assign(document.createElement('span'), { textContent: c }))));
        const [cloudA, cloudB, cloudC, cloudD] = $$('.opening__cloud');
        const across = (f) => () => innerWidth * f;
        const down = (f) => () => innerHeight * f;
        const lines = $$('.hero__tag, .hero h1, .hero__left > *, .hero__right > *');
        const photo = '.hero__photo img, .hero__photo video';
        gsap.set('.opening__plane', { xPercent: -50, yPercent: -50 });

        // The window stays closed up until the hero photo has loaded, for 3 seconds at most
        let ready = false;
        const still = $('.hero__photo img');
        const drift = gsap.fromTo([cloudA, cloudB, cloudC, cloudD], { xPercent: (i) => (i % 2 ? 7 : -7) }, { xPercent: (i) => (i % 2 ? -7 : 7), duration: 9, ease: 'sine.inOut' });
        const intro = gsap.timeline({ onComplete: finish })
            .from(words.flatMap((word) => [...word.children]), { yPercent: 70, opacity: 0, duration: .8, stagger: .045, ease: 'power3.out' }, .1)
            .to(view, { size: 1, duration: 1, ease: 'back.out(1.5)', onUpdate: drawWindow }, 0)
            .add(() => { if (!ready) intro.pause(); }, 1)
            .fromTo(photo, { scale: 1.35 }, { scale: 1, duration: 3, ease: 'power2.inOut' }, 1.05)
            .fromTo('.opening__plane', { x: across(-.15), y: down(.95), rotation: 62, scale: .8 }, { x: across(.1), y: down(.84), duration: 1.2, ease: 'power2.out' }, 0)
            .to('.opening__plane', { x: across(.52), y: down(.56), rotation: 52, scale: 1.7, duration: 1.15, ease: 'sine.in' }, 1.3)
            .to('.opening__plane', { x: across(1.2), y: down(-.25), rotation: 38, scale: 2.6, duration: 1, ease: 'sine.out' }, 2.45)
            .to(words[0], { x: across(-.5), opacity: 0, duration: .9, ease: 'power2.in' }, 2)
            .to(words[1], { x: across(.5), opacity: 0, duration: .9, ease: 'power2.in' }, 2)
            .to(cloudA, { x: across(-.8), scale: 1.6, duration: 1.3, ease: 'power2.in' }, 1.95)
            .to(cloudB, { x: across(.7), y: down(-.2), scale: 1.5, duration: 1.3, ease: 'power2.in' }, 1.95)
            .to(cloudC, { x: across(-.9), y: down(.25), scale: 1.4, duration: 1.4, ease: 'power2.in' }, 1.95)
            .to(cloudD, { x: across(.8), y: down(.25), scale: 1.6, duration: 1.4, ease: 'power2.in' }, 1.95)
            .to(view, { open: 1, duration: 1.4, ease: 'power3.inOut', onUpdate: drawWindow }, 2.15)
            .to(ring, { opacity: 0, duration: .3 }, 3.1)
            .to(view, { sky: 0, duration: .5, onUpdate: drawWindow }, 3.1)
            .fromTo(lines, { y: 56, opacity: 0, clipPath: 'inset(0% -10% 100% -10%)' }, { y: 0, opacity: 1, clipPath: 'inset(0% -10% -25% -10%)', duration: .95, stagger: .08, ease: 'power3.out' }, 3.05);
        const lift = () => { ready = true; if (intro.paused()) intro.play(); };
        still.decode().then(lift, lift);
        setTimeout(lift, 3000);

        const skip = () => { lift(); intro.timeScale(4); }; // anyone in a hurry gets through in under a second
        const hurry = { passive: true, once: true };
        const early = ['wheel', 'touchmove', 'keydown'];
        early.forEach((type) => addEventListener(type, skip, hurry));
        addEventListener('resize', drawWindow);
        drawWindow();
        opening.classList.add('is-ready');

        function finish() {
            drift.kill();
            early.forEach((type) => removeEventListener(type, skip));
            removeEventListener('resize', drawWindow);
            root.classList.remove('is-intro');
            hero.style.clipPath = '';
            gsap.set(lines, { clearProps: 'all' });
            gsap.set(photo, { clearProps: 'all' });
            history.scrollRestoration = 'auto';
            gsap.ticker.lagSmoothing(0);
            lenis?.start();
            ScrollTrigger.refresh();
        }
    } else {
        gsap.ticker.lagSmoothing(0);
        gsap.from('.hero__photo img, .hero__photo video', { scale: 1.08, duration: 1.8, ease: 'power3.out' });
    }

    const below = $$('[data-reveal]').filter((el) => el.getBoundingClientRect().top > innerHeight);
    gsap.set(below, { y: 36, opacity: 0 });
    ScrollTrigger.batch(below, {
        start: 'top 88%',
        once: true,
        onEnter: (els) => {
            const seen = els.filter((el) => el.getBoundingClientRect().bottom > 0);
            gsap.set(els.filter((el) => !seen.includes(el)), { y: 0, opacity: 1 }); // jumped past: no waiting
            if (seen.length) gsap.to(seen, { y: 0, opacity: 1, duration: .9, stagger: .12, ease: 'power3.out', clearProps: 'transform' });
        },
    });

    $$('[data-parallax] img').forEach((img) => gsap.fromTo(img, { yPercent: -5, scale: 1.12 }, {
        yPercent: 5, scale: 1.12, ease: 'none',
        scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
    }));

    // Planning cards rise one after another; doodles drift a little slower than the page
    gsap.from('.ease__card', { y: 80, opacity: 0, duration: .9, stagger: .15, ease: 'power3.out', clearProps: 'transform', scrollTrigger: { trigger: '.ease__cards', start: 'top 85%', once: true } });
    gsap.from('.ease__photo', { clipPath: 'inset(100% 0% 0% 0% round 1.5rem)', duration: 1.2, ease: 'power3.inOut', clearProps: 'clipPath', scrollTrigger: { trigger: '.ease__cards', start: 'top 85%', once: true } });
    gsap.matchMedia().add('(min-width: 961px)', () => $$('.has-doodle > .doodle').forEach((img) => gsap.fromTo(img, { y: 24 }, {
        y: -16, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
    })));

    // Islands: letters rise one by one, and the photo columns drift past each other
    const isles = $('.isles');
    const islesLines = $$('.isles__line', isles).map((line) => {
        const title = $('.isles__title', line);
        const text = title.textContent;
        if (title.matches('h2')) title.setAttribute('aria-label', text);
        const split = (words) => words.trim().split(' ').map((word) => `<span class="isles__word" aria-hidden="true">${
            [...word].map((letter) => `<span class="isles__letter"><span>${letter}</span></span>`).join('')}</span>`).join(' ');
        title.innerHTML = [...title.childNodes].map((node) => (node.nodeName === 'EM' ? `<em>${split(node.textContent)}</em>` : split(node.textContent))).join(' '); // keeps the highlighted words
        line.hidden = false;
        const parts = { letters: $$('.isles__letter span', line), lead: $('.lead', line) };
        gsap.set(parts.letters, { yPercent: 115 });
        gsap.set(parts.lead, { y: 24, opacity: 0 });
        return parts;
    });
    isles.classList.add('has-drift');
    let islesLine = -1;
    function showLine(next) { // the old words leave upwards (or downwards when scrolling back) and the next ones follow
        if (next === islesLine) return;
        const dir = next > islesLine ? 1 : -1;
        islesLines.forEach(({ letters, lead }, i) => {
            if (i === next) {
                gsap.fromTo(letters, { yPercent: 115 * dir }, { yPercent: 0, duration: .7, delay: .2, stagger: .014, ease: 'power3.out', overwrite: true });
                gsap.fromTo(lead, { y: 24 * dir, opacity: 0 }, { y: 0, opacity: 1, duration: .6, delay: .45, ease: 'power3.out', overwrite: true });
            } else {
                gsap.to(letters, { yPercent: -115 * dir, duration: .4, stagger: .006, ease: 'power2.in', overwrite: true });
                gsap.to(lead, { y: -24 * dir, opacity: 0, duration: .3, overwrite: true });
            }
        });
        islesLine = next;
    }
    ScrollTrigger.create({ trigger: '.isles__lines', start: 'top 85%', once: true, onEnter: () => { if (islesLine < 0) showLine(0); } });
    gsap.from('.isles__link', { y: 24, opacity: 0, duration: .8, delay: .5, ease: 'power3.out', scrollTrigger: { trigger: '.isles__lines', start: 'top 85%', once: true } });
    gsap.matchMedia().add({ wide: '(min-width: 961px)', narrow: '(max-width: 960px)' }, ({ conditions: { wide } }) => {
        const travel = (col) => () => -Math.max(0, col.scrollHeight - (wide ? $('.isles__stage').offsetHeight : col.offsetHeight));
        const [left, right] = $$('.isles__col');
        ScrollTrigger.create({
            trigger: wide ? isles : '.isles__copy', start: wide ? 'top top' : 'top 45%', end: wide ? 'bottom bottom' : 'bottom 15%',
            onUpdate: ({ progress }) => showLine(Math.min(islesLines.length - 1, Math.floor(progress * islesLines.length))),
        });
        gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: {
            trigger: isles, start: wide ? 'top top' : 'top 60%', end: wide ? 'bottom bottom' : 'bottom top', scrub: true, invalidateOnRefresh: true,
        } })
            .fromTo(left, { y: travel(left) }, { y: 0 }, 0)
            .fromTo(right, { y: 0 }, { y: travel(right) }, 0);
    });

    // Gallery: scrolling down slides the cards sideways
    const track = $('.gallery__track');
    $('.gallery').classList.add('has-slide');
    const cards = $$('.frame', track);
    const step = () => cards[1].offsetLeft - cards[0].offsetLeft;
    const slide = gsap.timeline({
        scrollTrigger: { trigger: '.gallery', start: 'top top', end: 'bottom bottom', scrub: .5, invalidateOnRefresh: true },
        onUpdate() {
            const at = 1 - gsap.getProperty(track, 'x') / step(); // 1 on the first card, 6 on the last
            $('.gallery__progress b').textContent = Math.round(at);
            $('.gallery__progress').style.setProperty('--done', at / cards.length);
        },
    });
    slide.to({}, { duration: .4 });
    cards.slice(1).forEach((card, i) => { // each card moves in, then rests for a moment
        slide.to(track, { x: () => -(i + 1) * step(), duration: 1, ease: 'power2.inOut' }).to({}, { duration: .5 });
    });
    // Its photos sit off to the side, so fetch them as the section approaches
    ScrollTrigger.create({ trigger: '.gallery', start: 'top 200%', once: true, onEnter: () => $$('img', track).forEach((img) => { img.loading = 'eager'; }) });

    // The photo opens up from inside the word
    const cinema = $('.cinema');
    cinema.classList.add('has-zoom');
    gsap.timeline({ scrollTrigger: { trigger: cinema, start: 'top top', end: 'bottom bottom', scrub: .4 } })
        .to('.cinema__mask', { scale: 7, duration: 1, ease: 'power2.in' })
        .to('.cinema__mask', { opacity: 0, duration: .35 }, .65)
        .from('.cinema__copy', { opacity: 0, y: 40, duration: .3 }, .9)
        .to({}, { duration: .2 });
    addEventListener('load', () => ScrollTrigger.refresh());
}

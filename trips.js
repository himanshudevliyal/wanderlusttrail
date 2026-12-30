/* Trip list: search, filters, sorting and "show more". Runs after header.js.
   The cards are plain HTML with data-region, data-days and data-price, so a backend can print the same markup later. */
const PAGE = 12; // cards shown before "Show more trips"
const grid = $('.list__cards');
const cards = $$('.tour', grid).map((el, order) => ({ el, order, region: el.dataset.region, days: +el.dataset.days, price: +el.dataset.price || null, text: el.textContent.toLowerCase() }));
const filters = $('#filters');
const boxes = $$('input', filters);
const query = $('.list-hero__search input');
const sort = $('.list__sort select');
const toggle = $('.list__toggle');
const more = $('.list__more');
let limit = PAGE;

const picked = (name) => boxes.filter((b) => b.name === name && b.checked).map((b) => b.value);
const labelOf = (box) => box.ariaLabel || $('span', box.parentElement).textContent;
const within = (n, ranges) => !ranges.length || (n !== null && ranges.some((r) => { const [low, high] = r.split('-'); return n >= +low && n <= +high; }));

function matches() {
    const words = query.value.toLowerCase().split(/[\s,]+/).filter(Boolean);
    const [regionList, lengths, prices] = ['region', 'length', 'price'].map(picked);
    // a region counts as a search word too, so "europe" finds its trips
    const regionName = (card) => labelOf(boxes.find((b) => b.value === card.region)).toLowerCase();
    const found = cards.filter((c) => (!regionList.length || regionList.includes(c.region)) && within(c.days, lengths) && within(c.price, prices)
        && words.every((w) => c.text.includes(w) || regionName(c).includes(w)));
    const key = sort.value.replace('-', '');
    const way = sort.value.startsWith('-') ? -1 : 1;
    return key ? found.sort((a, b) => (a[key] === null) - (b[key] === null) || (a[key] - b[key]) * way || a.order - b.order) : found; // no price: last
}

function chip(text, remove) {
    const button = Object.assign(document.createElement('button'), { type: 'button', textContent: text });
    button.setAttribute('aria-label', `Remove filter: ${text}`);
    button.addEventListener('click', () => { remove(); update(); (($('.list__chips button')) || sort).focus({ preventScroll: true }); });
    return button;
}

function update({ keepLimit = false, animate = true } = {}) {
    if (!keepLimit) limit = PAGE;
    const before = new Set(cards.filter((c) => !c.el.hidden).map((c) => c.el));
    const found = matches();
    const shown = new Set(found.slice(0, limit));
    const rest = cards.filter((c) => !shown.has(c));
    grid.append(...found.map((c) => c.el), ...rest.filter((c) => !found.includes(c)).map((c) => c.el));
    cards.forEach((c) => { c.el.hidden = !shown.has(c); });
    if (animate && !calm) [...shown].filter((c) => !before.has(c.el)).forEach((c, i) => c.el.animate([{ opacity: 0, translate: '0 20px' }, { opacity: 1, translate: '0 0' }], { duration: 450, delay: Math.min(i, 8) * 40, easing: 'cubic-bezier(.2, .7, .2, 1)', fill: 'backwards' }));

    const on = boxes.filter((b) => b.checked);
    const text = query.value.trim();
    const regionsOn = on.filter((b) => b.name === 'region');
    setTitle(regionsOn.length === 1 ? regionsOn[0] : null);
    const total = `${found.length} ${found.length === 1 ? 'trip' : 'trips'}`;
    $('.list__count').textContent = total;
    $('.filters__show').textContent = found.length ? `Show ${total}` : 'No trips match';
    $('.list__chips').replaceChildren(...(text ? [chip(`“${text}”`, () => { query.value = ''; })] : []), ...on.map((b) => chip(labelOf(b), () => { b.checked = false; })));
    $('.filters__clear').hidden = !on.length && !text;
    $('b', toggle).textContent = on.length;
    $('b', toggle).hidden = !on.length;
    $('.list__none').hidden = found.length > 0;
    grid.hidden = !found.length;
    more.hidden = found.length <= limit;

    const url = new URLSearchParams(on.map((b) => [b.name, b.value])); // the address keeps the choices, so a filtered list can be shared
    if (text) url.set('q', text);
    if (sort.value) url.set('sort', sort.value);
    history.replaceState(null, '', `${location.pathname}${url.size ? `?${url}` : ''}${location.hash}`);
    window.ScrollTrigger?.refresh(); // the page got longer or shorter
}

// One region picked: the title and photo at the top become that region's
const heroImg = $('.list-hero img');
const heroSource = $('.list-hero source');
const usual = { title: document.title, h1: $('.list-hero h1').innerHTML, src: heroImg.getAttribute('src'), small: heroSource.srcset, alt: heroImg.alt, crumb: $('.trip-hero__path [aria-current]').textContent };
function setTitle(box) {
    const name = box && labelOf(box);
    const photo = box ? box.dataset.photo : usual.src;
    if (heroImg.getAttribute('src') === photo) return;
    heroImg.src = photo;
    heroSource.srcset = box ? photo : usual.small;
    heroImg.alt = box ? '' : usual.alt;
    $('.list-hero h1').innerHTML = usual.h1;
    if (box) $('.list-hero h1').replaceChildren('Trips to ', Object.assign(document.createElement('em'), { textContent: box.dataset.to }));
    $('.trip-hero__path [aria-current]').textContent = name || usual.crumb;
    document.title = box ? `${name} trips | Wanderlust Trail` : usual.title;
}

function clearAll() {
    boxes.forEach((b) => { b.checked = false; });
    query.value = '';
    update();
}
function openFilters(open) {
    filters.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', open);
    window.ScrollTrigger?.refresh();
}
function goToList() {
    const y = $('.list__bar').getBoundingClientRect().top + scrollY - header.offsetHeight - 24;
    if (lenis) lenis.scrollTo(y); else scrollTo({ top: y });
}

filters.addEventListener('change', () => update());
filters.addEventListener('submit', (e) => e.preventDefault());
sort.addEventListener('change', () => update());
query.addEventListener('input', () => update({ animate: false }));
$('.list-hero__search').addEventListener('submit', (e) => { e.preventDefault(); query.blur(); goToList(); });
$$('[data-clear]').forEach((b) => b.addEventListener('click', () => { clearAll(); (toggle.offsetParent ? toggle : boxes[0]).focus({ preventScroll: true }); }));
toggle.addEventListener('click', () => openFilters(toggle.getAttribute('aria-expanded') !== 'true'));
$('.filters__show').addEventListener('click', () => { openFilters(false); toggle.focus({ preventScroll: true }); goToList(); });
more.addEventListener('click', () => {
    const next = limit; // focus moves to the first new card
    limit += PAGE;
    update({ keepLimit: true });
    $$('.tour:not([hidden]) a', grid)[next]?.focus({ preventScroll: true });
});

// Open with the choices in the address, for example trips.html?region=asia
const start = new URLSearchParams(location.search);
boxes.forEach((b) => { b.checked = start.getAll(b.name).includes(b.value); });
query.value = start.get('q') || '';
if ([...sort.options].some((o) => o.value === start.get('sort'))) sort.value = start.get('sort');
update({ animate: false });

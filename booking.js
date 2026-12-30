/* Enquiry popup on the trip pages: dates, travellers, your details, with a summary beside them.
   Runs after trip.js and uses its helpers. Name, price, length and route are read from the page. */
const perAdult = +$('.price__from b').textContent.replace(/\D/g, '');
const tripDays = parseInt($('.price__length').textContent, 10);
const stops = $$('.route li').map((li) => ({ place: $('b', li).textContent, nights: parseInt($('b + span', li).textContent, 10) }));
const rupees = (n) => `₹${n.toLocaleString('en-IN')}`;
const addDays = (date, n) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + n);
const showDate = (date, options = { day: 'numeric', month: 'short', year: 'numeric' }) => date.toLocaleDateString('en-IN', options);
const firstDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
const lastMonth = 11; // how many months ahead the calendar goes

const booking = document.createElement('dialog');
booking.className = 'booking';
booking.setAttribute('aria-labelledby', 'booking-trip');
booking.innerHTML = `
<form class="booking__form">
    <ol class="booking__steps">
        <li><button type="button">Dates</button></li>
        <li><button type="button">Travellers</button></li>
        <li><button type="button">Your details</button></li>
    </ol>
    <button class="booking__close" type="button" aria-label="Close"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="m4 4 12 12M16 4 4 16"/></svg></button>

    <div class="booking__body">
        <fieldset>
            <h3 tabindex="-1">When would you like to start?</h3>
            <div class="cal">
                <button class="cal__move" type="button" data-move="-1" aria-label="Earlier month"><svg width="9" height="15" viewBox="0 0 9 15" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M8 1 1.500 7.500 8 14"/></svg></button>
                <button class="cal__move" type="button" data-move="1" aria-label="Later month"><svg width="9" height="15" viewBox="0 0 9 15" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="m1 1 6.500 6.500L1 14"/></svg></button>
                <div class="cal__months"></div>
            </div>
            <label class="booking__check"><input type="checkbox" name="flexible"> My dates are flexible</label>
            <p class="booking__error" role="alert"></p>
        </fieldset>
        <fieldset>
            <h3 tabindex="-1">Who is travelling?</h3>
            <div class="price__row price__count"><span id="b-adults">Adults<small>${rupees(perAdult)} per person</small></span><div role="group" aria-labelledby="b-adults"><button type="button" data-step="-1" aria-label="One adult fewer">−</button><output data-min="1">2</output><button type="button" data-step="1" aria-label="One adult more">+</button></div></div>
            <div class="price__row price__count"><span id="b-children">Children<small>Price depends on age, we will confirm it</small></span><div role="group" aria-labelledby="b-children"><button type="button" data-step="-1" aria-label="One child fewer">−</button><output data-min="0">0</output><button type="button" data-step="1" aria-label="One child more">+</button></div></div>
            <div class="booking__fields booking__ages"></div>
        </fieldset>
        <fieldset>
            <h3 tabindex="-1">Where can we reach you?</h3>
            <div class="booking__fields">
                <label>Your name *<input name="Name" autocomplete="name" maxlength="50" required></label>
                <label>Your email *<input name="Email" type="email" autocomplete="email" required></label>
                <label>Country *<select name="Country" autocomplete="country-name" required></select></label>
                <label>Contact number *<input name="Contact" type="tel" autocomplete="tel" maxlength="50" required></label>
                <label class="is-wide">Anything else?<textarea name="Message" rows="3" placeholder="Room needs, food, a birthday, places you want to add"></textarea></label>
            </div>
        </fieldset>
        <fieldset>
            <h3 tabindex="-1">Your enquiry is ready to send</h3>
            <p>It should now be open in your email app with everything filled in. <b>Press send there</b>, and we will call you back with dates and a final price.</p>
            <p>Nothing opened? Call us on <a href="tel:+919716480021">+91 97164 80021</a> or write to <a href="mailto:sales@wanderlusttrail.co.in">sales@wanderlusttrail.co.in</a>.</p>
        </fieldset>
    </div>

    <aside class="booking__summary" aria-label="Summary">
        <img src="${trip.img}" alt="">
        <h2 id="booking-trip">${trip.trip}</h2>
        <p class="booking__length">${$('.price__length').textContent}</p>
        <dl></dl>
        <p class="booking__total">Estimated total <b></b></p>
        <p class="booking__note">Flights and taxes are not included. Nothing to pay now.</p>
    </aside>

    <div class="booking__foot">
        <button class="booking__back" type="button">Back</button>
        <p class="booking__line" aria-hidden="true"></p>
        <button class="btn" type="submit"></button>
    </div>
</form>`;
document.body.append(booking);

const bookingForm = $('.booking__form');
const fields = bookingForm.elements;
const steps = $$('.booking fieldset');
const stepLinks = $$('.booking__steps button');
fields.Country.innerHTML = enquiry.elements.Country.innerHTML;
let step = 0;
let reached = 0;
let start = null; // the chosen first day
let shownMonth = 0; // 0 is this month

/* ---------- Calendar: two months side by side, one on phones ---------- */
const oneMonth = matchMedia('(max-width: 860px)');
function monthTable(offset) {
    const first = new Date(today.getFullYear(), today.getMonth() + offset, 1);
    const table = document.createElement('table');
    table.innerHTML = `<caption>${showDate(first, { month: 'long', year: 'numeric' })}</caption><thead><tr>${['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((d) => `<th scope="col" abbr="${d}">${d.slice(0, 2)}</th>`).join('')}</tr></thead><tbody></tbody>`;
    const end = start && addDays(start, tripDays - 1);
    let day = addDays(first, -first.getDay());
    while (day.getMonth() === first.getMonth() || day < first) {
        const row = $('tbody', table).insertRow();
        for (let i = 0; i < 7; i++, day = addDays(day, 1)) {
            const cell = row.insertCell();
            if (day.getMonth() !== first.getMonth()) continue;
            const button = Object.assign(document.createElement('button'), { type: 'button', textContent: day.getDate(), disabled: day < firstDay });
            button.dataset.day = +day;
            button.setAttribute('aria-label', showDate(day, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }));
            button.setAttribute('aria-pressed', +day === +start);
            if (start && day >= start && day <= end) cell.className = +day === +start ? 'is-start' : +day === +end ? 'is-end' : 'is-trip';
            cell.append(button);
        }
    }
    return table;
}
function drawCalendar() {
    const count = oneMonth.matches ? 1 : 2;
    shownMonth = Math.max(0, Math.min(shownMonth, lastMonth + 1 - count));
    $('.cal__months').replaceChildren(...Array.from({ length: count }, (_, i) => monthTable(shownMonth + i)));
    const [earlier, later] = $$('.cal__move');
    earlier.disabled = shownMonth === 0;
    later.disabled = shownMonth === lastMonth + 1 - count;
}
const dayButton = (date) => $(`.cal [data-day="${+date}"]`);
$$('.cal__move').forEach((button) => button.addEventListener('click', () => { shownMonth += +button.dataset.move; drawCalendar(); }));
oneMonth.addEventListener('change', drawCalendar);
$('.cal').addEventListener('click', (e) => {
    const button = e.target.closest('[data-day]');
    if (!button) return;
    start = new Date(+button.dataset.day);
    $('.booking__error').textContent = '';
    drawCalendar();
    dayButton(start).focus();
    drawSummary();
});
$('.cal').addEventListener('keydown', (e) => { // arrow keys walk through the days
    const move = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (!move || !e.target.dataset.day) return;
    e.preventDefault();
    const day = addDays(new Date(+e.target.dataset.day), move);
    if (day < firstDay) return;
    if (!dayButton(day)) { shownMonth += Math.sign(move); drawCalendar(); }
    dayButton(day)?.focus();
});
fields.flexible.addEventListener('change', () => { $('.booking__error').textContent = ''; drawSummary(); });

/* ---------- Travellers: kept the same as in the price panel ---------- */
const people = $$('.booking .price__count').map((row, i) => stepper(row, (n) => {
    counts[i].set(n);
    drawSummary();
}));

/* ---------- Summary ---------- */
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
function choices() {
    const [adults, children] = people.map((p) => p.value);
    const flexible = fields.flexible.checked;
    const rows = [];
    if (start) {
        rows.push([flexible ? 'Starts around' : 'Starts', showDate(start, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })]);
        let day = start;
        stops.forEach(({ place, nights }) => {
            const leave = addDays(day, nights);
            rows.push([place, `${showDate(day, { day: 'numeric', month: 'short' })} to ${showDate(leave, { day: 'numeric', month: 'short' })}`]);
            day = leave;
        });
    } else rows.push(['Dates', flexible ? 'Flexible' : 'Not chosen yet']);
    rows.push(['Adults', `${adults} × ${rupees(perAdult)}`]);
    if (children) rows.push(['Children', `${children}, price to confirm`]);
    return { rows, adults, children, flexible, total: rupees(adults * perAdult) + (children ? ' + children' : '') };
}
const ages = () => $$('.booking__ages select').map((s) => s.value).filter(Boolean);
function drawAges(count) { // one age per child; ages already chosen stay
    const box = $('.booking__ages');
    while (box.children.length > count) box.lastElementChild.remove();
    while (box.children.length < count) {
        const label = document.createElement('label');
        const select = Object.assign(document.createElement('select'), { required: true });
        select.add(new Option('Choose age', ''));
        select.add(new Option('Under 1 year', 'under 1'));
        for (let i = 1; i < 18; i++) select.add(new Option(plural(i, 'year', 'years'), i));
        label.append(`Age of child ${box.children.length + 1} *`, select);
        box.append(label);
    }
}
function drawSummary() {
    const now = choices();
    $('.booking dl').replaceChildren(...now.rows.map(([name, value]) => {
        const row = document.createElement('div');
        row.append(Object.assign(document.createElement('dt'), { textContent: name }), Object.assign(document.createElement('dd'), { textContent: value }));
        return row;
    }));
    $('.booking__total b').textContent = now.total;
    $('.booking__line').innerHTML = `<b>${rupees(now.adults * perAdult)}</b> ${plural(now.adults, 'adult', 'adults')}${now.children ? `, ${plural(now.children, 'child', 'children')}` : ''}`;
    drawAges(now.children);
}

/* ---------- Steps ---------- */
function goTo(n, focus = true) {
    step = n;
    reached = Math.max(reached, n);
    steps.forEach((s, i) => { s.hidden = i !== n; s.disabled = i !== n; }); // fields of other steps are left out of the browser's checks
    stepLinks.forEach((b, i) => {
        b.disabled = i > reached || n === 3;
        if (i === n) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
    $('.booking__back').hidden = n === 0;
    $('.booking__back').textContent = n === 3 ? 'Change something' : 'Back';
    $('.booking__foot .btn').textContent = ['Continue', 'Continue', 'Send enquiry', 'Close'][n];
    bookingForm.scrollTop = 0;
    $('.booking__body').scrollTop = 0;
    if (focus) $('h3', steps[n]).focus({ preventScroll: true });
}
const datesChosen = () => start || fields.flexible.checked;
function askForDate() {
    $('.booking__error').textContent = 'Pick a start date, or tick “My dates are flexible”.';
}
stepLinks.forEach((b, i) => b.addEventListener('click', () => (i > 0 && !datesChosen() ? askForDate() : goTo(i))));
$('.booking__back').addEventListener('click', () => goTo(step - 1));

function enquiryText() {
    const now = choices();
    const lines = [['Package', trip.trip], ...now.rows, ['Ages of children', ages().join(', ')], ['Estimated total', now.total],
        ['Name', fields.Name.value], ['Email', fields.Email.value], ['Country', fields.Country.value], ['Contact number', fields.Contact.value], ['Message', fields.Message.value]];
    return lines.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join('\n');
}
bookingForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (step === 0 && !datesChosen()) return askForDate();
    if (step === 3) return booking.close();
    if (step === 2) location.href = `mailto:sales@wanderlusttrail.co.in?subject=${encodeURIComponent(`Enquiry for ${trip.trip}`)}&body=${encodeURIComponent(enquiryText())}`;
    goTo(step + 1);
});

/* ---------- Open and close ---------- */
function openBooking() {
    setNav(false);
    counts.forEach((c, i) => people[i].set(c.value));
    if (month.selectedIndex) shownMonth = month.selectedIndex - 1; // the month picked in the price panel
    if (step === 3) goTo(0, false);
    drawCalendar();
    drawSummary();
    lenis?.stop();
    document.body.style.paddingRight = `${innerWidth - document.documentElement.clientWidth}px`; // the scrollbar goes away, the page must not jump
    booking.showModal();
    $('h3', steps[step]).focus({ preventScroll: true });
}
booking.addEventListener('close', () => {
    lenis?.start();
    document.body.style.paddingRight = '';
    if (start) fillEnquiry(`We would like to start on ${showDate(start, { day: 'numeric', month: 'long', year: 'numeric' })}.`); // the form lower down knows too
    else fillEnquiry();
});
$('.booking__close').addEventListener('click', () => booking.close());
booking.addEventListener('mousedown', (e) => { if (e.target === booking) booking.close(); });
$('.price__form').addEventListener('submit', (e) => { e.preventDefault(); openBooking(); });
$$('a.btn[href="#enquiry"]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation(); // smooth scrolling would jump to the form as well
    openBooking();
}));
goTo(0, false);

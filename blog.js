/* Journal: fills blog.html and blog-post.html from posts.js. Runs after header.js and before motion.js. */
const picture = (p, lazy = true) => `<img src="assets/images/${p.img}"${p.size ? ` width="${p.size[0]}" height="${p.size[1]}"` : ''} alt="${p.alt || ''}"${lazy ? ' loading="lazy"' : ''}>`;
const minutes = (p) => Math.max(2, Math.round((p.intro + p.body.map((part) => part.slice(0, 2).join(' ')).join(' ')).replace(/<[^>]*>/g, ' ').split(/\s+/).length / 180));
const card = (p, big) => `<article class="post${big ? ' post--big' : ''}"><div class="frame">${picture(p)}</div>
    <div class="post__copy"><p class="post__meta"><span>${p.topic}</span><span>${minutes(p)} min read</span></p><h3><a href="blog-post.html?post=${p.slug}">${p.title}</a></h3><p class="post__text">${p.text}</p><span class="link" aria-hidden="true">Read article</span></div></article>`;

/* ---------- List: the topic buttons ---------- */
const feed = $('.feed');
if (feed) {
    const topics = ['All', ...new Set(POSTS.map((p) => p.topic))];
    const bar = $('.topics');
    const show = (topic) => {
        const found = POSTS.filter((p) => topic === 'All' || p.topic === topic);
        feed.innerHTML = found.map((p, i) => card(p, topic === 'All' && i === 0)).join('');
        $$('button', bar).forEach((b) => b.setAttribute('aria-pressed', b.dataset.topic === topic));
        $('.topics__status').textContent = `${found.length} ${found.length === 1 ? 'article' : 'articles'}`;
        window.ScrollTrigger?.refresh();
    };
    bar.innerHTML = topics.map((t) => `<button type="button" data-topic="${t}">${t}</button>`).join('');
    bar.addEventListener('click', (e) => {
        const button = e.target.closest('button');
        if (!button) return;
        show(button.dataset.topic);
        history.replaceState(null, '', button.dataset.topic === 'All' ? location.pathname : `?topic=${encodeURIComponent(button.dataset.topic)}`);
        if (window.gsap && !calm) gsap.from(feed.children, { y: 30, opacity: 0, duration: .5, stagger: .06, clearProps: 'all' });
    });
    const asked = new URLSearchParams(location.search).get('topic');
    show(topics.includes(asked) ? asked : 'All');
}

/* ---------- Article ---------- */
if ($('.article')) {
    const slug = new URLSearchParams(location.search).get('post');
    const post = POSTS.find((p) => p.slug === slug) || POSTS[0];
    document.title = `${post.title} | Wanderlust Trail`;
    $('meta[name="description"]').content = post.text;
    $('.trip-hero__path [aria-current]').textContent = post.title;
    $('.post-hero h1').textContent = post.title;
    $('.post-hero__text').textContent = post.text;
    $('.post-hero .post__meta').innerHTML = `<a href="blog.html?topic=${encodeURIComponent(post.topic)}">${post.topic}</a><span>${minutes(post)} min read</span>`;
    $('.post-hero__photo').innerHTML = picture(post, false);
    $('.article__contents ol').innerHTML = post.body.map(([title], i) => `<li><a href="#part-${i + 1}">${title}</a></li>`).join('');
    $('.article__trip').innerHTML = `<a href="${post.trip.href}"><img src="assets/images/${post.trip.img}" alt="" loading="lazy"><span><small>A trip that fits</small><b>${post.trip.name}</b><span>${post.trip.note}</span></span></a>`;
    $('.article__body').innerHTML = `<p class="article__intro">${post.intro}</p>
        <dl class="glance">${post.glance.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
        ${post.body.map(([title, html, photo], i) => `<section id="part-${i + 1}"><h2>${title}</h2>${html}${photo ? `<figure class="frame">${picture(photo)}</figure>` : ''}</section>`).join('')}`;
    // same topic first, then the others
    const others = POSTS.filter((p) => p !== post).sort((a, b) => (b.topic === post.topic) - (a.topic === post.topic));
    $('.feed-more').innerHTML = others.slice(0, 3).map((p) => card(p)).join('');

    // contents: mark the part being read
    const links = $$('.article__contents a');
    const parts = $$('.article__body section');
    const mark = () => {
        const now = parts.findLastIndex((part) => part.getBoundingClientRect().top < innerHeight * .4);
        links.forEach((a, i) => a.toggleAttribute('aria-current', i === Math.max(0, now)));
    };
    addEventListener('scroll', mark, { passive: true });
    mark();
}

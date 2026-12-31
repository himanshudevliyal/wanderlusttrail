/* Home page: a hot air balloon or a traveller holding balloons drifts up through every [data-float] section.
   Skipped when the visitor asks for less motion. */
if (window.gsap && window.ScrollTrigger && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    // from/to: where it enters and leaves, as a share of the free width. swing: degrees it rocks
    const FLOATERS = {
        balloon: { src: 'assets/images/float-balloon.webp', width: 560, height: 792, swing: 2.5, sway: 22, time: 15 },
        traveller: { src: 'assets/images/float-traveller.webp', width: 480, height: 1140, swing: 5, sway: 30, time: 13 },
    };
    document.querySelectorAll('[data-float]').forEach((host) => {
        const { src, width, height, swing, sway, time } = FLOATERS[host.dataset.float];
        const path = host.dataset.path.split(' ').map(Number);
        const sky = Object.assign(document.createElement('div'), { className: `flyby flyby--${host.dataset.float}` });
        const rider = Object.assign(document.createElement('img'), { loading: 'lazy', alt: '', width, height, src });
        sky.setAttribute('aria-hidden', 'true');
        sky.append(rider);
        host.insertBefore(sky, host.querySelector(':scope > .cinema__mask')); // in the photo section it stays behind the text
        let flight, wait;

        function stop() {
            flight?.kill();
            wait?.kill();
            gsap.set(rider, { autoAlpha: 0 });
        }
        function launch() {
            stop();
            const box = host.getBoundingClientRect();
            const top = Math.max(0, -box.top);
            const bottom = Math.min(box.height, innerHeight - box.top);
            const [from, to] = innerWidth > 700 ? path : [1, .88]; // on phones it keeps to the right edge, clear of the text
            const free = sky.offsetWidth - rider.offsetWidth;
            const tall = rider.offsetHeight * 1.1; // room for the rocking
            const state = { t: 0 };
            const draw = () => {
                const wave = state.t * Math.PI * 5;
                gsap.set(rider, {
                    x: free * (from + (to - from) * state.t) + Math.sin(wave) * Math.min(sway, free * .05),
                    y: bottom + (top - tall - bottom) * state.t + Math.sin(wave * 1.7) * 5,
                    rotation: Math.cos(wave) * swing, // leans the way it drifts
                });
            };
            draw();
            gsap.set(rider, { autoAlpha: 1 });
            flight = gsap.to(state, { t: 1, duration: innerWidth > 700 ? time : time * .75, ease: 'none', onUpdate: draw, onComplete: () => {
                stop();
                wait = gsap.delayedCall(5, launch);
            } });
        }
        gsap.set(rider, { autoAlpha: 0, transformOrigin: '50% 25%' });
        const section = host.closest('section');
        ScrollTrigger.create({ // the zoom section waits until its photo has opened up
            trigger: section, start: section.matches('.has-zoom') ? 'top -45%' : 'top 45%', end: 'bottom 40%',
            onToggle: ({ isActive }) => { if (isActive && !flight?.isActive()) { wait?.kill(); wait = gsap.delayedCall(.3, launch); } },
        });
        ScrollTrigger.create({ trigger: section, start: 'top bottom', end: 'bottom top', onToggle: ({ isActive }) => { if (!isActive) stop(); } });
    });
}

document.addEventListener("DOMContentLoaded", () => {

    // ============================================================
    // 1. LENIS — Ultra-smooth scrolling
    // ============================================================
    const lenis = new Lenis({
        duration: 2.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smooth: true,
        mouseMultiplier: 0.65,
        smoothTouch: false,
        touchMultiplier: 2.0,
    });

    lenis.on('scroll', ScrollTrigger.update);

    gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);

    // ============================================================
    // 2. GSAP PLUGINS
    // ============================================================
    gsap.registerPlugin(ScrollTrigger);

    // ============================================================
    // 3. CUSTOM CURSOR
    // ============================================================
    const cursor     = document.getElementById('cursor');
    const cursorGlow = document.getElementById('cursor-glow');
    let mouseX = 0, mouseY = 0;
    let glowX  = 0, glowY  = 0;

    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        gsap.to(cursor, {
            x: mouseX, y: mouseY,
            duration: 0.08, ease: 'power3.out', overwrite: true
        });
    });

    function animateCursorGlow() {
        glowX += (mouseX - glowX) * 0.07;
        glowY += (mouseY - glowY) * 0.07;
        gsap.set(cursorGlow, { x: glowX, y: glowY });
        requestAnimationFrame(animateCursorGlow);
    }
    animateCursorGlow();

    document.querySelectorAll('button, a, .beam-btn, .beam-btn-hero').forEach(el => {
        el.addEventListener('mouseenter', () => {
            gsap.to(cursor, { scale: 2.5, duration: 0.3, ease: 'power2.out' });
            gsap.to(cursorGlow, { scale: 2, opacity: 0.4, duration: 0.4, ease: 'power2.out' });
        });
        el.addEventListener('mouseleave', () => {
            gsap.to(cursor, { scale: 1, duration: 0.3, ease: 'power2.out' });
            gsap.to(cursorGlow, { scale: 1, opacity: 1, duration: 0.4, ease: 'power2.out' });
        });
    });

    // ============================================================
    // 4. HEADER SCROLL STATE
    // ============================================================
    const header = document.getElementById('main-header');
    if (header) {
        ScrollTrigger.create({
            start: 'top -80',
            onEnter:     () => header.classList.add('scrolled'),
            onLeaveBack: () => header.classList.remove('scrolled'),
        });
    }

    // ============================================================
    // 5. SPLITTYPE TITLE ANIMATION
    // ============================================================
    const splitTexts = document.querySelectorAll('.split-text-reveal');
    splitTexts.forEach(el => {
        const split = new SplitType(el, { types: 'chars' });
        gsap.from(split.chars, {
            opacity: 0, y: 60, rotateX: -100,
            stagger: 0.025, duration: 1.4,
            ease: 'power4.out', delay: 0.4,
        });
    });

    document.querySelectorAll('.section-title').forEach(el => {
        const split = new SplitType(el, { types: 'lines' });
        gsap.from(split.lines, {
            scrollTrigger: { trigger: el, start: 'top 88%' },
            opacity: 0, y: 40,
            stagger: 0.1, duration: 1.1, ease: 'power3.out',
        });
    });

    // ============================================================
    // 6. VIDEO BACKGROUND — Smooth Parallax (No scrub stutter)
    // ============================================================
    const video = document.getElementById('hero-video');

    if (video) {
        // Ensure video is playing fluidly (handled by HTML autoplay, but double check)
        video.play().catch(() => {});
        
        function setupOverlayTexts() {
            const tl = gsap.timeline({
                scrollTrigger: {
                    trigger: '.video-scroll-container',
                    start:   'top top',
                    end:     'bottom bottom',
                    scrub:   2.5,
                }
            });

            tl.to('.video-text-0', {
                opacity: 0, y: -40, duration: 0.12, ease: 'power2.inOut'
            }, 0.0);

            tl.fromTo('.video-text-1',
                { opacity: 0, y: 30 },
                { opacity: 1, y: 0, duration: 0.1, ease: 'power2.out' },
            0.18);
            tl.to('.video-text-1', {
                opacity: 0, y: -30, duration: 0.1, ease: 'power2.in'
            }, 0.42);

            tl.fromTo('.video-text-2',
                { opacity: 0, y: 30 },
                { opacity: 1, y: 0, duration: 0.1, ease: 'power2.out' },
            0.58);
            tl.to('.video-text-2', {
                opacity: 0, y: -30, duration: 0.1, ease: 'power2.in'
            }, 0.82);

            tl.to('.video-sticky-wrapper', {
                opacity: 0, scale: 0.95, duration: 0.1
            }, 0.92);
        }

        setupOverlayTexts();
    }

    // ============================================================
    // 7. STATS ITEMS
    // ============================================================
    document.querySelectorAll('.stat-item').forEach((item, i) => {
        gsap.fromTo(item,
            { opacity: 0, y: 20 },
            {
                scrollTrigger: { trigger: item, start: 'top 90%' },
                opacity: 1, y: 0,
                duration: 0.9, ease: 'power3.out', delay: i * 0.12,
            }
        );
    });

    // ============================================================
    // 8. FEATURE CARDS
    // ============================================================
    document.querySelectorAll('.feature-item').forEach((item, i) => {
        gsap.fromTo(item,
            { opacity: 0, y: 40 },
            {
                scrollTrigger: { trigger: item, start: 'top 88%' },
                opacity: 1, y: 0,
                duration: 0.9, ease: 'power3.out', delay: (i % 3) * 0.1,
            }
        );
    });

});

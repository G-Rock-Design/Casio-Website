/* ==========================================================================
   AURA CHRONOS - HERO SECTION ENGINE & MOTION CONTROLLER
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

    /* --------------------------------------------------------------------------
       1. LENIS SMOOTH SCROLL INITIALIZATION
       -------------------------------------------------------------------------- */
    const lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        direction: 'vertical',
        gestureDirection: 'vertical',
        smooth: true,
        mouseMultiplier: 1,
        smoothTouch: false,
        touchMultiplier: 2,
    });

    function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    // Sync Lenis with GSAP ScrollTrigger
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);

    /* --------------------------------------------------------------------------
       2. REGISTER GSAP PLUGINS
       -------------------------------------------------------------------------- */
    gsap.registerPlugin(ScrollTrigger);

    const customEase = "power4.out";

    /* --------------------------------------------------------------------------
       3. CUSTOM MAGNETIC CURSOR ENGINE
       -------------------------------------------------------------------------- */
    const cursorDot = document.getElementById('cursor-dot');
    const cursorRing = document.getElementById('cursor-ring');
    
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;

    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;

        if (cursorDot) {
            cursorDot.style.left = `${mouseX}px`;
            cursorDot.style.top = `${mouseY}px`;
        }
    });

    // Smooth Lerp for Cursor Ring
    function updateCursorRing() {
        ringX += (mouseX - ringX) * 0.15;
        ringY += (mouseY - ringY) * 0.15;

        if (cursorRing) {
            cursorRing.style.left = `${ringX}px`;
            cursorRing.style.top = `${ringY}px`;
        }

        requestAnimationFrame(updateCursorRing);
    }
    updateCursorRing();

    // Hover listeners for custom cursor states
    const interactiveElements = document.querySelectorAll('a, button, [data-cursor], .side-rail-item');
    interactiveElements.forEach(el => {
        el.addEventListener('mouseenter', () => {
            const cursorType = el.getAttribute('data-cursor') || 'pointer';
            document.body.classList.add(`hovering-${cursorType}`);
        });

        el.addEventListener('mouseleave', () => {
            document.body.classList.remove('hovering-pointer', 'hovering-magnetic', 'hovering-view');
        });
    });

    // Magnetic Button Effect
    const magneticTargets = document.querySelectorAll('.magnetic-target');
    magneticTargets.forEach(btn => {
        btn.addEventListener('mousemove', (e) => {
            const rect = btn.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;

            gsap.to(btn, {
                x: x * 0.25,
                y: y * 0.25,
                duration: 0.4,
                ease: "power2.out"
            });
        });

        btn.addEventListener('mouseleave', () => {
            gsap.to(btn, {
                x: 0,
                y: 0,
                duration: 0.6,
                ease: "elastic.out(1, 0.4)"
            });
        });
    });

    /* --------------------------------------------------------------------------
       4. ENTRANCE ANIMATIONS (TYPOGRAPHY & HERO REVEAL)
       -------------------------------------------------------------------------- */
    let headlineSplit;
    if (typeof SplitType !== 'undefined' && document.getElementById('hero-headline')) {
        headlineSplit = new SplitType('#hero-headline', { types: 'lines, words, chars' });
    }

    const heroTimeline = gsap.timeline({ defaults: { ease: customEase } });

    // Entrance sequence
    heroTimeline
        .fromTo('.gsap-ghost-text', 
            { opacity: 0, scale: 0.9, y: 30 },
            { opacity: 0.45, scale: 1, y: 0, duration: 1.6 }
        )
        .fromTo('.gsap-badge-top',
            { opacity: 0, y: -20 },
            { opacity: 1, y: 0, duration: 0.8 },
            "-=1.2"
        );

    if (headlineSplit && headlineSplit.chars) {
        heroTimeline.fromTo(headlineSplit.chars,
            { y: '110%', opacity: 0 },
            { y: '0%', opacity: 1, duration: 1.1, stagger: 0.018 },
            "-=0.8"
        );
    } else {
        heroTimeline.fromTo('#hero-headline',
            { opacity: 0, y: 40 },
            { opacity: 1, y: 0, duration: 1 },
            "-=0.8"
        );
    }

    heroTimeline
        .fromTo('.gsap-desc',
            { opacity: 0, y: 25 },
            { opacity: 1, y: 0, duration: 0.9 },
            "-=0.7"
        )
        .fromTo('.gsap-cta-group',
            { opacity: 0, y: 20 },
            { opacity: 1, y: 0, duration: 0.8, stagger: 0.15 },
            "-=0.6"
        )
        .fromTo('.gsap-video-frame',
            { opacity: 0, scale: 0.88, rotationX: 10 },
            { opacity: 1, scale: 1, rotationX: 0, duration: 1.4 },
            "-=1.1"
        )
        .fromTo('.gsap-spec-card',
            { opacity: 0, x: 30 },
            { opacity: 1, x: 0, duration: 0.8, stagger: 0.12 },
            "-=0.8"
        );

    /* --------------------------------------------------------------------------
       5. APPLE-STYLE HIGH PERFORMANCE VIDEO SCRUBBING ENGINE
       -------------------------------------------------------------------------- */
    const heroVideo = document.getElementById('hero-video');
    const heroPinSection = document.getElementById('hero-pin');

    if (heroVideo && heroPinSection) {

        const initVideoScrub = () => {
            const videoDuration = heroVideo.duration || 1;
            let targetVideoTime = 0;
            let currentVideoTime = 0;

            // GSAP ScrollTrigger for Pinned Hero
            ScrollTrigger.matchMedia({
                
                // Desktop Breakpoint (Smooth Lerp Scrubbing)
                "(min-width: 769px)": function() {

                    const scrubTL = gsap.timeline({
                        scrollTrigger: {
                            trigger: heroPinSection,
                            start: "top top",
                            end: "+=350%", // Pins for 3.5x viewport height
                            pin: true,
                            scrub: true,
                            anticipatePin: 1,
                            onUpdate: (self) => {
                                // Compute video time target based on scroll progress
                                targetVideoTime = self.progress * videoDuration;
                                
                                // Scroll Progress Bar update
                                const progressBar = document.getElementById('scroll-progress');
                                if (progressBar) {
                                    progressBar.style.width = `${self.progress * 100}%`;
                                }
                            }
                        }
                    });

                    // Synchronized visual transitions during scroll scrub
                    scrubTL
                        // Stage 1: Headline transform & Ghost text movement
                        .to('#hero-headline', { opacity: 0.15, y: -60, filter: "blur(4px)", ease: "none" }, 0)
                        .to('.gsap-ghost-text', { y: -180, opacity: 0.1, ease: "none" }, 0)
                        
                        // Stage 2: Video frame expands slightly and glows
                        .to('.gsap-video-frame', { scale: 1.05, boxShadow: "0 40px 100px rgba(0,0,0,0.25)", ease: "none" }, 0.2)
                        
                        // Stage 3: Side specs float & highlight
                        .to('.gsap-spec-card', { y: -30, opacity: 0.9, stagger: 0.1, ease: "none" }, 0.3)
                        
                        // Stage 4: Bottom Feature Panel reveals as scrub approaches completion
                        .fromTo('#hero-features-panel', 
                            { opacity: 0, y: 60, scale: 0.95 },
                            { opacity: 1, y: 0, scale: 1, ease: "power2.out" }, 
                            0.6
                        );

                    // Frame-accurate Video Lerp RAF loop (60 FPS smooth forward & backward)
                    let animationFrameId;
                    function updateVideoScrubLoop() {
                        if (Math.abs(targetVideoTime - currentVideoTime) > 0.001) {
                            // Lerp factor 0.12 ensures buttery smooth transition without HTML5 seek stutters
                            currentVideoTime += (targetVideoTime - currentVideoTime) * 0.12;
                            
                            // Bounds safety check
                            if (currentVideoTime < 0) currentVideoTime = 0;
                            if (currentVideoTime > videoDuration) currentVideoTime = videoDuration;

                            heroVideo.currentTime = currentVideoTime;
                        }

                        animationFrameId = requestAnimationFrame(updateVideoScrubLoop);
                    }
                    updateVideoScrubLoop();

                    return () => {
                        cancelAnimationFrame(animationFrameId);
                    };
                },

                // Mobile Breakpoint (Performance-Optimized Loop)
                "(max-width: 768px)": function() {
                    heroVideo.loop = true;
                    heroVideo.play().catch(() => {});

                    ScrollTrigger.create({
                        trigger: heroPinSection,
                        start: "top top",
                        end: "+=120%",
                        pin: true,
                        scrub: true
                    });
                }
            });
        };

        // Ensure metadata is loaded before starting video scrub
        if (heroVideo.readyState >= 1) {
            initVideoScrub();
        } else {
            heroVideo.addEventListener('loadedmetadata', initVideoScrub, { once: true });
        }
    }

    /* --------------------------------------------------------------------------
       6. MOUSE PARALLAX TILT EFFECT
       -------------------------------------------------------------------------- */
    const heroSection = document.getElementById('hero-pin');
    const videoFrame = document.querySelector('.gsap-video-frame');
    const ghostText = document.querySelector('.gsap-ghost-text');

    if (heroSection && videoFrame) {
        heroSection.addEventListener('mousemove', (e) => {
            const { clientX, clientY } = e;
            const centerX = window.innerWidth / 2;
            const centerY = window.innerHeight / 2;

            const rotateX = ((clientY - centerY) / centerY) * -6; // max 6 deg
            const rotateY = ((clientX - centerX) / centerX) * 6;  // max 6 deg

            gsap.to(videoFrame, {
                rotateX: rotateX,
                rotateY: rotateY,
                duration: 0.8,
                ease: "power2.out"
            });

            if (ghostText) {
                gsap.to(ghostText, {
                    x: (clientX - centerX) * -0.04,
                    y: (clientY - centerY) * -0.04,
                    duration: 1,
                    ease: "power2.out"
                });
            }
        });

        heroSection.addEventListener('mouseleave', () => {
            gsap.to(videoFrame, {
                rotateX: 0,
                rotateY: 0,
                duration: 1,
                ease: "elastic.out(1, 0.4)"
            });

            if (ghostText) {
                gsap.to(ghostText, {
                    x: 0,
                    y: 0,
                    duration: 1,
                    ease: "power2.out"
                });
            }
        });
    }

    /* --------------------------------------------------------------------------
       7. WATCH FINISH SELECTOR (INTERACTIVE COLOR & AMBIENT LIGHT)
       -------------------------------------------------------------------------- */
    const finishButtons = document.querySelectorAll('[data-finish]');
    const ambientGlow = document.getElementById('ambient-glow');
    const finishLabel = document.getElementById('finish-active-label');

    const finishGlowMap = {
        titanium: 'radial-gradient(circle, rgba(120, 113, 108, 0.35) 0%, rgba(234, 234, 229, 0) 70%)',
        graphite: 'radial-gradient(circle, rgba(28, 25, 23, 0.45) 0%, rgba(234, 234, 229, 0) 70%)',
        silver: 'radial-gradient(circle, rgba(255, 255, 255, 0.85) 0%, rgba(234, 234, 229, 0) 70%)'
    };

    finishButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const finish = btn.getAttribute('data-finish');

            // Toggle active pill styling
            finishButtons.forEach(b => {
                b.classList.remove('bg-stone-900', 'text-white', 'shadow-md');
                b.classList.add('bg-white/80', 'text-stone-700');
            });
            btn.classList.remove('bg-white/80', 'text-stone-700');
            btn.classList.add('bg-stone-900', 'text-white', 'shadow-md');

            // Update ambient glow color
            if (ambientGlow && finishGlowMap[finish]) {
                ambientGlow.style.background = finishGlowMap[finish];
            }

            // Update active label text
            if (finishLabel) {
                const labels = {
                    titanium: 'Raw Titanium Grade 5',
                    graphite: 'Obsidian Black DLC',
                    silver: 'Alpine Silver Matte'
                };
                finishLabel.textContent = labels[finish] || finish;
            }
        });
    });

    /* --------------------------------------------------------------------------
       8. SPECIFICATION MODAL HELPERS
       -------------------------------------------------------------------------- */
    window.openSpecModal = function() {
        const modal = document.getElementById('spec-modal');
        if (!modal) return;
        modal.classList.remove('opacity-0', 'pointer-events-none');
        const content = modal.querySelector('.modal-content');
        if (content) {
            content.classList.remove('scale-95');
            content.classList.add('scale-100');
        }
    };

    window.closeSpecModal = function() {
        const modal = document.getElementById('spec-modal');
        if (!modal) return;
        modal.classList.add('opacity-0', 'pointer-events-none');
        const content = modal.querySelector('.modal-content');
        if (content) {
            content.classList.remove('scale-100');
            content.classList.add('scale-95');
        }
    };

    // Close Modal on ESC key
    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            window.closeSpecModal();
        }
    });

});

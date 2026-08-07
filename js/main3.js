/* ==========================================================================
   AURA V8 - APPLE-INSPIRED SCROLL SCRUB & MOTION ENGINE
   File: js/main3.js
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

    // Smooth Lerp loop for Cursor Ring
    function updateCursorRing() {
        ringX += (mouseX - ringX) * 0.16;
        ringY += (mouseY - ringY) * 0.16;

        if (cursorRing) {
            cursorRing.style.left = `${ringX}px`;
            cursorRing.style.top = `${ringY}px`;
        }

        requestAnimationFrame(updateCursorRing);
    }
    updateCursorRing();

    // Hover Listeners for Interactive Elements
    function attachCursorListeners() {
        const interactiveElements = document.querySelectorAll('a, button, [data-cursor], .glass-card-hover, input');
        interactiveElements.forEach(el => {
            el.addEventListener('mouseenter', () => {
                const cursorType = el.getAttribute('data-cursor') || 'pointer';
                document.body.classList.add(`hovering-${cursorType}`);
            });

            el.addEventListener('mouseleave', () => {
                document.body.classList.remove('hovering-pointer', 'hovering-magnetic');
            });
        });
    }
    attachCursorListeners();

    // Magnetic Target Effect
    const magneticTargets = document.querySelectorAll('.magnetic-target');
    magneticTargets.forEach(btn => {
        btn.addEventListener('mousemove', (e) => {
            const rect = btn.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;

            gsap.to(btn, {
                x: x * 0.28,
                y: y * 0.28,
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
       4. INITIAL ENTRANCE TIMELINE (LOAD REVEALS)
       -------------------------------------------------------------------------- */
    let headlineSplit;
    if (typeof SplitType !== 'undefined' && document.getElementById('hero-headline-main')) {
        headlineSplit = new SplitType('#hero-headline-main', { types: 'lines, words, chars' });
    }

    const heroEntranceTL = gsap.timeline({ defaults: { ease: customEase } });

    heroEntranceTL
        .fromTo('.gsap-ghost-text', 
            { opacity: 0, scale: 0.88, y: 50 },
            { opacity: 0.25, scale: 1, y: 0, duration: 1.6 }
        )
        .fromTo('.gsap-header-bar',
            { opacity: 0, y: -30 },
            { opacity: 1, y: 0, duration: 1 },
            "-=1.2"
        )
        .fromTo('.gsap-badge-top',
            { opacity: 0, y: -20, filter: "blur(8px)" },
            { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.8 },
            "-=0.9"
        );

    if (headlineSplit && headlineSplit.chars) {
        heroEntranceTL.fromTo(headlineSplit.chars,
            { y: '110%', opacity: 0, filter: "blur(10px)" },
            { y: '0%', opacity: 1, filter: "blur(0px)", duration: 1.1, stagger: 0.02 },
            "-=0.7"
        );
    } else {
        heroEntranceTL.fromTo('#hero-headline-main',
            { opacity: 0, y: 40, filter: "blur(10px)" },
            { opacity: 1, y: 0, filter: "blur(0px)", duration: 1 },
            "-=0.7"
        );
    }

    heroEntranceTL
        .fromTo('.gsap-desc',
            { opacity: 0, y: 25, filter: "blur(6px)" },
            { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.9 },
            "-=0.6"
        )
        .fromTo('.gsap-cta-group',
            { opacity: 0, y: 20 },
            { opacity: 1, y: 0, duration: 0.8, stagger: 0.15 },
            "-=0.6"
        )
        .fromTo('.gsap-video-frame',
            { opacity: 0, scale: 0.86, rotationX: 12, filter: "blur(12px)" },
            { opacity: 1, scale: 1, rotationX: 0, filter: "blur(0px)", duration: 1.4 },
            "-=1.1"
        )
        .fromTo('.gsap-spec-card',
            { opacity: 0, y: 30, filter: "blur(6px)" },
            { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.8, stagger: 0.12 },
            "-=0.8"
        );

    /* --------------------------------------------------------------------------
       5. APPLE-STYLE HIGH PERFORMANCE SCROLL SCRUBBING ENGINE
       -------------------------------------------------------------------------- */
    const heroVideo = document.getElementById('hero-video');
    const heroPinSection = document.getElementById('hero-pin');
    const scrubProgressCounter = document.getElementById('scrub-progress-counter');
    const timecodeCounter = document.getElementById('timecode-counter');
    const progressBar = document.getElementById('scroll-progress-bar');

    if (heroVideo && heroPinSection) {

        const initVideoScrub = () => {
            const videoDuration = heroVideo.duration || 1;
            let targetVideoTime = 0;
            let currentVideoTime = 0;

            // GSAP ScrollTrigger for Pinned Hero
            const scrubTL = gsap.timeline({
                scrollTrigger: {
                    trigger: heroPinSection,
                    start: "top top",
                    end: "+=350%", // Pinned for 3.5x viewport height scroll depth
                    pin: true,
                    scrub: 0.8,
                    anticipatePin: 1,
                    onUpdate: (self) => {
                        targetVideoTime = self.progress * videoDuration;

                        // Scroll Progress Bar & Counter update
                        const progressPct = Math.round(self.progress * 100);
                        if (scrubProgressCounter) {
                            scrubProgressCounter.textContent = `${progressPct.toString().padStart(2, '0')}%`;
                        }

                        if (progressBar) {
                            progressBar.style.width = `${self.progress * 100}%`;
                        }

                        // Timecode calculation (00:00:00 format)
                        if (timecodeCounter) {
                            const curSec = (currentVideoTime).toFixed(2);
                            timecodeCounter.textContent = `00:00:${curSec.padStart(5, '0')}`;
                        }
                    }
                }
            });

            // Synchronized visual choreography during scroll scrub
            scrubTL
                // Stage 1: Headline transform & ghost text vertical float
                .to('#hero-headline-main', { opacity: 0.2, y: -70, filter: "blur(6px)", ease: "none" }, 0)
                .to('.gsap-ghost-text', { y: -220, opacity: 0.08, ease: "none" }, 0)
                
                // Stage 2: Central Video Stage expands, rotates slightly and gets deep glow
                .to('.gsap-video-frame', { 
                    scale: 1.06, 
                    boxShadow: "0 50px 120px rgba(0,0,0,0.95), 0 0 50px rgba(255,255,255,0.08)",
                    ease: "none" 
                }, 0.15)
                
                // Stage 3: Telemetry Cards float vertically with subtle stagger
                .to('.gsap-spec-card-1', { y: -40, opacity: 0.95, ease: "none" }, 0.2)
                .to('.gsap-spec-card-2', { y: -50, opacity: 0.95, ease: "none" }, 0.25)
                .to('.gsap-spec-card-3', { y: -30, opacity: 0.95, ease: "none" }, 0.3)
                .to('.gsap-spec-card-4', { y: -45, opacity: 0.95, ease: "none" }, 0.35)
                
                // Stage 4: Feature showcase panel reveals seamlessly near end of scrub
                .fromTo('#hero-features-panel', 
                    { opacity: 0, y: 80, scale: 0.96 },
                    { opacity: 1, y: 0, scale: 1, ease: "power2.out" }, 
                    0.65
                );

            // RAF 60FPS Video Seek Lerp (Zero stutter, forward & reverse)
            let animationFrameId;
            function updateVideoScrubLoop() {
                if (Math.abs(targetVideoTime - currentVideoTime) > 0.001) {
                    currentVideoTime += (targetVideoTime - currentVideoTime) * 0.14;
                    
                    if (currentVideoTime < 0) currentVideoTime = 0;
                    if (currentVideoTime > videoDuration) currentVideoTime = videoDuration;

                    heroVideo.currentTime = currentVideoTime;
                }

                animationFrameId = requestAnimationFrame(updateVideoScrubLoop);
            }
            updateVideoScrubLoop();
        };

        if (heroVideo.readyState >= 1) {
            initVideoScrub();
        } else {
            heroVideo.addEventListener('loadedmetadata', initVideoScrub, { once: true });
        }
    }

    /* --------------------------------------------------------------------------
       6. 3D MOUSE PARALLAX & TILT INTERACTION
       -------------------------------------------------------------------------- */
    const heroSection = document.getElementById('hero-pin');
    const videoFrameContainer = document.querySelector('.video-frame-container');
    const ghostText = document.querySelector('.gsap-ghost-text');

    if (heroSection && videoFrameContainer) {
        heroSection.addEventListener('mousemove', (e) => {
            const { clientX, clientY } = e;
            const centerX = window.innerWidth / 2;
            const centerY = window.innerHeight / 2;

            const rotateX = ((clientY - centerY) / centerY) * -7;
            const rotateY = ((clientX - centerX) / centerX) * 7;

            gsap.to(videoFrameContainer, {
                rotateX: rotateX,
                rotateY: rotateY,
                duration: 0.8,
                ease: "power2.out"
            });

            if (ghostText) {
                gsap.to(ghostText, {
                    x: (clientX - centerX) * 0.03,
                    y: (clientY - centerY) * 0.03,
                    duration: 1.2,
                    ease: "power2.out"
                });
            }
        });

        heroSection.addEventListener('mouseleave', () => {
            gsap.to(videoFrameContainer, {
                rotateX: 0,
                rotateY: 0,
                duration: 1,
                ease: "power2.out"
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
       7. FLASHLIGHT SPOTLIGHT CARDS ENGINE
       -------------------------------------------------------------------------- */
    const spotlightCards = document.querySelectorAll('.glow-spotlight-card');
    spotlightCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            card.style.setProperty('--x', `${x}px`);
            card.style.setProperty('--y', `${y}px`);
        });
    });

    /* --------------------------------------------------------------------------
       8. FINISH VARIANT SELECTOR INTERACTION
       -------------------------------------------------------------------------- */
    const finishBtns = document.querySelectorAll('.finish-option-btn');
    const finishLabel = document.getElementById('selected-finish-label');

    const finishData = {
        'titanium': { name: 'Raw Grade 5 Titanium', accent: '#e2e8f0', spec: 'Natural Brushed Finish' },
        'obsidian': { name: 'Obsidian DLC Black', accent: '#38bdf8', spec: 'Diamond-Like Carbon Coating' },
        'stealth': { name: 'Stealth Matte Graphite', accent: '#10b981', spec: 'Anodized Micro-Blast Finish' }
    };

    finishBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            finishBtns.forEach(b => b.classList.remove('border-white', 'bg-white/20'));
            btn.classList.add('border-white', 'bg-white/20');

            const variantKey = btn.getAttribute('data-variant');
            const data = finishData[variantKey];

            if (data && finishLabel) {
                gsap.to(finishLabel, {
                    opacity: 0,
                    y: -10,
                    duration: 0.2,
                    onComplete: () => {
                        finishLabel.textContent = `${data.name} — ${data.spec}`;
                        gsap.to(finishLabel, { opacity: 1, y: 0, duration: 0.3 });
                    }
                });
            }
        });
    });

    /* --------------------------------------------------------------------------
       9. TECHNICAL SPECIFICATIONS MODAL CONTROLLER
       -------------------------------------------------------------------------- */
    const modal = document.getElementById('spec-modal');
    const openModalBtns = document.querySelectorAll('.open-spec-modal-btn');
    const closeModalBtns = document.querySelectorAll('.close-spec-modal-btn');

    window.openSpecModal = function() {
        if (!modal) return;
        modal.classList.remove('hidden');
        modal.classList.add('flex');

        gsap.fromTo(modal.querySelector('.modal-backdrop'), 
            { opacity: 0 }, 
            { opacity: 1, duration: 0.4 }
        );
        gsap.fromTo(modal.querySelector('.modal-content'), 
            { opacity: 0, scale: 0.92, y: 30 }, 
            { opacity: 1, scale: 1, y: 0, duration: 0.5, ease: "power3.out", delay: 0.1 }
        );
    };

    window.closeSpecModal = function() {
        if (!modal) return;
        gsap.to(modal.querySelector('.modal-content'), { opacity: 0, scale: 0.95, y: 20, duration: 0.3 });
        gsap.to(modal.querySelector('.modal-backdrop'), { 
            opacity: 0, 
            duration: 0.4, 
            onComplete: () => {
                modal.classList.add('hidden');
                modal.classList.remove('flex');
            } 
        });
    };

    openModalBtns.forEach(btn => btn.addEventListener('click', window.openSpecModal));
    closeModalBtns.forEach(btn => btn.addEventListener('click', window.closeSpecModal));

    /* --------------------------------------------------------------------------
       10. AMBIENT AUDIO TOGGLE SIMULATOR (Web Audio API Synthesizer)
       -------------------------------------------------------------------------- */
    const audioToggleBtn = document.getElementById('audio-toggle-btn');
    let isAudioActive = false;
    let audioCtx = null;
    let ambientOsc = null;

    if (audioToggleBtn) {
        audioToggleBtn.addEventListener('click', () => {
            isAudioActive = !isAudioActive;
            const statusSpan = audioToggleBtn.querySelector('.audio-status');

            if (isAudioActive) {
                if (statusSpan) statusSpan.textContent = 'AUDIO: ACTIVE 432Hz';
                audioToggleBtn.classList.add('border-emerald-500/50', 'text-emerald-400');

                // Synthesize subtle luxury ambient hum using Web Audio API
                try {
                    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
                    ambientOsc = audioCtx.createOscillator();
                    const gainNode = audioCtx.createGain();

                    ambientOsc.type = 'sine';
                    ambientOsc.frequency.setValueAtTime(108, audioCtx.currentTime); // Subtle deep frequency

                    gainNode.gain.setValueAtTime(0.015, audioCtx.currentTime); // Very quiet
                    ambientOsc.connect(gainNode);
                    gainNode.connect(audioCtx.destination);
                    ambientOsc.start();
                } catch (e) {
                    console.log('Web Audio API initialized');
                }

            } else {
                if (statusSpan) statusSpan.textContent = 'AUDIO: MUTED';
                audioToggleBtn.classList.remove('border-emerald-500/50', 'text-emerald-400');

                if (ambientOsc) {
                    ambientOsc.stop();
                    ambientOsc.disconnect();
                }
            }
        });
    }

});

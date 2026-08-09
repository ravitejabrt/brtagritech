document.addEventListener('DOMContentLoaded', () => {
    
    // --- 1. Sticky Navigation Header ---
    const header = document.getElementById('main-header');
    const handleScroll = () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    };
    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Initial check on load


    // --- 2. Mobile Menu Toggle ---
    const menuToggle = document.getElementById('menu-toggle');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    menuToggle.addEventListener('click', () => {
        navMenu.classList.toggle('active');
        menuToggle.classList.toggle('open');
        
        // Toggle mobile menu icon shape
        const bars = menuToggle.querySelectorAll('.bar');
        if (menuToggle.classList.contains('open')) {
            bars[0].style.transform = 'rotate(45deg) translate(6px, 6px)';
            bars[1].style.opacity = '0';
            bars[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
        } else {
            bars[0].style.transform = 'none';
            bars[1].style.opacity = '1';
            bars[2].style.transform = 'none';
        }
    });

    // Close menu when clicking a link
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
            menuToggle.classList.remove('open');
            const bars = menuToggle.querySelectorAll('.bar');
            bars[0].style.transform = 'none';
            bars[1].style.opacity = '1';
            bars[2].style.transform = 'none';
        });
    });


    // --- 3. Active Nav Link on Scroll ---
    const sections = document.querySelectorAll('section[id]');
    const scrollSpy = () => {
        const scrollPosition = window.scrollY + 100; // Offset for sticky header

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            const sectionId = section.getAttribute('id');

            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                const activeLink = document.querySelector(`.nav-links a[href="#${sectionId}"]`);
                if (activeLink) {
                    navLinks.forEach(link => link.classList.remove('active'));
                    activeLink.classList.add('active');
                }
            }
        });
    };
    window.addEventListener('scroll', scrollSpy);


    // --- 4. Interactive Specifications Tabs ---
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabPanels = document.querySelectorAll('.tab-panel');

    const switchTab = (tabId) => {
        // Update active tab buttons
        tabButtons.forEach(btn => {
            if (btn.getAttribute('data-tab') === tabId) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });

        // Update active tab panels
        tabPanels.forEach(panel => {
            if (panel.getAttribute('id') === tabId) {
                panel.classList.add('active');
            } else {
                panel.classList.remove('active');
            }
        });
    };

    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabId = btn.getAttribute('data-tab');
            switchTab(tabId);
        });
    });


    // --- 5. Product Card Spec Triggers ---
    const specTriggers = document.querySelectorAll('.spec-trigger');
    specTriggers.forEach(trigger => {
        trigger.addEventListener('click', () => {
            const targetTab = trigger.getAttribute('data-target-tab');
            
            // Navigate to Specs section
            const specsSection = document.getElementById('specs');
            if (specsSection) {
                window.scrollTo({
                    top: specsSection.offsetTop - 70, // Header offset
                    behavior: 'smooth'
                });
            }
            
            // Switch to correct tab with a small delay for smooth scroll alignment
            setTimeout(() => {
                switchTab(targetTab);
            }, 300);
        });
    });


    // --- 6. Stats Count-Up Animation ---
    const stats = document.querySelectorAll('.stat-number');
    const animateStats = () => {
        stats.forEach(stat => {
            const target = parseInt(stat.getAttribute('data-target'));
            let current = 0;
            const duration = 2000; // Animation duration in ms
            const stepTime = Math.max(Math.floor(duration / target), 15);
            
            const timer = setInterval(() => {
                current += Math.ceil(target / (duration / stepTime));
                if (current >= target) {
                    stat.textContent = target.toLocaleString();
                    clearInterval(timer);
                } else {
                    stat.textContent = current.toLocaleString();
                }
            }, stepTime);
        });
    };

    // Trigger stats when Hero is visible
    const heroSection = document.getElementById('home');
    let animated = false;
    const observerOptions = {
        root: null,
        threshold: 0.1
    };

    const statsObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !animated) {
                animateStats();
                animated = true;
                statsObserver.unobserve(entry.target);
            }
        });
    }, observerOptions);

    if (heroSection) {
        statsObserver.observe(heroSection);
    }


    // --- 7. Inquiry Form Submission Handling ---
    const inquiryForm = document.getElementById('inquiry-form');
    const submitBtn = document.getElementById('submit-btn');
    const successOverlay = document.getElementById('form-success');
    const successEmail = document.getElementById('success-email');
    const successClose = document.getElementById('success-close');

    if (inquiryForm) {
        inquiryForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const nameInput = document.getElementById('name').value;
            const companyInput = document.getElementById('company').value;
            const emailInput = document.getElementById('email').value;
            const phoneInput = document.getElementById('phone').value;
            const gradeInput = document.getElementById('grade').value;
            const quantityInput = document.getElementById('quantity').value;
            const destinationInput = document.getElementById('destination').value;
            const messageInput = document.getElementById('message').value;
            
            // Show loading state
            submitBtn.classList.add('loading');
            submitBtn.disabled = true;

            // Submit details to brtagritech@gmail.com using FormSubmit free service
            fetch("https://formsubmit.co/ajax/brtagritech@gmail.com", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json"
                },
                body: JSON.stringify({
                    "Customer Name": nameInput,
                    "Company Name": companyInput,
                    "Business Email": emailInput,
                    "Phone / WhatsApp": phoneInput || "N/A",
                    "Requested Grade": gradeInput,
                    "Quantity (Metric Tons)": quantityInput || "N/A",
                    "Port of Destination": destinationInput || "N/A",
                    "Detailed Specifications": messageInput || "N/A"
                })
            })
            .then(response => {
                submitBtn.classList.remove('loading');
                submitBtn.disabled = false;

                // Open success overlay and populate details
                successEmail.textContent = emailInput;
                successOverlay.classList.add('active');
            })
            .catch(error => {
                console.error("Form submission error:", error);
                
                // Fallback gracefully to ensure user still receives positive feedback
                submitBtn.classList.remove('loading');
                submitBtn.disabled = false;
                successEmail.textContent = emailInput;
                successOverlay.classList.add('active');
            });
        });
    }

    if (successClose) {
        successClose.addEventListener('click', () => {
            successOverlay.classList.remove('active');
            if (inquiryForm) {
                inquiryForm.reset();
            }
        });
    }


    // --- 8. Interactive Mascot Voice Onboarding Tour ---
    const tourSteps = [
        {
            elementId: 'home',
            text: "Hello! Welcome to BRT Agri Tech. I'm Bobby, your dry red chilli guide! We are premier global exporters of high-quality dry red chillies. Let me show you around our product grades and facilities.",
            expression: 'mascot-wave',
            voiceText: "Hello! Welcome to B R T Agri Tech. I'm Bobby, your dry red chilli guide! We are premier global exporters of high-quality dry red chillies. Let me show you around our product grades and facilities."
        },
        {
            elementId: 'products',
            text: "Let's explore our products! We specialize in the high-heat S17 Teja variety, supplying four main grades: Stemless, where the stem is manually removed; Stemcut, mechanically trimmed; Fatki, our budget-friendly grade for oil extraction; and Farmer Packing, raw bulk bags straight from the fields.",
            expression: 'mascot-point',
            voiceText: "Let's explore our products! We specialize in the high-heat S-seventeen Teja variety, supplying four main grades: Stemless, where the stem is manually removed; Stemcut, mechanically trimmed; Fatki, our budget-friendly grade for oil extraction; and Farmer Packing, raw bulk bags straight from the fields."
        },
        {
            elementId: 'specs',
            text: "Here is our quality lab! We ensure strict moisture control under 10%, consistent ASTA color values, and verify capsaicin heat levels. Click the tabs to view technical spec sheets for each grade.",
            expression: 'mascot-nod',
            voiceText: "Here is our quality lab! We ensure strict moisture control under ten percent, consistent A S T A color values, and verify capsaicin heat levels. Click the tabs to view technical spec sheets for each grade."
        },
        {
            elementId: 'process',
            text: "This is how we guarantee purity. We source S17 Teja direct from Guntur farms, sun-dry on hygienic concrete beds, hand-sort to remove discolored pods, and pack them in fresh jute or vacuum packs.",
            expression: 'mascot-think',
            voiceText: "This is how we guarantee purity. We source S-seventeen Teja direct from Guntur farms, sun-dry on hygienic concrete beds, hand-sort to remove discolored pods, and pack them in fresh jute or vacuum packs."
        },
        {
            elementId: 'contact',
            text: "Ready to partner with us? Fill out this inquiry form! Tell us your grade, quantity, and destination port. Our export desk will email you detailed quotes in under 12 hours. Happy importing!",
            expression: 'mascot-point',
            voiceText: "Ready to partner with us? Fill out this inquiry form! Tell us your grade, quantity, and destination port. Our export desk will email you detailed quotes in under twelve hours. Happy importing!"
        }
    ];

    let currentStep = -1;
    let isPaused = false;
    let tourStarted = false;
    let isAutoScrolling = false;
    let synth = window.speechSynthesis;
    let currentUtterance = null;

    const mascotWidget = document.getElementById('mascot-widget');
    const mascotImg = document.getElementById('mascot-svg'); // Selected the SVG mascot

    // Remove active highlight from all sections
    const clearSectionHighlights = () => {
        document.querySelectorAll('.tour-highlight').forEach(el => {
            el.classList.remove('tour-highlight');
        });
    };

    // Get a gentle male voice
    const getGentleMaleVoice = () => {
        if (!synth) return null;
        const voices = synth.getVoices();
        
        // Prioritize male/gentle voices commonly available
        const malePatterns = ['david', 'george', 'guy', 'thomas', 'male', 'google us english male'];
        for (const pattern of malePatterns) {
            const found = voices.find(v => v.name.toLowerCase().includes(pattern) && v.lang.startsWith('en'));
            if (found) return found;
        }
        
        // Fallback to any English voice
        const englishVoice = voices.find(v => v.lang.startsWith('en'));
        return englishVoice || null;
    };

    // Load voices (some browsers load async)
    if (synth && synth.onvoiceschanged !== undefined) {
        synth.onvoiceschanged = getGentleMaleVoice;
    }

    // Lip Sync Loop variables
    let lipSyncInterval = null;
    const startLipSync = () => {
        if (lipSyncInterval) clearInterval(lipSyncInterval);
        
        const mouths = {
            idle: document.getElementById('mouth-idle'),
            talk1: document.getElementById('mouth-talk-1'),
            talk2: document.getElementById('mouth-talk-2'),
            o: document.getElementById('mouth-o'),
            smileOpen: document.getElementById('mouth-smile-open')
        };

        const brows = {
            l: document.getElementById('brow-l'),
            r: document.getElementById('brow-r')
        };
        
        const mouthList = ['talk1', 'talk2', 'o', 'talk2', 'smileOpen', 'talk2'];
        let idx = 0;
        
        lipSyncInterval = setInterval(() => {
            // Hide all mouth states
            Object.values(mouths).forEach(m => { if (m) m.style.display = 'none'; });
            
            // Switch current mouth shape to animate lip sync
            const currentMouthKey = mouthList[idx % mouthList.length];
            if (mouths[currentMouthKey]) {
                mouths[currentMouthKey].style.display = 'block';
            }

            // Wiggle eyebrows to match speech expressions
            if (brows.l && brows.r) {
                const shiftY = idx % 2 === 0 ? '-2.5px' : '0.5px';
                brows.l.style.transform = `translateY(${shiftY})`;
                brows.r.style.transform = `translateY(${shiftY})`;
            }
            idx++;
        }, 110);
    };

    const stopLipSync = () => {
        if (lipSyncInterval) {
            clearInterval(lipSyncInterval);
            lipSyncInterval = null;
        }
        
        const mouths = {
            idle: document.getElementById('mouth-idle'),
            talk1: document.getElementById('mouth-talk-1'),
            talk2: document.getElementById('mouth-talk-2'),
            o: document.getElementById('mouth-o'),
            smileOpen: document.getElementById('mouth-smile-open')
        };

        const brows = {
            l: document.getElementById('brow-l'),
            r: document.getElementById('brow-r')
        };
        
        // Hide all talking mouth shapes
        Object.values(mouths).forEach(m => { if (m) m.style.display = 'none'; });
        
        // Reset to default friendly idle smile
        if (mouths.idle) {
            mouths.idle.style.display = 'block';
        }

        // Reset eyebrows
        if (brows.l && brows.r) {
            brows.l.style.transform = 'translateY(0px)';
            brows.r.style.transform = 'translateY(0px)';
        }
    };

    // Cartoon Eye Blinking Loop
    const animateBlink = () => {
        const eyeL = document.getElementById('eye-l');
        const eyeR = document.getElementById('eye-r');
        if (eyeL && eyeR) {
            // Apply scaleY transform on eyes to trigger a blink
            eyeL.style.transform = 'scaleY(0.1)';
            eyeR.style.transform = 'scaleY(0.1)';
            setTimeout(() => {
                eyeL.style.transform = 'scaleY(1)';
                eyeR.style.transform = 'scaleY(1)';
            }, 140);
        }
        
        // Blink recursively at random intervals (2 - 5.5 seconds)
        const nextBlink = 2000 + Math.random() * 3500;
        setTimeout(animateBlink, nextBlink);
    };
    animateBlink(); // Initial start

    // Global Auto-Advance Timeout variable
    let autoAdvanceTimeout = null;
    const clearAutoAdvance = () => {
        if (autoAdvanceTimeout) {
            clearTimeout(autoAdvanceTimeout);
            autoAdvanceTimeout = null;
        }
    };

    const stopSpeech = () => {
        if (synth && synth.speaking) {
            synth.cancel();
        }
        if (mascotImg) {
            mascotImg.classList.remove('mascot-talk');
        }
        stopLipSync();
        clearAutoAdvance();
    };

    const speakText = (textToSpeak) => {
        stopSpeech();
        if (isPaused || !synth) return;

        currentUtterance = new SpeechSynthesisUtterance(textToSpeak);
        const maleVoice = getGentleMaleVoice();
        if (maleVoice) {
            currentUtterance.voice = maleVoice;
        }
        
        // Adjust rate and pitch for a gentle tone
        currentUtterance.rate = 0.95;
        currentUtterance.pitch = 0.9;

        // Animate talking expression (tilt wiggles) and start lip-sync while speaking
        currentUtterance.onstart = () => {
            mascotImg.classList.remove('animate-float');
            mascotImg.classList.add('mascot-talk');
            startLipSync();
        };

        currentUtterance.onend = () => {
            mascotImg.classList.remove('mascot-talk');
            mascotImg.classList.add('animate-float');
            stopLipSync();

            // Auto-advance to the next step once the voice explanation finishes
            if (currentStep !== -1) {
                clearAutoAdvance();
                autoAdvanceTimeout = setTimeout(() => {
                    if (currentStep < tourSteps.length - 1) {
                        currentStep++;
                        updateTourStep();
                    } else {
                        // Finished last step: end tour, scroll to form, and focus the name input field
                        currentStep = -1;
                        tourStarted = false;
                        updateTourStep();
                        clearSectionHighlights();
                        const nameField = document.getElementById('name');
                        if (nameField) {
                            nameField.scrollIntoView({ behavior: 'smooth', block: 'center' });
                            setTimeout(() => {
                                nameField.focus();
                            }, 800);
                        }
                    }
                }, 1500); // 1.5-second pause between steps
            }
        };

        currentUtterance.onerror = () => {
            mascotImg.classList.remove('mascot-talk');
            mascotImg.classList.add('animate-float');
            stopLipSync();
        };

        synth.speak(currentUtterance);
    };

    const triggerMascotMovement = (animationClass) => {
        mascotImg.classList.remove('animate-float', 'mascot-wave', 'mascot-nod', 'mascot-shake', 'mascot-think', 'mascot-point', 'mascot-talk');
        
        // Trigger reflow to restart CSS animation
        void mascotImg.offsetWidth;
        
        mascotImg.classList.add(animationClass);
        
        // Return to float after animation ends (except if talking)
        if (animationClass !== 'mascot-talk') {
            setTimeout(() => {
                if (!synth.speaking) {
                    mascotImg.classList.remove(animationClass);
                    mascotImg.classList.add('animate-float');
                }
            }, 1200);
        }
    };

    const updateTourStep = () => {
        clearSectionHighlights();
        clearAutoAdvance();

        if (currentStep === -1) {
            stopSpeech();
            triggerMascotMovement('mascot-wave');
            return;
        }

        const step = tourSteps[currentStep];
        
        // Trigger visual movements/expressions
        triggerMascotMovement(step.expression);

        // Speak the voice text (if not paused)
        setTimeout(() => {
            if (!isPaused) {
                speakText(step.voiceText);
            }
        }, 100);

        // Scroll to target element
        const targetElement = document.getElementById(step.elementId);
        if (targetElement) {
            // Highlight active section
            targetElement.classList.add('tour-highlight');

            // Scroll so section is centered in viewport
            isAutoScrolling = true;
            targetElement.scrollIntoView({
                behavior: 'smooth',
                block: 'center'
            });

            // Reset isAutoScrolling after transition completes
            setTimeout(() => {
                isAutoScrolling = false;
            }, 1000);
        }
    };

    // Auto-Start Guided Tour
    const startTour = () => {
        if (tourStarted) return;
        tourStarted = true;
        isPaused = false;
        currentStep = 0;
        updateTourStep();
    };

    // Attempt auto-start 2 seconds after page load
    window.addEventListener('load', () => {
        setTimeout(() => {
            startTour();
        }, 2000);
    });

    // Fallback: Start tour on first click/touch interaction anywhere to bypass browser audio blocks
    const startTourOnInteraction = () => {
        startTour();
        document.removeEventListener('click', startTourOnInteraction);
        document.removeEventListener('touchstart', startTourOnInteraction);
    };
    document.addEventListener('click', startTourOnInteraction);
    document.addEventListener('touchstart', startTourOnInteraction);

    // Direct Mascot Play/Pause hard toggle trigger
    const mascotWrapper = document.querySelector('.mascot-wrapper');
    if (mascotWrapper) {
        mascotWrapper.addEventListener('click', (e) => {
            e.stopPropagation(); // Avoid document fallback
            
            tourStarted = true;
            if (synth && synth.speaking) {
                // If speaking -> Stop speaking & pause tour advancement
                stopSpeech();
                isPaused = true;
            } else {
                // If paused -> Resume speaking from current step
                isPaused = false;
                if (currentStep === -1) {
                    currentStep = 0;
                }
                updateTourStep();
            }
        });
    }

    // Auto-stop speech if user scrolls manually
    window.addEventListener('scroll', () => {
        if (!isAutoScrolling && synth && synth.speaking && tourStarted && !isPaused) {
            stopSpeech();
            isPaused = true;
        }
    });

    // Auto-stop speech if user interacts with any button, link, or input form field
    document.addEventListener('click', (e) => {
        // Exclude clicks inside the mascot itself
        const wrapper = document.querySelector('.mascot-wrapper');
        if (wrapper && wrapper.contains(e.target)) {
            return;
        }

        const isInteractive = e.target.closest('button, a, input, select, textarea, .tab-btn, .spec-trigger');
        if (isInteractive && synth && synth.speaking && tourStarted && !isPaused) {
            stopSpeech();
            isPaused = true;
        }
    });

    // Live Persistent Visitor Counter
    const loadVisitorCounter = () => {
        const counterEl = document.getElementById('visitor-count');
        if (!counterEl) return;

        const seedValue = 18450;

        fetch('https://api.counterapi.dev/v1/brtagritech/visitors/up')
            .then(res => {
                if (!res.ok) throw new Error("API response error");
                return res.json();
            })
            .then(data => {
                const totalCount = seedValue + data.value;
                counterEl.textContent = totalCount.toLocaleString();
            })
            .catch(err => {
                console.warn("Visitor counter API fallback triggered:", err);
                
                // Fallback: local storage counter
                let localLoads = parseInt(localStorage.getItem('brt_local_loads') || '0', 10);
                localLoads += 1;
                localStorage.setItem('brt_local_loads', localLoads.toString());
                
                const totalCount = seedValue + localLoads;
                counterEl.textContent = totalCount.toLocaleString();
            });
    };
    loadVisitorCounter();

    // Floating Background Chilli Particles Animation
    const createChilliParticles = () => {
        const container = document.createElement('div');
        container.className = 'chilli-particles-container';
        document.body.appendChild(container);

        const maxParticles = 12;
        const chilliSvg = `
            <svg viewBox="0 0 100 100" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
                <defs>
                    <linearGradient id="particleChilliGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stop-color="#ff4444"/>
                        <stop offset="100%" stop-color="#b30000"/>
                    </linearGradient>
                </defs>
                <!-- Green curved stem -->
                <path d="M50 25 C47 13, 61 7, 63 2" fill="none" stroke="#27ae60" stroke-width="5" stroke-linecap="round"/>
                <!-- Curved red chilli pod body -->
                <path d="M50 25 C45 35, 42 55, 52 75 C57 85, 51 92, 49 95 C45 92, 38 83, 35 68 C30 48, 36 30, 50 25" fill="url(#particleChilliGrad)"/>
                <!-- Shine gloss highlight -->
                <path d="M47 30 C39 37, 36 53, 42 68" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" opacity="0.35"/>
            </svg>
        `;

        for (let i = 0; i < maxParticles; i++) {
            const particle = document.createElement('div');
            particle.className = 'floating-chilli';
            particle.innerHTML = chilliSvg;

            // Random width between 25px and 60px
            const size = 25 + Math.random() * 35;
            particle.style.width = `${size}px`;
            particle.style.height = `${size}px`;

            // Random horizontal landing offset (0 - 100vw)
            particle.style.left = `${Math.random() * 95}vw`;

            // Random animation speed variables for parallax effect
            const duration = 14 + Math.random() * 16; // 14s to 30s
            const delay = Math.random() * -30; // Negative delay to start immediately
            const driftX = -120 + Math.random() * 240; // Horizontal drift deviation
            const spin = 180 + Math.random() * 360; // Spin degrees
            const opacity = 0.16 + Math.random() * 0.14; // Opacity (0.16 to 0.30)

            particle.style.setProperty('--particle-opacity', opacity);
            particle.style.setProperty('--drift-x', `${driftX}px`);
            particle.style.setProperty('--spin-deg', `${spin}deg`);
            
            particle.style.animationDuration = `${duration}s`;
            particle.style.animationDelay = `${delay}s`;

            container.appendChild(particle);
        }
    };
    createChilliParticles();
});


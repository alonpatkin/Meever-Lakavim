document.addEventListener('DOMContentLoaded', () => {
    
    // --- Mobile Navigation ---
    const menuToggle = document.querySelector('.menu-toggle');
    const mainNav = document.getElementById('main-nav');
    const navLinks = document.querySelectorAll('#nav-list a');

    function toggleMenu() {
        const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
        menuToggle.setAttribute('aria-expanded', !isExpanded);
        mainNav.classList.toggle('nav-open');
    }

    menuToggle.addEventListener('click', toggleMenu);

    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (mainNav.classList.contains('nav-open')) {
                toggleMenu();
            }
        });
    });

    // --- Footer Year ---
    document.getElementById('current-year').textContent = new Date().getFullYear();

    // --- Hero Slider ---
    const heroSlides = document.querySelectorAll('.hero-slide');
    if (heroSlides.length > 0) {
        let currentHeroIndex = 0;
        setInterval(() => {
            heroSlides[currentHeroIndex].classList.remove('active');
            currentHeroIndex = (currentHeroIndex + 1) % heroSlides.length;
            heroSlides[currentHeroIndex].classList.add('active');
        }, 6000);
    }

    // --- Image Gallery Carousel (Infinite Loop) ---
    const track = document.getElementById('gallery-track');
    const nextButton = document.querySelector('.carousel-btn.next');
    const prevButton = document.querySelector('.carousel-btn.prev');
    let isTransitioning = false;
    let autoplayInterval;

    function slideNext() {
        if (isTransitioning) return;
        isTransitioning = true;
        const slideWidth = track.firstElementChild.offsetWidth;
        const dir = document.documentElement.dir === 'rtl' ? 1 : -1;
        
        track.style.transition = 'transform 0.6s ease-in-out';
        track.style.transform = `translateX(${slideWidth * dir}px)`;

        track.addEventListener('transitionend', function handler() {
            track.removeEventListener('transitionend', handler);
            track.appendChild(track.firstElementChild);
            track.style.transition = 'none';
            track.style.transform = 'translateX(0)';
            isTransitioning = false;
        });
    }

    function slidePrev() {
        if (isTransitioning) return;
        isTransitioning = true;
        const slideWidth = track.firstElementChild.offsetWidth;
        const dir = document.documentElement.dir === 'rtl' ? 1 : -1;
        
        track.insertBefore(track.lastElementChild, track.firstElementChild);
        track.style.transition = 'none';
        track.style.transform = `translateX(${slideWidth * dir}px)`;
        
        track.offsetHeight; // Force reflow
        
        track.style.transition = 'transform 0.6s ease-in-out';
        track.style.transform = 'translateX(0)';

        track.addEventListener('transitionend', function handler() {
            track.removeEventListener('transitionend', handler);
            isTransitioning = false;
        });
    }

    if (nextButton && prevButton && track) {
        nextButton.addEventListener('click', () => {
            slideNext();
            resetAutoplay();
        });
        prevButton.addEventListener('click', () => {
            slidePrev();
            resetAutoplay();
        });
    }

    // Keyboard navigation for carousel
    track.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') {
            slidePrev();
            resetAutoplay();
        } else if (e.key === 'ArrowLeft') {
            slideNext();
            resetAutoplay();
        }
    });

    function startAutoplay() {
        autoplayInterval = setInterval(slidePrev, 4000);
    }

    function resetAutoplay() {
        clearInterval(autoplayInterval);
        startAutoplay();
    }

    startAutoplay();
    // Pause carousel on hover or focus
    track.parentElement.addEventListener('mouseenter', () => clearInterval(autoplayInterval));
    track.parentElement.addEventListener('mouseleave', startAutoplay);
    track.parentElement.addEventListener('focusin', () => clearInterval(autoplayInterval));
    track.parentElement.addEventListener('focusout', startAutoplay);

    // --- Meetings: Read More Toggle ---
    document.querySelectorAll('.read-more-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const card = btn.closest('.meeting-card');
            const details = card.querySelector('.meeting-details');
            const isExpanded = btn.getAttribute('aria-expanded') === 'true';
            if (isExpanded) {
                details.setAttribute('hidden', '');
                btn.setAttribute('aria-expanded', 'false');
                btn.textContent = 'קרא עוד ▾';
            } else {
                details.removeAttribute('hidden');
                btn.setAttribute('aria-expanded', 'true');
                btn.textContent = 'סגור ▴';
            }
        });
    });

    // --- Testimonials Carousel (Fade) ---
    const testimonialsTrack = document.getElementById('testimonials-track');
    if (testimonialsTrack) {
        const testimonialSlides = Array.from(testimonialsTrack.children);
        const total = testimonialSlides.length;
        const dotsContainer = document.getElementById('testimonials-dots');
        const prevTBtn = document.querySelector('.prev-t');
        const nextTBtn = document.querySelector('.next-t');
        let tIndex = 0;
        let tAutoplay = null;

        // Show first slide
        testimonialSlides[0].classList.add('active');

        // Build dots
        testimonialSlides.forEach((_, i) => {
            const dot = document.createElement('button');
            dot.classList.add('dot');
            if (i === 0) dot.classList.add('active');
            dot.setAttribute('aria-label', `עבור להמלצה ${i + 1}`);
            dot.addEventListener('click', () => { goToTestimonial(i); resetTAutoplay(); });
            dotsContainer.appendChild(dot);
        });

        function goToTestimonial(index) {
            const newIndex = ((index % total) + total) % total;
            if (newIndex === tIndex) return;
            testimonialSlides[tIndex].classList.remove('active');
            dotsContainer.children[tIndex].classList.remove('active');
            tIndex = newIndex;
            testimonialSlides[tIndex].classList.add('active');
            dotsContainer.children[tIndex].classList.add('active');
        }

        function startTAutoplay() {
            tAutoplay = setInterval(() => goToTestimonial(tIndex + 1), 14000);
        }
        function resetTAutoplay() {
            clearInterval(tAutoplay);
            startTAutoplay();
        }

        prevTBtn.addEventListener('click', () => { goToTestimonial(tIndex - 1); resetTAutoplay(); });
        nextTBtn.addEventListener('click', () => { goToTestimonial(tIndex + 1); resetTAutoplay(); });

        // Pause on hover
        const carouselEl = testimonialsTrack.closest('.testimonials-carousel');
        carouselEl.addEventListener('mouseenter', () => clearInterval(tAutoplay));
        carouselEl.addEventListener('mouseleave', startTAutoplay);

        startTAutoplay();
    }

    // --- Contact Form Validation ---
    const contactForm = document.getElementById('contact-form');
    const formFeedback = document.getElementById('form-feedback');

    if (contactForm) contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        let isValid = true;
        const nameInput = document.getElementById('name');
        const phoneInput = document.getElementById('phone');

        // Reset errors
        document.querySelectorAll('.error-message').forEach(el => el.style.display = 'none');
        formFeedback.textContent = '';
        formFeedback.style.color = '';

        if (!nameInput.value.trim()) {
            isValid = false;
            nameInput.setAttribute('aria-invalid', 'true');
            nameInput.nextElementSibling.style.display = 'block';
        } else {
            nameInput.removeAttribute('aria-invalid');
        }

        const phonePattern = /^[0-9\-\+\s]{8,15}$/;
        if (!phonePattern.test(phoneInput.value.trim())) {
            isValid = false;
            phoneInput.setAttribute('aria-invalid', 'true');
            phoneInput.nextElementSibling.style.display = 'block';
        } else {
            phoneInput.removeAttribute('aria-invalid');
        }

        if (isValid) {
            const name = nameInput.value.trim();
            const phone = phoneInput.value.trim();
            const email = document.getElementById('email').value.trim();
            const message = document.getElementById('message').value.trim();
            const now = new Date().toLocaleString('he-IL', { timeZone: 'Asia/Jerusalem' });
            
            const btnSubmit = contactForm.querySelector('.btn-submit');
            const originalText = btnSubmit.textContent;
            btnSubmit.disabled = true;
            btnSubmit.textContent = 'שולח...';

            // Build a clean formatted message body for the email template
            const formattedMessage = `
✨ פנייה חדשה מאתר מעבר לקווים
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

👤 שם:       ${name}
📞 טלפון:    ${phone}
${email ? `📧 אימייל:   ${email}\n` : ''}💬 הודעה:
${message || '(לא נכתבה הודעה)'}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🕐 תאריך ושעה: ${now}
            `.trim();

            fetch('https://formsubmit.co/ajax/diegal05@gmail.com', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({
                    name: name,
                    phone: phone,
                    email: email || 'לא סופק',
                    message: formattedMessage,
                    _subject: `✨ פנייה חדשה מ${name} | מעבר לקווים`,
                    _template: 'table',
                    _captcha: 'false'
                })
            })
            .then(response => response.json())
            .then(data => {
                btnSubmit.textContent = 'נשלח בהצלחה! 🎨';
                btnSubmit.style.backgroundColor = 'var(--clr-primary-green)';
                formFeedback.textContent = 'תודה! נחזור אליך בהקדם.';
                formFeedback.style.color = 'var(--clr-cta-teal)';
                contactForm.reset();
                setTimeout(() => {
                    btnSubmit.textContent = originalText;
                    btnSubmit.disabled = false;
                    btnSubmit.style.backgroundColor = '';
                    formFeedback.textContent = '';
                }, 5000);
            })
            .catch(error => {
                console.error('Error:', error);
                btnSubmit.textContent = 'שגיאה בשליחה. נסו שוב.';
                formFeedback.textContent = 'אירעה שגיאה. אפשר ליצור קשר בוואטסאפ: 052-8824630';
                formFeedback.style.color = '#d32f2f';
                setTimeout(() => {
                    btnSubmit.textContent = originalText;
                    btnSubmit.disabled = false;
                    formFeedback.textContent = '';
                }, 6000);
            });
        } else {
            formFeedback.textContent = 'אנא תקן את השגיאות בטופס.';
            formFeedback.style.color = '#d32f2f';
        }
    });

    // --- Accessibility Widget ---
    const accessBtn = document.getElementById('accessibility-btn');
    const accessMenu = document.getElementById('accessibility-menu');
    const closeAccessBtn = document.getElementById('close-access-btn');
    const body = document.body;

    function toggleAccessMenu() {
        const isHidden = accessMenu.hasAttribute('hidden');
        if (isHidden) {
            accessMenu.removeAttribute('hidden');
            accessBtn.setAttribute('aria-expanded', 'true');
            document.getElementById('btn-increase-text').focus();
        } else {
            accessMenu.setAttribute('hidden', '');
            accessBtn.setAttribute('aria-expanded', 'false');
            accessBtn.focus();
        }
    }

    accessBtn.addEventListener('click', toggleAccessMenu);
    closeAccessBtn.addEventListener('click', toggleAccessMenu);

    // Close on escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !accessMenu.hasAttribute('hidden')) {
            toggleAccessMenu();
        }
    });

    // Actions
    let currentFontSize = 16;
    
    document.getElementById('btn-increase-text').addEventListener('click', () => {
        if (currentFontSize < 24) {
            currentFontSize += 2;
            document.documentElement.style.fontSize = `${currentFontSize}px`;
        }
    });

    document.getElementById('btn-decrease-text').addEventListener('click', () => {
        if (currentFontSize > 12) {
            currentFontSize -= 2;
            document.documentElement.style.fontSize = `${currentFontSize}px`;
        }
    });

    document.getElementById('btn-high-contrast').addEventListener('click', () => {
        body.classList.toggle('high-contrast');
    });

    document.getElementById('btn-highlight-links').addEventListener('click', () => {
        body.classList.toggle('highlight-links');
    });

    document.getElementById('btn-reset-access').addEventListener('click', () => {
        currentFontSize = 16;
        document.documentElement.style.fontSize = '16px';
        body.classList.remove('high-contrast', 'highlight-links');
    });
});


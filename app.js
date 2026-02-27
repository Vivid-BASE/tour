/**
 * ISLAND VIBE TOURS & EVENTS - Main Application
 * Animations, Lazy Loading, and UI Interactions
 */

const App = (function () {
    'use strict';

    // Hero slideshow images
    const HERO_IMAGES = [
        '01819642-0E81-45FF-8414-7B66DE9B2E7C.webp',
        '1F7CD488-3397-466B-8C0E-7EDB03C39888.webp',
        '3E1390E2-9097-49F4-A1DC-0D8D778D153E.webp',
        'BB9A1716-701C-494B-BB4F-65433D651101.webp',
        'DB06FD13-2233-44EF-84F0-74C64BCCB059.webp'
    ];

    // Hero content mapping for "WOW" factor
    const HERO_CONTENT = [
        {
            tagline: "UNVEILING PARADISE",
            title: "まだ見ぬ<span>感動</span>を、<br>沖縄の風と共に。",
            desc: "地元ガイドだけが知る、手付かずの自然と澄み渡る海。<br>ISLAND VIBEは、真の沖縄体験をプロデュースします。"
        },
        {
            tagline: "ELEGANCE IN THE AIR",
            title: "心に刻まれる、<br>最高級の<span>演出</span>を。",
            desc: "ビーチパーティーから本格的な屋外ライブまで、<br>沖縄のロケーションを最大限に活かした企画をサポート。"
        },
        {
            tagline: "AUTHENTIC MOMENTS",
            title: "文化の息吹に、<br><span>深く</span>触れる旅。",
            desc: "伝統、歴史、そして島の人々との温かな交流。<br>形式的な観光では味わえない、魂に触れる瞬間を。"
        },
        {
            tagline: "LUXURY REIMAGINED",
            title: "至高の<span>隠れ家</span>で、<br>永遠のひとときを。",
            desc: "視界のすべてを奪うオーシャンビューのプライベートヴィラ。<br>日常を忘れ、贅を尽くしたアイランドステイ。"
        },
        {
            tagline: "CRAFTED EXPERIENCES",
            title: "最高の一瞬を、<br><span>確かな</span>技術で支える。",
            desc: "映画、CM、メディア撮影のプロフェッショナルな支援。<br>ロケ選定から現場進行まで、一貫してコーディネート。"
        }
    ];

    // Current slideshow state
    let currentSlide = 0;
    let slideInterval = null;

    /**
     * Initialize Hero Slideshow
     */
    function initHeroSlideshow() {
        const container = document.getElementById('heroSlideshow');
        const contentContainer = document.getElementById('heroContent');
        if (!container || !contentContainer) return;

        // Populate slides and content containers
        container.innerHTML = '';
        contentContainer.innerHTML = '';

        HERO_IMAGES.forEach((src, index) => {
            // Add slide
            const slide = document.createElement('div');
            slide.className = `hero-slide${index === 0 ? ' active' : ''}`;

            // Dual-layer system: Blurred BG + Contained FG
            slide.innerHTML = `
                <div class="slide-bg-container">
                    <img src="${src}" class="slide-bg" alt="">
                </div>
                <img src="${src}" class="slide-fg" alt="ISLAND VIBE">
            `;
            container.appendChild(slide);

            // Add text content
            const content = HERO_CONTENT[index];
            const textItem = document.createElement('div');
            textItem.className = `hero-text-item${index === 0 ? ' active' : ''}`;
            textItem.innerHTML = `
                <p class="hero-tagline">${content.tagline}</p>
                <h1 class="hero-title">${content.title}</h1>
                <p class="hero-description">${content.desc}</p>
            `;
            contentContainer.appendChild(textItem);
        });

        // Set interval
        startSlideTimer();
    }

    /**
     * Start slide timer with seamless cross-fade logic
     */
    function startSlideTimer() {
        if (slideInterval) clearInterval(slideInterval);

        slideInterval = setInterval(() => {
            const slides = document.querySelectorAll('.hero-slide');
            const textItems = document.querySelectorAll('.hero-text-item');
            if (slides.length === 0) return;

            // Remove active class from current
            slides[currentSlide].classList.remove('active');
            textItems[currentSlide].classList.remove('active');

            // Set next slide
            currentSlide = (currentSlide + 1) % slides.length;

            // Add active class to next
            slides[currentSlide].classList.add('active');
            textItems[currentSlide].classList.add('active');

        }, 5000); // 5 seconds as requested
    }

    /**
     * Initialize Lazy Loading for images
     */
    function initLazyLoad() {
        const lazyImages = document.querySelectorAll('img[data-src]');

        if ('IntersectionObserver' in window) {
            const observer = new IntersectionObserver((entries, observer) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;

                        // Create a new image to preload
                        const preloader = new Image();
                        preloader.onload = () => {
                            img.src = img.dataset.src;
                            img.classList.add('loaded');
                            img.removeAttribute('data-src');
                        };
                        preloader.onerror = () => {
                            // On error, still try to load and add placeholder styling
                            img.src = img.dataset.src;
                            img.classList.add('loaded');
                            img.removeAttribute('data-src');
                        };
                        preloader.src = img.dataset.src;

                        observer.unobserve(img);
                    }
                });
            }, {
                rootMargin: '50px 0px',
                threshold: 0.01
            });

            lazyImages.forEach(img => observer.observe(img));
        } else {
            // Fallback for browsers without IntersectionObserver
            lazyImages.forEach(img => {
                img.src = img.dataset.src;
                img.classList.add('loaded');
                img.removeAttribute('data-src');
            });
        }
    }

    /**
     * Initialize Scroll Animations
     */
    function initScrollAnimations() {
        const revealElements = document.querySelectorAll('.reveal:not(.visible)');

        if ('IntersectionObserver' in window) {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('visible');
                        observer.unobserve(entry.target);
                    }
                });
            }, {
                rootMargin: '0px',
                threshold: 0.15
            });

            revealElements.forEach(el => observer.observe(el));
        } else {
            // Fallback: show all elements immediately
            revealElements.forEach(el => el.classList.add('visible'));
        }
    }

    /**
     * Initialize Header scroll behavior
     */
    function initHeaderScroll() {
        const header = document.getElementById('header');
        if (!header) return;

        let lastScroll = 0;

        window.addEventListener('scroll', () => {
            const currentScroll = window.pageYOffset;

            if (currentScroll > 50) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }

            // Back to Top visibility
            const backToTop = document.getElementById('backToTop');
            if (backToTop) {
                if (currentScroll > 300) {
                    backToTop.classList.add('visible');
                } else {
                    backToTop.classList.remove('visible');
                }
            }

            lastScroll = currentScroll;
        }, { passive: true });
    }

    /**
     * Initialize Back to Top Button
     */
    function initBackToTop() {
        const backToTop = document.getElementById('backToTop');
        if (!backToTop) return;

        backToTop.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }

    /**
     * Initialize Mobile Menu
     */
    function initMobileMenu() {
        const menuToggle = document.getElementById('menuToggle');
        const nav = document.getElementById('nav');

        if (!menuToggle || !nav) return;

        menuToggle.addEventListener('click', () => {
            nav.classList.toggle('active');
            menuToggle.classList.toggle('active');
        });

        // Close menu when clicking on a link
        nav.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                nav.classList.remove('active');
                menuToggle.classList.remove('active');
            });
        });

        // Close menu when clicking outside
        document.addEventListener('click', (e) => {
            if (!nav.contains(e.target) && !menuToggle.contains(e.target)) {
                nav.classList.remove('active');
                menuToggle.classList.remove('active');
            }
        });
    }

    /**
     * Initialize Smooth Scroll for anchor links
     */
    function initSmoothScroll() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                const targetId = this.getAttribute('href');
                if (targetId === '#') return;

                const targetElement = document.querySelector(targetId);
                if (!targetElement) return;

                e.preventDefault();

                const headerHeight = document.getElementById('header')?.offsetHeight || 0;
                const targetPosition = targetElement.getBoundingClientRect().top + window.pageYOffset - headerHeight;

                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            });
        });
    }

    /**
     * Initialize Contact Form
     */
    function initContactForm() {
        const form = document.getElementById('contactForm');
        if (!form) return;

        form.addEventListener('submit', function (e) {
            e.preventDefault();

            const formData = new FormData(form);
            const data = Object.fromEntries(formData);

            // Here you would typically send the data to a server
            console.log('Form submitted:', data);

            // Show success message
            alert('お問い合わせありがとうございます。\n内容を確認の上、ご連絡いたします。');
            form.reset();
        });
    }

    /**
     * Add parallax effect to hero
     */
    function initParallax() {
        const hero = document.querySelector('.hero-background');
        if (!hero) return;

        window.addEventListener('scroll', () => {
            const scrolled = window.pageYOffset;
            const rate = scrolled * 0.3;
            hero.style.transform = `translateY(${rate}px)`;
        }, { passive: true });
    }

    /**
     * Initialize all functionality
     */
    function init() {
        console.log('[App] Initializing ISLAND VIBE website...');

        initHeroSlideshow();
        initLazyLoad();
        initScrollAnimations();
        initHeaderScroll();
        initMobileMenu();
        initSmoothScroll();
        initContactForm();
        initParallax();
        initBackToTop();

        console.log('[App] Initialization complete');
    }

    // Public API
    return {
        init,
        initLazyLoad,
        initScrollAnimations
    };
})();

// Make App available globally for SpreadsheetLoader
window.App = App;

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', App.init);
} else {
    App.init();
}

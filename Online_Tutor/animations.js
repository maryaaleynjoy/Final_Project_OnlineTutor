// Advanced Animations & Motion Graphics System
// Includes: Kinetic Typography, Parallax, 3D Effects, Liquid Morph, etc.

// Kinetic Typography - Split text into words and animate
function initKineticTypography() {
    const headings = document.querySelectorAll('h1, h2');
    headings.forEach(heading => {
        if (!heading.classList.contains('kinetic-processed')) {
            heading.classList.add('kinetic-processed');
            const text = heading.textContent;
            const words = text.split(' ');
            heading.innerHTML = words.map((word, index) => 
                `<span class="word" style="animation-delay: ${index * 0.1}s;">${word}</span>`
            ).join(' ');
        }
    });
}

// Parallax Scroll Effect
function initParallax() {
    const parallaxElements = document.querySelectorAll('.parallax-element, .hero-image-container, .dashboard-image-container');
    
    window.addEventListener('scroll', () => {
        const scrolled = window.pageYOffset;
        const rate = scrolled * 0.5;
        
        parallaxElements.forEach(element => {
            const rect = element.getBoundingClientRect();
            if (rect.top < window.innerHeight && rect.bottom > 0) {
                const elementRate = (window.innerHeight - rect.top) * 0.1;
                element.style.transform = `translateY(${elementRate}px)`;
            }
        });
    });
}

// 3D Card Tilt Effect
function init3DCards() {
    const cards = document.querySelectorAll('.service-card, .tutor-card, .testimonial-card, .appointment-card');
    
    cards.forEach(card => {
        card.addEventListener('mousemove', function(e) {
            const rect = this.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = (y - centerY) / 15;
            const rotateY = (centerX - x) / 15;
            
            this.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(20px)`;
            this.classList.add('card-3d');
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateZ(0)';
        });
    });
}

// Liquid Morph Animation for Buttons
function initLiquidButtons() {
    const buttons = document.querySelectorAll('.btn-primary, .btn-outline');
    buttons.forEach(btn => {
        btn.classList.add('btn-liquid');
    });
}

// Frame-by-Frame Animation for Icons
function initFrameAnimations() {
    const icons = document.querySelectorAll('.stat-icon, .card-icon');
    icons.forEach(icon => {
        icon.classList.add('frame-animation');
    });
}

// Cartoon-Style Bounce for Special Elements
function initCartoonAnimations() {
    const elements = document.querySelectorAll('.hero-image-container, .dashboard-image-container');
    elements.forEach(el => {
        el.classList.add('cartoon-animation');
    });
}

// Motion Graphics Background
function initMotionGraphics() {
    const sections = document.querySelectorAll('.section');
    sections.forEach((section, index) => {
        if (index % 2 === 0) {
            section.classList.add('motion-bg');
        }
    });
}

// Morphing Shapes Decoration
function createMorphShapes() {
    const heroSection = document.querySelector('.home-hero');
    if (heroSection && !document.querySelector('.morph-shape')) {
        for (let i = 0; i < 3; i++) {
            const shape = document.createElement('div');
            shape.className = 'morph-shape';
            shape.style.cssText = `
                position: absolute;
                width: ${100 + i * 50}px;
                height: ${100 + i * 50}px;
                opacity: 0.1;
                pointer-events: none;
                z-index: 0;
                top: ${20 + i * 30}%;
                left: ${10 + i * 20}%;
                animation-delay: ${i * 2}s;
            `;
            heroSection.style.position = 'relative';
            heroSection.appendChild(shape);
        }
    }
}

// Rotoscope Drawing Effect
function initRotoscope() {
    const images = document.querySelectorAll('.hero-image, .dashboard-image');
    images.forEach(img => {
        img.classList.add('rotoscope-effect');
    });
}

// Lottie-Style Vector Animation
function initLottieStyle() {
    const logos = document.querySelectorAll('.logo img');
    logos.forEach(logo => {
        logo.classList.add('lottie-animation');
    });
}

// Enhanced Bounce Float
function initEnhancedFloat() {
    const floatElements = document.querySelectorAll('.stat-item, .image-decoration');
    floatElements.forEach((el, index) => {
        el.classList.add('bounce-float');
        el.style.animationDelay = `${index * 0.2}s`;
    });
}

// Scroll-triggered Animations
function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.animationPlayState = 'running';
                entry.target.classList.add('animate-in');
                
                // Add different animation types based on element
                if (entry.target.classList.contains('service-card') || 
                    entry.target.classList.contains('tutor-card')) {
                    entry.target.classList.add('card-3d');
                }
                
                if (entry.target.classList.contains('testimonial-card')) {
                    entry.target.classList.add('bounce-float');
                }
                
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    const animateElements = document.querySelectorAll(
        '.service-card, .tutor-card, .testimonial-card, .appointment-card, .section-header'
    );

    animateElements.forEach((el, index) => {
        el.style.opacity = '0';
        el.style.animation = `fadeInUp 0.8s ease-out ${index * 0.1}s both`;
        observer.observe(el);
    });
}

// Initialize all animations
document.addEventListener('DOMContentLoaded', function() {
    initKineticTypography();
    initParallax();
    init3DCards();
    initLiquidButtons();
    initFrameAnimations();
    initCartoonAnimations();
    initMotionGraphics();
    createMorphShapes();
    initRotoscope();
    initLottieStyle();
    initEnhancedFloat();
    initScrollAnimations();
});

// Re-initialize on page navigation
window.addEventListener('load', function() {
    setTimeout(() => {
        initKineticTypography();
        init3DCards();
        initScrollAnimations();
    }, 100);
});

// Loading Screen
function initLoadingScreen() {
    const loadingScreen = document.getElementById('loading-screen');
    if (loadingScreen) {
        window.addEventListener('load', function() {
            setTimeout(() => {
                loadingScreen.classList.add('hidden');
            }, 800);
        });
    }
}

// Custom Cursor
function initCustomCursor() {
    const cursor = document.querySelector('.custom-cursor');
    const follower = document.querySelector('.cursor-follower');
    
    if (!cursor || !follower) return;
    
    let mouseX = 0;
    let mouseY = 0;
    let followerX = 0;
    let followerY = 0;
    
    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        
        cursor.style.left = mouseX + 'px';
        cursor.style.top = mouseY + 'px';
    });
    
    function animateFollower() {
        followerX += (mouseX - followerX) * 0.1;
        followerY += (mouseY - followerY) * 0.1;
        
        follower.style.left = followerX + 'px';
        follower.style.top = followerY + 'px';
        
        requestAnimationFrame(animateFollower);
    }
    animateFollower();
    
    // Interactive elements
    const interactiveElements = document.querySelectorAll('a, button, .btn, .tutor-card, .service-card');
    interactiveElements.forEach(el => {
        el.addEventListener('mouseenter', () => cursor.classList.add('active'));
        el.addEventListener('mouseleave', () => cursor.classList.remove('active'));
    });
}

// Header Scroll Effect
function initHeaderScroll() {
    const header = document.querySelector('.enhanced-header');
    if (!header) return;
    
    let lastScroll = 0;
    window.addEventListener('scroll', () => {
        const currentScroll = window.pageYOffset;
        
        if (currentScroll > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
        
        lastScroll = currentScroll;
    });
}

// Sidebar Toggle for Mobile
function initSidebarToggle() {
    const sidebar = document.querySelector('.dashboard-sidebar-right');
    if (!sidebar) return;
    
    // Create toggle button for mobile
    if (window.innerWidth <= 768) {
        const toggleBtn = document.createElement('button');
        toggleBtn.className = 'sidebar-toggle-btn';
        toggleBtn.innerHTML = '☰';
        toggleBtn.style.cssText = `
            position: fixed;
            right: 20px;
            top: 100px;
            z-index: 100;
            width: 50px;
            height: 50px;
            border-radius: 12px;
            background: var(--primary);
            color: white;
            border: none;
            font-size: 1.5rem;
            cursor: pointer;
            box-shadow: 0 4px 12px rgba(128, 0, 32, 0.3);
            transition: all 0.3s ease;
        `;
        
        toggleBtn.addEventListener('click', () => {
            sidebar.classList.toggle('open');
        });
        
        document.body.appendChild(toggleBtn);
        
        // Close sidebar when clicking outside
        document.addEventListener('click', (e) => {
            if (!sidebar.contains(e.target) && !toggleBtn.contains(e.target)) {
                sidebar.classList.remove('open');
            }
        });
    }
}

// Initialize all animations
document.addEventListener('DOMContentLoaded', function() {
    initLoadingScreen();
    initCustomCursor();
    initHeaderScroll();
    initSidebarToggle();
    initKineticTypography();
    initParallax();
    init3DCards();
    initLiquidButtons();
    initFrameAnimations();
    initCartoonAnimations();
    initMotionGraphics();
    createMorphShapes();
    initRotoscope();
    initLottieStyle();
    initEnhancedFloat();
    initScrollAnimations();
});

// Re-initialize on page navigation
window.addEventListener('load', function() {
    setTimeout(() => {
        initKineticTypography();
        init3DCards();
        initScrollAnimations();
        initSidebarToggle();
    }, 100);
});

// Export functions
window.initKineticTypography = initKineticTypography;
window.initParallax = initParallax;
window.init3DCards = init3DCards;
window.initLoadingScreen = initLoadingScreen;
window.initCustomCursor = initCustomCursor;
window.initHeaderScroll = initHeaderScroll;
window.initSidebarToggle = initSidebarToggle;


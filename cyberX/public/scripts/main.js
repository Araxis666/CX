document.addEventListener('DOMContentLoaded', () => {
    console.log('CYBERX TERMINAL SYSTEM v.34.0 - ФИНАЛЬНАЯ ВЕРСИЯ');
    
    initLoaderAnimation();
    initParticles();
    initParallax();
    initConfigFlip();
    initPeripheralSlider();
    initSideMenu();
    initScrollToTop();
    createCyberXFlicker();
    initGameSlider();
    initScrollAnimations();
    initReviewsSlider();
    initPromotionsPagination();
    updateAuthUI();
});

function initLoaderAnimation() {
    const loader = document.getElementById('loader');
    const progressFill = document.querySelector('.loader-progress');
    const percentSpan = document.getElementById('loaderPercent');
    const statusText = document.getElementById('statusText');
    if (!loader) return;
    const statusMessages = ['ЗАГРУЗКА', 'ИНИЦИАЛИЗАЦИЯ', 'ПОДКЛЮЧЕНИЕ', 'ЗАПУСК'];
    let progress = 0;
    let messageIndex = 0;
    const progressInterval = setInterval(() => {
        if (progress < 100) {
            progress += Math.random() * 8;
            if (progress > 100) progress = 100;
            if (progressFill) progressFill.style.width = `${progress}%`;
            if (percentSpan) percentSpan.textContent = `${Math.floor(progress)}%`;
        }
    }, 150);
    const statusInterval = setInterval(() => {
        if (messageIndex < statusMessages.length) {
            if (statusText) statusText.textContent = statusMessages[messageIndex];
            messageIndex++;
        }
    }, 800);
    setTimeout(() => {
        clearInterval(progressInterval);
        clearInterval(statusInterval);
        if (progressFill) progressFill.style.width = '100%';
        if (percentSpan) percentSpan.textContent = '100%';
        if (statusText) statusText.textContent = 'ГОТОВО';
        setTimeout(() => {
            loader.classList.add('hide');
            setTimeout(() => { loader.style.display = 'none'; }, 800);
        }, 500);
    }, 3500);
}

function initParticles() {
    const particlesContainer = document.createElement('div');
    particlesContainer.className = 'particles-container';
    document.body.appendChild(particlesContainer);
    const colors = ['#ff0033', '#ff3355', '#ff0066', '#cc0033', '#ff00cc', '#ff3366'];
    for (let i = 0; i < 50; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        const size = Math.random() * 3 + 1;
        particle.style.width = `${size}px`;
        particle.style.height = `${size}px`;
        particle.style.left = `${Math.random() * 100}%`;
        particle.style.animationDuration = `${Math.random() * 20 + 15}s`;
        particle.style.animationDelay = `${Math.random() * 10}s`;
        particle.style.background = `radial-gradient(circle, ${colors[Math.floor(Math.random() * colors.length)]}, transparent)`;
        particlesContainer.appendChild(particle);
    }
}

function updateAuthUI() {
    const userData = JSON.parse(localStorage.getItem('cyberx_user') || '{}');
    const authCircle = document.getElementById('auth-circle');
    if (userData.loggedIn && authCircle) {
        authCircle.href = userData.role === 'admin' ? 'admin.html' : 'user.html';
        authCircle.innerHTML = '<i class="fas fa-user-check"></i>';
    } else if (authCircle) {
        authCircle.href = 'login.html';
        authCircle.innerHTML = '<i class="fas fa-user"></i>';
    }
}

function initParallax() {
    const heroSection = document.querySelector('.hero-section');
    const heroContent = document.getElementById('hero-content');
    const header = document.getElementById('header');
    const cityBg = document.getElementById('city-bg');
    const cityFg = document.getElementById('city-fg');
    if (!heroSection || !heroContent) return;
    window.addEventListener('scroll', () => {
        const scrollY = window.scrollY;
        const heroHeight = heroSection.offsetHeight;
        if (cityBg) cityBg.style.transform = `translateY(${scrollY * 0.5}px)`;
        if (cityFg) cityFg.style.transform = `translateY(${scrollY * 0.2}px)`;
        if (scrollY < heroHeight) {
            heroContent.style.transform = `translateY(${scrollY * 0.5}px)`;
            heroContent.style.opacity = Math.max(0, 1 - (scrollY / heroHeight * 2));
        }
        if (header) header.classList.toggle('scrolled', scrollY > 50);
    });
}

function initConfigFlip() {
    document.querySelectorAll('.unit-card').forEach(card => {
        card.addEventListener('click', (e) => {
            if (e.target.classList.contains('select-config-btn')) return;
            card.classList.toggle('flipped');
        });
        const selectBtn = card.querySelector('.select-config-btn');
        if (selectBtn) {
            selectBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                const userData = JSON.parse(localStorage.getItem('cyberx_user') || '{}');
                if (userData.loggedIn) alert('Место успешно забронировано!');
                else window.location.href = 'login.html';
            });
        }
    });
}

// ========== СЛАЙДЕР ПЕРИФЕРИИ ==========
function initPeripheralSlider() {
    const track = document.getElementById('peripheral-track');
    const prevBtn = document.getElementById('peripheral-prev');
    const nextBtn = document.getElementById('peripheral-next');
    if (!track || !prevBtn || !nextBtn) return;
    
    const originalSlides = Array.from(document.querySelectorAll('.peripheral-slide'));
    if (originalSlides.length === 0) return;
    const slideCount = originalSlides.length;
    const originalHTML = originalSlides.map(s => s.outerHTML).join('');
    
    track.innerHTML = originalHTML + originalHTML + originalHTML + originalHTML + originalHTML + originalHTML + originalHTML;
    
    let currentIndex = slideCount * 3;
    let autoTimer = null;
    let isMoving = false;
    
    function getSlideWidth() {
        const slide = track.children[0];
        return slide ? slide.offsetWidth + 25 : 305;
    }
    
    function scrollToIndex(index, smooth = true) {
        if (isMoving) return;
        isMoving = true;
        const slideWidth = getSlideWidth();
        currentIndex = index;
        track.scrollTo({
            left: currentIndex * slideWidth,
            behavior: smooth ? 'smooth' : 'auto'
        });
        setTimeout(() => { isMoving = false; }, 500);
    }
    
    function nextSlide() { scrollToIndex(currentIndex + 1); }
    function prevSlide() { scrollToIndex(currentIndex - 1); }
    function startAuto() { if (autoTimer) clearInterval(autoTimer); autoTimer = setInterval(nextSlide, 4000); }
    function stopAuto() { if (autoTimer) { clearInterval(autoTimer); autoTimer = null; } }
    
    setTimeout(() => {
        const w = getSlideWidth();
        track.scrollLeft = currentIndex * w;
        startAuto();
    }, 100);
    
    prevBtn.onclick = () => { stopAuto(); prevSlide(); startAuto(); };
    nextBtn.onclick = () => { stopAuto(); nextSlide(); startAuto(); };
    
    const container = document.querySelector('.peripheral-slider-container');
    if (container) {
        container.onmouseenter = stopAuto;
        container.onmouseleave = startAuto;
    }
    document.querySelectorAll('.peripheral-card').forEach(card => {
        card.onclick = () => window.location.href = 'login.html';
    });
}

function initSideMenu() {
    const menuBtn = document.getElementById('menu-btn');
    const sideMenu = document.getElementById('side-menu');
    const overlay = document.getElementById('menu-overlay');
    let isOpen = false;
    function open() { if (sideMenu) sideMenu.classList.add('open'); if (overlay) overlay.classList.add('open'); if (menuBtn) menuBtn.innerHTML = '<i class="fas fa-times"></i>'; document.body.style.overflow = 'hidden'; isOpen = true; }
    function close() { if (sideMenu) sideMenu.classList.remove('open'); if (overlay) overlay.classList.remove('open'); if (menuBtn) menuBtn.innerHTML = '<i class="fas fa-bars"></i>'; document.body.style.overflow = ''; isOpen = false; }
    if (menuBtn) menuBtn.onclick = () => isOpen ? close() : open();
    if (overlay) overlay.onclick = close;
    document.querySelectorAll('.side-nav-item').forEach(item => {
        item.onclick = (e) => {
            close();
            const targetId = item.getAttribute('href');
            if (targetId && targetId !== '#') {
                e.preventDefault();
                const target = document.querySelector(targetId);
                if (target) setTimeout(() => target.scrollIntoView({ behavior: 'smooth' }), 300);
            }
        };
    });
    document.onkeydown = (e) => { if (e.key === 'Escape' && isOpen) close(); };
}

function initScrollToTop() {
    const btn = document.getElementById('scroll-top');
    if (!btn) return;
    window.addEventListener('scroll', () => {
        btn.style.opacity = window.pageYOffset > 300 ? '1' : '0';
        btn.style.visibility = window.pageYOffset > 300 ? 'visible' : 'hidden';
    });
    btn.onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });
    btn.style.opacity = '0';
    btn.style.visibility = 'hidden';
}

function createCyberXFlicker() {
    const cyber = document.querySelector('.cyber-text');
    const x = document.querySelector('.x-text');
    if (!cyber || !x) return;
    setInterval(() => {
        if (Math.random() > 0.7) {
            const f = 0.7 + Math.random() * 0.3;
            cyber.style.opacity = f;
            x.style.opacity = f;
            setTimeout(() => { cyber.style.opacity = ''; x.style.opacity = ''; }, 100 + Math.random() * 200);
        }
    }, 500 + Math.random() * 1000);
}

// ========== СЛАЙДЕР ИГР ==========
function initGameSlider() {
    const track = document.getElementById('slider-track');
    if (!track) return;
    
    const games = [
        { id: 1, title: 'CYBERPUNK 2077', fps: 'ДО 144 FPS В 4K', players: '12 500+ онлайн', tags: ['RPG', 'КИБЕРПАНК'], image: './images/v.jpg' },
        { id: 2, title: 'COUNTER-STRIKE 2', fps: 'ДО 360 FPS', players: '25 000+ онлайн', tags: ['ШУТЕР', 'СОРЕВНОВАТЕЛЬНЫЙ'], image: './images/x.jpg' },
        { id: 3, title: 'DOTA 2', fps: 'ДО 240 FPS', players: '18 500+ онлайн', tags: ['MOBA', 'СТРАТЕГИЯ'], image: './images/n.jpg' },
        { id: 4, title: 'VALORANT', fps: 'ДО 300 FPS', players: '15 000+ онлайн', tags: ['ТАКТИЧЕСКИЙ', 'ШУТЕР'], image: './images/b.png' },
        { id: 5, title: 'APEX LEGENDS', fps: 'ДО 240 FPS', players: '20 000+ онлайн', tags: ['BATTLE ROYALE', 'ЭКШН'], image: './images/z.jpeg' },
        { id: 6, title: 'OVERWATCH 2', fps: 'ДО 360 FPS', players: '10 000+ онлайн', tags: ['ГЕРОЙСКИЙ', 'ШУТЕР'], image: './images/c.jpg' }
    ];
    const fallback = 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=600';
    const originalCount = games.length;
    
    track.innerHTML = '';
    
    function createCard(game) {
        const card = document.createElement('div');
        card.className = 'game-slide-card';
        card.innerHTML = `<img src="${game.image}" alt="${game.title}" onerror="this.src='${fallback}'"><div class="game-slide-overlay"><h3>${game.title}</h3><div class="game-slide-info"><p><i class="fas fa-tachometer-alt"></i> ${game.fps}</p><p><i class="fas fa-users"></i> ${game.players}</p><div class="game-slide-tags">${game.tags.map(t => `<span class="game-slide-tag">#${t}</span>`).join('')}</div></div></div>`;
        return card;
    }
    
    for (let copy = 0; copy < 7; copy++) {
        for (let i = 0; i < originalCount; i++) {
            track.appendChild(createCard(games[i]));
        }
    }
    
    let currentPos = originalCount * 3;
    let autoTimer = null;
    let isAnim = false;
    
    function getCardWidth() {
        const card = document.querySelector('.game-slide-card');
        return card ? card.offsetWidth + 25 : 325;
    }
    
    function updateTransform(pos, animate = true) {
        const w = getCardWidth();
        track.style.transition = animate ? 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)' : 'none';
        track.style.transform = `translateX(-${pos * w}px)`;
    }
    
    function goToSlide(index, animate = true) {
        if (isAnim) return;
        isAnim = true;
        currentPos = index;
        updateTransform(currentPos, animate);
        setTimeout(() => { isAnim = false; }, 500);
        updateDots();
    }
    
    function updateDots() {
        const activeIndex = ((currentPos - originalCount * 3) % originalCount + originalCount) % originalCount;
        const dots = document.querySelectorAll('.slider-dot');
        dots.forEach((dot, i) => {
            dot.classList.toggle('active', i === activeIndex);
        });
    }
    
    function nextSlide() {
        if (isAnim) return;
        goToSlide(currentPos + 1);
    }
    
    function prevSlide() {
        if (isAnim) return;
        goToSlide(currentPos - 1);
    }
    
    function startAuto() {
        if (autoTimer) clearInterval(autoTimer);
        autoTimer = setInterval(nextSlide, 4000);
    }
    
    function stopAuto() {
        if (autoTimer) {
            clearInterval(autoTimer);
            autoTimer = null;
        }
    }
    
    const prevBtn = document.getElementById('slider-prev');
    const nextBtn = document.getElementById('slider-next');
    if (prevBtn) prevBtn.onclick = () => { stopAuto(); prevSlide(); startAuto(); };
    if (nextBtn) nextBtn.onclick = () => { stopAuto(); nextSlide(); startAuto(); };
    
    const dotsCont = document.getElementById('slider-dots');
    if (dotsCont && dotsCont.children.length === 0) {
        for (let i = 0; i < originalCount; i++) {
            const dot = document.createElement('div');
            dot.className = `slider-dot ${i === 0 ? 'active' : ''}`;
            dot.onclick = () => {
                stopAuto();
                goToSlide(originalCount * 3 + i);
                startAuto();
            };
            dotsCont.appendChild(dot);
        }
    }
    
    const container = document.querySelector('.infinite-slider');
    if (container) {
        container.onmouseenter = stopAuto;
        container.onmouseleave = startAuto;
    }
    
    setTimeout(() => {
        const w = getCardWidth();
        currentPos = originalCount * 3;
        track.style.transform = `translateX(-${currentPos * w}px)`;
        startAuto();
    }, 100);
    
    track.onclick = (e) => {
        if (e.target.closest('.game-slide-card')) {
            window.location.href = 'login.html';
        }
    };
}

function initScrollAnimations() {
    const sections = document.querySelectorAll('section');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(e => {
            if (e.isIntersecting) {
                e.target.style.opacity = '1';
                e.target.style.transform = 'translateY(0)';
            }
        });
    }, { threshold: 0.1 });
    sections.forEach(s => {
        s.style.opacity = '0';
        s.style.transform = 'translateY(30px)';
        s.style.transition = 'opacity 0.8s, transform 0.8s';
        observer.observe(s);
    });
}

// ========== СЛАЙДЕР ОТЗЫВОВ ==========
function initReviewsSlider() {
    const track = document.getElementById('reviews-track');
    const prevBtn = document.getElementById('reviews-prev');
    const nextBtn = document.getElementById('reviews-next');
    if (!track || !prevBtn || !nextBtn) return;
    
    const reviews = [
        { id: 1, name: 'Алексей Иванов', rating: 5, text: 'Отличный клуб! Компьютеры мощные, периферия топовая. Пинг минимальный, все летает. Персонал приветливый. Рекомендую!', date: '2025-12-15' },
        { id: 2, name: 'Дмитрий Смирнов', rating: 5, text: 'Лучший киберклуб в городе! RTX 4090 реально выдает 300+ фпс в любых играх. Кресла удобные, интернет стабильный.', date: '2025-12-10' },
        { id: 3, name: 'Елена Петрова', rating: 4, text: 'Хорошее место для игры с друзьями. Атмосфера приятная, цены адекватные. Обязательно приду ещё!', date: '2025-12-05' },
        { id: 4, name: 'Максим Орлов', rating: 5, text: 'Киберспортивный рай! Провел тут 12 часов и не заметил. Рекомендую брать PRO конфигурацию - отличный вариант.', date: '2025-12-01' },
        { id: 5, name: 'Анна Волкова', rating: 5, text: 'Очень стильное место! Интерьер, подсветка - все на высшем уровне. Периферия Razer просто космос. Обязательно вернусь!', date: '2025-11-28' },
        { id: 6, name: 'Игорь Морозов', rating: 5, text: 'Отличные компьютеры, приятная атмосфера. Цены адекватные, персонал вежливый. Стану постоянным клиентом!', date: '2025-11-25' }
    ];
    const originalCount = reviews.length;
    
    function generateStars(r) {
        let s = '';
        for (let i = 1; i <= 5; i++) {
            if (i <= r) {
                s += '<i class="fas fa-star" style="color: #ff0033;"></i>';
            } else {
                s += '<i class="far fa-star" style="color: #444;"></i>';
            }
        }
        return s;
    }
    
    function formatDate(d) {
        return new Date(d).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
    }
    
    function escapeHtml(t) {
        if (!t) return '';
        const div = document.createElement('div');
        div.textContent = t;
        return div.innerHTML;
    }
    
    function createCard(review) {
        const card = document.createElement('div');
        card.className = 'review-card';
        card.innerHTML = `<div class="review-header"><div class="review-author"><div class="review-avatar">${escapeHtml(review.name.charAt(0))}</div><div class="review-info"><div class="review-name">${escapeHtml(review.name)}</div><div class="review-date">${formatDate(review.date)}</div></div></div><div class="review-stars">${generateStars(review.rating)}</div></div><div class="review-text">${escapeHtml(review.text)}</div>`;
        return card;
    }
    
    track.innerHTML = '';
    for (let copy = 0; copy < 7; copy++) {
        for (let i = 0; i < originalCount; i++) {
            track.appendChild(createCard(reviews[i]));
        }
    }
    
    let currentPos = originalCount * 3;
    let autoTimer = null;
    let isMoving = false;
    
    function getSlideWidth() {
        const s = track.children[0];
        return s ? s.offsetWidth + 25 : 365;
    }
    
    function scrollToIndex(index, smooth = true) {
        if (isMoving) return;
        isMoving = true;
        const w = getSlideWidth();
        currentPos = index;
        track.scrollTo({
            left: currentPos * w,
            behavior: smooth ? 'smooth' : 'auto'
        });
        setTimeout(() => { isMoving = false; }, 500);
    }
    
    function nextSlide() {
        if (isMoving) return;
        scrollToIndex(currentPos + 1);
    }
    
    function prevSlide() {
        if (isMoving) return;
        scrollToIndex(currentPos - 1);
    }
    
    function startAuto() {
        if (autoTimer) clearInterval(autoTimer);
        autoTimer = setInterval(nextSlide, 5000);
    }
    
    function stopAuto() {
        if (autoTimer) {
            clearInterval(autoTimer);
            autoTimer = null;
        }
    }
    
    setTimeout(() => {
        const w = getSlideWidth();
        track.scrollLeft = currentPos * w;
        startAuto();
    }, 100);
    
    prevBtn.onclick = () => { stopAuto(); prevSlide(); startAuto(); };
    nextBtn.onclick = () => { stopAuto(); nextSlide(); startAuto(); };
    
    const container = document.querySelector('.reviews-container');
    if (container) {
        container.onmouseenter = stopAuto;
        container.onmouseleave = startAuto;
    }
    document.querySelectorAll('.review-card').forEach(card => {
        card.onclick = () => window.location.href = 'login.html';
    });
}

// ========== ПАГИНАЦИЯ ДЛЯ АКЦИЙ (ЦИФРЫ ВМЕСТО ТОЧЕК) ==========
function initPromotionsPagination() {
    const container = document.getElementById('promotions-grid');
    const paginationContainer = document.getElementById('promotions-pagination');
    const prevBtn = document.getElementById('promotions-prev');
    const nextBtn = document.getElementById('promotions-next');
    
    if (!container || !paginationContainer) return;
    
    const allPromotions = [
        { title: 'VIP ЗОНА', desc: 'Скидка 20% на первые 5 часов в VIP зоне для новых посетителей', date: 'До 31.12.2026' },
        { title: 'БОНУС ЗА ПОПОЛНЕНИЕ', desc: 'При пополнении баланса от 1000 рублей — 2 часа в подарок', date: 'Постоянная акция' },
        { title: 'СЧАСТЛИВЫЕ ЧАСЫ', desc: 'С 14:00 до 18:00 скидка 15% на все игровые зоны', date: 'Ежедневно' },
        { title: 'КОМАНДНАЯ ИГРА', desc: 'Скидка 30% для компаний от 4 человек в будние дни', date: 'Пн-Чт с 10:00 до 16:00' },
        { title: 'ДЕНЬ РОЖДЕНИЯ', desc: 'Скидка 50% имениннику + бесплатный напиток в подарок', date: 'По предъявлению паспорта' },
        { title: 'ПЕРВОЕ ПОСЕЩЕНИЕ', desc: 'Первый час бесплатно для новых клиентов', date: 'Акция для новых посетителей' }
    ];
    
    const itemsPerPage = 3;
    let currentPage = 0;
    const totalPages = Math.ceil(allPromotions.length / itemsPerPage);
    
    function renderPage() {
        const start = currentPage * itemsPerPage;
        const end = start + itemsPerPage;
        const pagePromotions = allPromotions.slice(start, end);
        
        container.innerHTML = '';
        pagePromotions.forEach(promo => {
            const card = document.createElement('div');
            card.className = 'promotion-card';
            card.innerHTML = `
                <h3>${promo.title}</h3>
                <p>${promo.desc}</p>
                <div class="promotion-date">${promo.date}</div>
                <div class="promotion-glow"></div>
            `;
            container.appendChild(card);
        });
        
        updatePagination();
    }
    
    function updatePagination() {
        paginationContainer.innerHTML = '';
        for (let i = 0; i < totalPages; i++) {
            const pageNumber = i + 1;
            const pageBtn = document.createElement('div');
            pageBtn.className = `pagination-number ${i === currentPage ? 'active' : ''}`;
            pageBtn.textContent = pageNumber;
            pageBtn.addEventListener('click', () => {
                currentPage = i;
                renderPage();
            });
            paginationContainer.appendChild(pageBtn);
        }
    }
    
    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            if (currentPage > 0) {
                currentPage--;
                renderPage();
            }
        });
    }
    
    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            if (currentPage < totalPages - 1) {
                currentPage++;
                renderPage();
            }
        });
    }
    
    renderPage();
}

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        const href = this.getAttribute('href');
        if (href === '#') return;
        const target = document.querySelector(href);
        if (target) {
            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth' });
        }
    });
});
document.addEventListener('DOMContentLoaded', async () => {
    console.log('CYBERX User Dashboard v.2.0 - Бекенд версия');
    
    try {
        const user = await window.cyberxAPI.getCurrentUser();
        if (!user) {
            window.location.href = 'login.html';
            return;
        }
        
        document.getElementById('userName').textContent = user.username;
        document.getElementById('welcomeTitle').textContent = `ПРИВЕТ, ${user.username.toUpperCase()}!`;
        document.getElementById('profileName').textContent = user.username;
        document.getElementById('profileEmail').value = user.email || '';
        document.getElementById('profilePhone').value = user.phone || '';
        document.getElementById('regDate').textContent = user.registered ? new Date(user.registered).toLocaleDateString('ru-RU') : '2024-01-01';
        
        await loadBookings();
        await loadReviews();
        await loadConfigs();
        await loadPeripherals();
        await loadGames();
        await loadPromotions();
        
        initEventListeners();
        
    } catch (error) {
        console.error('Ошибка загрузки:', error);
        window.location.href = 'login.html';
    }
});

async function loadBookings() {
    try {
        const bookings = await window.cyberxAPI.apiRequest('/api/user/bookings');
        const container = document.getElementById('bookingsList');
        
        if (bookings.length === 0) {
            container.innerHTML = '<div class="booking-item"><div class="booking-info"><h4>Нет бронирований</h4><p>Создайте бронирование выше!</p></div></div>';
            document.getElementById('totalBookings').textContent = '0';
            document.getElementById('totalHours').textContent = '0';
            return;
        }
        
        const totalHours = bookings.reduce((sum, b) => sum + (b.duration || 0), 0);
        document.getElementById('totalBookings').textContent = bookings.length;
        document.getElementById('totalHours').textContent = totalHours;
        
        container.innerHTML = bookings.map(booking => {
            const isActive = new Date(booking.dateTime) > new Date();
            const dateTime = new Date(booking.dateTime);
            const formattedDate = dateTime.toLocaleDateString('ru-RU');
            const formattedTime = dateTime.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
            const stationEmoji = booking.station === 'STANDART' ? '🟢' : (booking.station === 'PRO' ? '🔵' : '🔴');
            
            return `<div class="booking-item">
                <div class="booking-info">
                    <h4>${stationEmoji} ${escapeHtml(booking.station)}</h4>
                    <p><i class="fas fa-calendar-alt"></i> ${formattedDate} | ${formattedTime}</p>
                    <p><i class="fas fa-clock"></i> ${booking.duration} ч</p>
                    <p><i class="fas fa-tag"></i> ${booking.price} ₽</p>
                    <div class="booking-status ${isActive ? 'status-active' : 'status-completed'}">${isActive ? 'Активно' : 'Завершено'}${booking.reviewed ? ' ★' : ''}</div>
                </div>
                <div class="booking-actions">
                    ${isActive ? `<button class="btn-extend" data-id="${booking.id}" data-station="${escapeHtml(booking.station)}" data-price="${booking.price}" data-duration="${booking.duration}"><i class="fas fa-clock"></i> Продлить</button>` : ''}
                    ${!isActive && !booking.reviewed ? `<button class="btn-review" data-id="${booking.id}" data-station="${escapeHtml(booking.station)}"><i class="fas fa-star"></i> Оставить отзыв</button>` : ''}
                    <button class="btn-delete" data-id="${booking.id}"><i class="fas fa-trash"></i> Удалить</button>
                </div>
            </div>`;
        }).join('');
        
        document.querySelectorAll('.btn-delete').forEach(btn => {
            btn.addEventListener('click', async () => {
                const id = btn.dataset.id;
                if (confirm('Удалить бронирование?')) {
                    await window.cyberxAPI.apiRequest(`/api/user/bookings/${id}`, { method: 'DELETE' });
                    await loadBookings();
                    showAlert('Бронирование удалено!');
                }
            });
        });
        
    } catch (error) {
        console.error('Ошибка загрузки бронирований:', error);
    }
}

async function loadReviews() {
    try {
        const reviews = await window.cyberxAPI.apiRequest('/api/user/reviews');
        const container = document.getElementById('userReviewsList');
        
        if (reviews.length === 0) {
            container.innerHTML = '<div class="review-item"><div class="review-info"><p style="color: #888;">Вы ещё не оставили ни одного отзыва</p></div></div>';
            return;
        }
        
        container.innerHTML = reviews.slice().reverse().map(review => {
            const stars = generateStarsDisplay(review.rating);
            const date = new Date(review.date).toLocaleDateString('ru-RU');
            const avatarLetter = review.userName.charAt(0).toUpperCase();
            
            return `<div class="review-item">
                <div class="review-header">
                    <div class="review-author">
                        <div class="review-avatar">${escapeHtml(avatarLetter)}</div>
                        <div class="review-info">
                            <div class="review-name">${escapeHtml(review.userName)}</div>
                            <div class="review-date">${date}</div>
                        </div>
                    </div>
                    <div class="review-stars">${stars}</div>
                </div>
                <div class="review-text">${escapeHtml(review.text)}</div>
                ${review.station ? `<div class="review-station">${escapeHtml(review.station)}</div>` : ''}
                <button class="review-delete-btn" data-id="${review.id}"><i class="fas fa-trash"></i> Удалить отзыв</button>
            </div>`;
        }).join('');
        
        document.querySelectorAll('.review-delete-btn').forEach(btn => {
            btn.addEventListener('click', async () => {
                const id = btn.dataset.id;
                if (confirm('Удалить отзыв?')) {
                    await window.cyberxAPI.apiRequest(`/api/user/reviews/${id}`, { method: 'DELETE' });
                    await loadReviews();
                    await loadBookings();
                    showAlert('Отзыв удалён!');
                }
            });
        });
        
    } catch (error) {
        console.error('Ошибка загрузки отзывов:', error);
    }
}

async function loadConfigs() {
    try {
        const configs = await window.cyberxAPI.apiRequest('/api/configs');
        // Используем для отображения в интерфейсе
    } catch (error) {
        console.error('Ошибка загрузки конфигураций:', error);
    }
}

async function loadPeripherals() {
    try {
        const peripherals = await window.cyberxAPI.apiRequest('/api/peripherals');
        // Используем для отображения в интерфейсе
    } catch (error) {
        console.error('Ошибка загрузки периферии:', error);
    }
}

async function loadGames() {
    try {
        const games = await window.cyberxAPI.apiRequest('/api/games');
        // Используем для отображения в интерфейсе
    } catch (error) {
        console.error('Ошибка загрузки игр:', error);
    }
}

async function loadPromotions() {
    try {
        const promotions = await window.cyberxAPI.apiRequest('/api/promotions');
        // Используем для отображения в интерфейсе
    } catch (error) {
        console.error('Ошибка загрузки акций:', error);
    }
}

function generateStarsDisplay(rating) {
    let stars = '';
    for (let i = 1; i <= 5; i++) {
        if (i <= rating) {
            stars += '<i class="fas fa-star"></i>';
        } else {
            stars += '<i class="far fa-star"></i>';
        }
    }
    return stars;
}

function showAlert(message) {
    const modal = document.getElementById('alertModal');
    const msg = document.getElementById('alertMessage');
    msg.textContent = message;
    modal.classList.add('active');
    setTimeout(() => modal.classList.remove('active'), 2000);
}

function initEventListeners() {
    document.getElementById('logoutBtn').addEventListener('click', () => {
        window.cyberxAPI.logout();
        window.location.href = 'login.html';
    });
    
    document.getElementById('saveProfileBtn').addEventListener('click', async () => {
        const email = document.getElementById('profileEmail').value;
        const phone = document.getElementById('profilePhone').value;
        const newPass = document.getElementById('newPassword').value;
        const confirmPass = document.getElementById('confirmPassword').value;
        
        if (newPass && newPass !== confirmPass) {
            showAlert('Пароли не совпадают!');
            return;
        }
        if (newPass && newPass.length < 6) {
            showAlert('Пароль минимум 6 символов!');
            return;
        }
        
        try {
            await window.cyberxAPI.apiRequest('/api/user/profile', {
                method: 'PUT',
                body: JSON.stringify({ email, phone, password: newPass || undefined })
            });
            showAlert('Профиль обновлён!');
            document.getElementById('newPassword').value = '';
            document.getElementById('confirmPassword').value = '';
        } catch (error) {
            showAlert(error.message);
        }
    });
    
    document.getElementById('confirmYesBtn').addEventListener('click', () => {
        document.getElementById('confirmModal').classList.remove('active');
    });
    document.getElementById('confirmNoBtn').addEventListener('click', () => {
        document.getElementById('confirmModal').classList.remove('active');
    });
    document.getElementById('alertOkBtn').addEventListener('click', () => {
        document.getElementById('alertModal').classList.remove('active');
    });
}

function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
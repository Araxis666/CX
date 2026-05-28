document.addEventListener('DOMContentLoaded', async () => {
    console.log('CYBERX Admin Panel v.2.0 - Бекенд версия');
    
    try {
        const user = await window.cyberxAPI.getCurrentUser();
        if (!user || user.role !== 'admin') {
            window.location.href = 'login.html';
            return;
        }
        
        document.getElementById('adminName').textContent = user.username;
        
        await loadAdminData();
        initNavigation();
        initEventListeners();
        
    } catch (error) {
        console.error('Ошибка загрузки:', error);
        window.location.href = 'login.html';
    }
});

async function loadAdminData() {
    await loadUsers();
    await loadBookings();
    await loadConfigs();
    await loadPeripherals();
    await loadGames();
    await loadPromotions();
}

async function loadUsers() {
    try {
        const users = await window.cyberxAPI.apiRequest('/api/admin/users');
        const tbody = document.getElementById('usersTable');
        
        if (users.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 40px;">Нет пользователей</td></tr>';
            return;
        }
        
        tbody.innerHTML = users.map((user, i) => `
            <tr>
                <td>${i + 1}</td>
                <td>${escapeHtml(user.username)}</td>
                <td>${escapeHtml(user.email || '-')}</td>
                <td>${escapeHtml(user.phone || '-')}</td>
                <td><span style="color: ${user.role === 'admin' ? '#ff0033' : '#00ccff'}">${user.role === 'admin' ? 'Админ' : 'Пользователь'}</span></td>
                <td><div class="table-actions"><button class="action-delete" data-id="${user.id}" data-username="${user.username}">Удалить</button></div></td>
            </tr>
        `).join('');
        
        document.querySelectorAll('#usersTable .action-delete').forEach(btn => {
            btn.addEventListener('click', async () => {
                const id = btn.dataset.id;
                const username = btn.dataset.username;
                if (username === 'admin') {
                    alert('Нельзя удалить главного администратора!');
                    return;
                }
                if (confirm(`Удалить пользователя ${username}?`)) {
                    await window.cyberxAPI.apiRequest(`/api/admin/users/${id}`, { method: 'DELETE' });
                    await loadUsers();
                    alert('Пользователь удалён!');
                }
            });
        });
        
    } catch (error) {
        console.error('Ошибка загрузки пользователей:', error);
    }
}

async function loadBookings() {
    try {
        const bookings = await window.cyberxAPI.apiRequest('/api/admin/bookings');
        const tbody = document.getElementById('bookingsTable');
        
        if (bookings.length === 0) {
            tbody.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 40px;">Нет бронирований</td></tr>';
            return;
        }
        
        tbody.innerHTML = bookings.slice().reverse().map((booking, i) => {
            const isActive = new Date(booking.dateTime) > new Date();
            return `
                <tr>
                    <td>#${booking.id}</td>
                    <td>${escapeHtml(booking.userName || '-')}</td>
                    <td>${escapeHtml(booking.station || '-')}</td>
                    <td>${new Date(booking.dateTime).toLocaleString()}</td>
                    <td>${booking.duration || 1} ч</td>
                    <td>${(booking.price || 0).toLocaleString()} ₽</td>
                    <td><span style="color: ${isActive ? '#00ff66' : '#888'}">${isActive ? 'Активно' : 'Завершено'}</span></td>
                    <td><div class="table-actions"><button class="action-delete" data-id="${booking.id}">Удалить</button></div></td>
                </tr>
            `;
        }).join('');
        
        document.querySelectorAll('#bookingsTable .action-delete').forEach(btn => {
            btn.addEventListener('click', async () => {
                const id = btn.dataset.id;
                if (confirm('Удалить бронирование?')) {
                    await window.cyberxAPI.apiRequest(`/api/admin/bookings/${id}`, { method: 'DELETE' });
                    await loadBookings();
                    alert('Бронирование удалено!');
                }
            });
        });
        
    } catch (error) {
        console.error('Ошибка загрузки бронирований:', error);
    }
}

async function loadConfigs() {
    try {
        const configs = await window.cyberxAPI.apiRequest('/api/configs');
        const grid = document.getElementById('configsGrid');
        
        if (configs.length === 0) {
            grid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 40px;">Нет конфигураций</div>';
            return;
        }
        
        grid.innerHTML = configs.map(config => `
            <div class="config-card" data-id="${config.id}">
                <div class="config-image">
                    <img src="${config.image}" alt="${config.name}" onerror="this.src='./images/placeholder.png'">
                </div>
                <div class="config-content">
                    <div class="config-title">${escapeHtml(config.name)}</div>
                    <div class="price-badge">${config.price || 0} ₽/час</div>
                    <ul class="specs-list">
                        <li><i class="fas fa-microchip"></i> ${escapeHtml(config.cpu)}</li>
                        <li><i class="fas fa-gem"></i> ${escapeHtml(config.gpu)}</li>
                        <li><i class="fas fa-memory"></i> ${escapeHtml(config.ram)}</li>
                        <li><i class="fas fa-hdd"></i> ${escapeHtml(config.ssd)}</li>
                    </ul>
                    <div class="card-actions">
                        <button class="action-edit" data-id="${config.id}">Изменить</button>
                        <button class="action-delete" data-id="${config.id}">Удалить</button>
                    </div>
                </div>
            </div>
        `).join('');
        
    } catch (error) {
        console.error('Ошибка загрузки конфигураций:', error);
    }
}

async function loadPeripherals() {
    try {
        const peripherals = await window.cyberxAPI.apiRequest('/api/peripherals');
        const grid = document.getElementById('peripheralsGrid');
        
        if (peripherals.length === 0) {
            grid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 40px;">Нет периферии</div>';
            return;
        }
        
        grid.innerHTML = peripherals.map(peripheral => `
            <div class="peripheral-card">
                <div class="peripheral-image">
                    <img src="${peripheral.image}" alt="${peripheral.name}" onerror="this.src='./images/placeholder.png'">
                    <div class="peripheral-badge">${escapeHtml(peripheral.badge || 'ПРЕМИУМ')}</div>
                </div>
                <div class="peripheral-info">
                    <h3>${escapeHtml(peripheral.name)}</h3>
                    <p class="peripheral-desc">${escapeHtml(peripheral.desc)}</p>
                    <div class="peripheral-specs">
                        ${(peripheral.tags || []).map(tag => `<span>${escapeHtml(tag)}</span>`).join('')}
                    </div>
                    <div class="card-actions">
                        <button class="action-edit" data-id="${peripheral.id}">Изменить</button>
                        <button class="action-delete" data-id="${peripheral.id}">Удалить</button>
                    </div>
                </div>
            </div>
        `).join('');
        
    } catch (error) {
        console.error('Ошибка загрузки периферии:', error);
    }
}

async function loadGames() {
    try {
        const games = await window.cyberxAPI.apiRequest('/api/games');
        const grid = document.getElementById('gamesGrid');
        
        if (games.length === 0) {
            grid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 40px;">Нет игр</div>';
            return;
        }
        
        grid.innerHTML = games.map(game => `
            <div class="game-card">
                <div class="game-image">
                    <img src="${game.image}" alt="${game.name}" onerror="this.src='./images/placeholder.png'">
                </div>
                <div class="game-content">
                    <div class="game-title">${escapeHtml(game.name)}</div>
                    <div class="game-stats">
                        <i class="fas fa-tachometer-alt"></i> ${escapeHtml(game.fps)}<br>
                        <i class="fas fa-users"></i> ${escapeHtml(game.online)}
                    </div>
                    <div class="game-tags">
                        ${(game.tags || []).map(tag => `<span class="game-tag">#${escapeHtml(tag)}</span>`).join('')}
                    </div>
                    <div class="card-actions">
                        <button class="action-edit" data-id="${game.id}">Изменить</button>
                        <button class="action-delete" data-id="${game.id}">Удалить</button>
                    </div>
                </div>
            </div>
        `).join('');
        
    } catch (error) {
        console.error('Ошибка загрузки игр:', error);
    }
}

async function loadPromotions() {
    try {
        const promotions = await window.cyberxAPI.apiRequest('/api/promotions');
        const grid = document.getElementById('promotionsGrid');
        
        if (promotions.length === 0) {
            grid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 40px;">Нет акций</div>';
            return;
        }
        
        grid.innerHTML = promotions.map(promo => `
            <div class="promotion-card">
                <h3>${escapeHtml(promo.title)}</h3>
                <p>${escapeHtml(promo.desc)}</p>
                <div class="promotion-condition">${escapeHtml(promo.condition)}</div>
                <div class="promotion-glow"></div>
                <div class="card-actions" style="margin-top: 15px; justify-content: center;">
                    <button class="action-edit" data-id="${promo.id}">Изменить</button>
                    <button class="action-delete" data-id="${promo.id}">Удалить</button>
                </div>
            </div>
        `).join('');
        
    } catch (error) {
        console.error('Ошибка загрузки акций:', error);
    }
}

function initNavigation() {
    const sidebarItems = document.querySelectorAll('.sidebar-item');
    const sections = document.querySelectorAll('.admin-section');
    
    sidebarItems.forEach(item => {
        item.addEventListener('click', () => {
            const sectionId = item.dataset.section;
            sidebarItems.forEach(i => i.classList.remove('active'));
            item.classList.add('active');
            sections.forEach(section => {
                section.classList.remove('active');
                if (section.id === `section-${sectionId}`) {
                    section.classList.add('active');
                }
            });
        });
    });
}

function initEventListeners() {
    document.getElementById('logoutBtn').addEventListener('click', () => {
        window.cyberxAPI.logout();
        window.location.href = 'login.html';
    });
}

function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
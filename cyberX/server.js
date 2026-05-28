const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'cyberx_super_secret_key_2024';

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Путь к файлу базы данных
const DB_PATH = path.join(__dirname, 'data', 'database.json');

// Инициализация базы данных
function initDatabase() {
    const dataDir = path.join(__dirname, 'data');
    if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
    }
    
    if (!fs.existsSync(DB_PATH)) {
        const initialData = {
            users: [
                {
                    id: '1',
                    username: 'admin',
                    password: bcrypt.hashSync('admin123', 10),
                    email: 'admin@cyberx.ru',
                    phone: '+7 (999) 000-00-00',
                    role: 'admin',
                    registered: new Date().toISOString()
                },
                {
                    id: '2',
                    username: 'user_001',
                    password: bcrypt.hashSync('password123', 10),
                    email: 'user@example.com',
                    phone: '+7 (999) 123-45-67',
                    role: 'user',
                    registered: new Date().toISOString()
                }
            ],
            bookings: [],
            reviews: [],
            configs: [
                { id: 1, name: 'STANDART', price: 250, image: '/images/3.png', cpu: 'Intel Core i5-13400F', gpu: 'NVIDIA RTX 4060 Ti', ram: '16GB DDR5', ssd: '512GB NVMe' },
                { id: 2, name: 'PRO', price: 400, image: '/images/2.png', cpu: 'Intel Core i7-14700K', gpu: 'NVIDIA RTX 4080 Super', ram: '32GB DDR5', ssd: '1TB NVMe Gen4' },
                { id: 3, name: 'STREAM', price: 600, image: '/images/1.png', cpu: 'Intel Core i9-14900K', gpu: 'NVIDIA RTX 4090', ram: '64GB DDR5', ssd: '2TB NVMe Gen5' }
            ],
            peripherals: [
                { id: 1, name: 'RAZER BLACKWIDOW V4 PRO', image: '/images/q.png', desc: 'Механическая клавиатура с оптическими переключателями', badge: 'ТОП', tags: ['Оптические свитчи', 'Полная раскладка', 'RGB Chroma'] },
                { id: 2, name: 'LOGITECH G PRO X SUPERLIGHT 2', image: '/images/w.png', desc: 'Беспроводная мышь 63г для киберспорта', badge: 'ХИТ', tags: ['63г супер-легкая', '2 кГц опрос', '95ч работы'] },
                { id: 3, name: 'STEELSERIES ARCTIS NOVA PRO', image: '/images/e.png', desc: 'Беспроводная гарнитура с шумоподавлением', badge: 'ПРЕМИУМ', tags: ['Активное шумоподавление', 'ClearCast микрофон'] },
                { id: 4, name: 'ASUS ROG SWIFT PG27AQN', image: '/images/r.png', desc: 'Монитор 27" 1440p с частотой 360Hz', badge: 'ЭКСКЛЮЗИВ', tags: ['360 Гц', '1440p IPS', 'G-SYNC'] },
                { id: 5, name: 'HYPERX QUADCAST S', image: '/images/microphone.png', desc: 'Студийный микрофон с RGB подсветкой', badge: 'НОВИНКА', tags: ['4 полярные диаграммы', 'RGB подсветка'] },
                { id: 6, name: 'SECRETLAB TITAN EVO', image: '/images/chair.png', desc: 'Эргономичное кресло для киберспорта', badge: 'VIP', tags: ['4D подлокотники', 'Регулировка поясницы'] },
                { id: 7, name: 'CORSAIR K100 RGB', image: '/images/keyboard2.png', desc: 'Mechanical клавиатура с OPX свитчами', badge: 'НОВИНКА', tags: ['4000 Гц опрос', 'PBT колпачки'] },
                { id: 8, name: 'RAZER VIPER V3 PRO', image: '/images/mouse2.png', desc: 'Проводная мышь 54g с оптическими переключателями', badge: 'ТОП', tags: ['54г', 'HyperPolling 4k'] }
            ],
            games: [
                { id: 1, name: 'CYBERPUNK 2077', image: '/images/v.jpg', fps: 'ДО 144 FPS В 4K', online: '12 500+ игроков', tags: ['RPG', 'КИБЕРПАНК'] },
                { id: 2, name: 'COUNTER-STRIKE 2', image: '/images/x.jpg', fps: 'ДО 360 FPS', online: '25 000+ игроков', tags: ['ШУТЕР', 'СОРЕВНОВАТЕЛЬНЫЙ'] },
                { id: 3, name: 'DOTA 2', image: '/images/n.jpg', fps: 'ДО 240 FPS', online: '18 500+ игроков', tags: ['MOBA', 'СТРАТЕГИЯ'] },
                { id: 4, name: 'VALORANT', image: '/images/b.png', fps: 'ДО 300 FPS', online: '15 000+ игроков', tags: ['ТАКТИЧЕСКИЙ', 'ШУТЕР'] },
                { id: 5, name: 'APEX LEGENDS', image: '/images/z.jpeg', fps: 'ДО 240 FPS', online: '20 000+ игроков', tags: ['BATTLE ROYALE', 'ЭКШН'] },
                { id: 6, name: 'OVERWATCH 2', image: '/images/c.jpg', fps: 'ДО 360 FPS', online: '10 000+ игроков', tags: ['ГЕРОЙСКИЙ', 'ШУТЕР'] }
            ],
            promotions: [
                { id: 1, title: 'VIP ЗОНА', desc: 'Скидка 20% на первые 5 часов в VIP зоне для новых посетителей', condition: 'До 31.12.2026' },
                { id: 2, title: 'БОНУС ЗА ПОПОЛНЕНИЕ', desc: 'При пополнении баланса от 1000 рублей — 2 часа в подарок', condition: 'Постоянная акция' },
                { id: 3, title: 'СЧАСТЛИВЫЕ ЧАСЫ', desc: 'С 14:00 до 18:00 скидка 15% на все игровые зоны', condition: 'Ежедневно' },
                { id: 4, title: 'КОМАНДНАЯ ИГРА', desc: 'Скидка 30% для компаний от 4 человек в будние дни', condition: 'Пн-Чт с 10:00 до 16:00' },
                { id: 5, title: 'ДЕНЬ РОЖДЕНИЯ', desc: 'Скидка 50% имениннику + бесплатный напиток в подарок', condition: 'По предъявлению паспорта' },
                { id: 6, title: 'ПЕРВОЕ ПОСЕЩЕНИЕ', desc: 'Первый час бесплатно для новых клиентов', condition: 'Акция для новых посетителей' }
            ]
        };
        fs.writeFileSync(DB_PATH, JSON.stringify(initialData, null, 2));
    }
}

// Функция для чтения базы данных
function readDB() {
    const data = fs.readFileSync(DB_PATH, 'utf8');
    return JSON.parse(data);
}

// Функция для записи базы данных
function writeDB(data) {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

// Middleware для проверки JWT токена
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (!token) {
        return res.status(401).json({ error: 'Требуется авторизация' });
    }
    
    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ error: 'Недействительный токен' });
        }
        req.user = user;
        next();
    });
}

// Middleware для проверки прав администратора
function requireAdmin(req, res, next) {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Доступ запрещён. Требуются права администратора' });
    }
    next();
}

// Инициализация БД
initDatabase();

// ========== API РОУТЫ ==========

// Регистрация
app.post('/api/register', async (req, res) => {
    const { username, password, email, phone } = req.body;
    
    if (!username || !password || !email) {
        return res.status(400).json({ error: 'Заполните все обязательные поля' });
    }
    
    if (password.length < 6) {
        return res.status(400).json({ error: 'Пароль должен содержать минимум 6 символов' });
    }
    
    const db = readDB();
    
    if (db.users.some(u => u.username === username)) {
        return res.status(400).json({ error: 'Пользователь с таким именем уже существует' });
    }
    
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = {
        id: uuidv4(),
        username,
        password: hashedPassword,
        email,
        phone: phone || '',
        role: 'user',
        registered: new Date().toISOString()
    };
    
    db.users.push(newUser);
    writeDB(db);
    
    const token = jwt.sign(
        { id: newUser.id, username: newUser.username, role: newUser.role },
        JWT_SECRET,
        { expiresIn: '7d' }
    );
    
    res.json({
        success: true,
        token,
        user: {
            id: newUser.id,
            username: newUser.username,
            email: newUser.email,
            phone: newUser.phone,
            role: newUser.role
        }
    });
});

// Вход
app.post('/api/login', async (req, res) => {
    const { username, password } = req.body;
    
    if (!username || !password) {
        return res.status(400).json({ error: 'Заполните все поля' });
    }
    
    const db = readDB();
    const user = db.users.find(u => u.username === username);
    
    if (!user) {
        return res.status(401).json({ error: 'Неверный логин или пароль' });
    }
    
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
        return res.status(401).json({ error: 'Неверный логин или пароль' });
    }
    
    const token = jwt.sign(
        { id: user.id, username: user.username, role: user.role },
        JWT_SECRET,
        { expiresIn: '7d' }
    );
    
    res.json({
        success: true,
        token,
        user: {
            id: user.id,
            username: user.username,
            email: user.email,
            phone: user.phone,
            role: user.role
        }
    });
});

// Получение данных пользователя
app.get('/api/user/profile', authenticateToken, (req, res) => {
    const db = readDB();
    const user = db.users.find(u => u.id === req.user.id);
    
    if (!user) {
        return res.status(404).json({ error: 'Пользователь не найден' });
    }
    
    res.json({
        id: user.id,
        username: user.username,
        email: user.email,
        phone: user.phone,
        role: user.role,
        registered: user.registered
    });
});

// Обновление профиля
app.put('/api/user/profile', authenticateToken, async (req, res) => {
    const { email, phone, password } = req.body;
    const db = readDB();
    const userIndex = db.users.findIndex(u => u.id === req.user.id);
    
    if (userIndex === -1) {
        return res.status(404).json({ error: 'Пользователь не найден' });
    }
    
    if (email) db.users[userIndex].email = email;
    if (phone) db.users[userIndex].phone = phone;
    if (password && password.length >= 6) {
        db.users[userIndex].password = await bcrypt.hash(password, 10);
    }
    
    writeDB(db);
    
    res.json({
        success: true,
        user: {
            id: db.users[userIndex].id,
            username: db.users[userIndex].username,
            email: db.users[userIndex].email,
            phone: db.users[userIndex].phone,
            role: db.users[userIndex].role
        }
    });
});

// Получение бронирований пользователя
app.get('/api/user/bookings', authenticateToken, (req, res) => {
    const db = readDB();
    const bookings = db.bookings.filter(b => b.userId === req.user.id);
    res.json(bookings);
});

// Создание бронирования
app.post('/api/user/bookings', authenticateToken, (req, res) => {
    const { station, dateTime, duration, price } = req.body;
    
    if (!station || !dateTime || !duration) {
        return res.status(400).json({ error: 'Заполните все поля' });
    }
    
    const db = readDB();
    const newBooking = {
        id: Date.now(),
        userId: req.user.id,
        userName: req.user.username,
        station,
        dateTime,
        duration,
        price: price || 0,
        created: new Date().toISOString(),
        reviewed: false
    };
    
    db.bookings.push(newBooking);
    writeDB(db);
    
    res.json({ success: true, booking: newBooking });
});

// Удаление бронирования
app.delete('/api/user/bookings/:id', authenticateToken, (req, res) => {
    const bookingId = parseInt(req.params.id);
    const db = readDB();
    const bookingIndex = db.bookings.findIndex(b => b.id === bookingId && b.userId === req.user.id);
    
    if (bookingIndex === -1) {
        return res.status(404).json({ error: 'Бронирование не найдено' });
    }
    
    db.bookings.splice(bookingIndex, 1);
    writeDB(db);
    
    res.json({ success: true });
});

// Продление бронирования
app.put('/api/user/bookings/:id/extend', authenticateToken, (req, res) => {
    const bookingId = parseInt(req.params.id);
    const { hours, additionalCost } = req.body;
    const db = readDB();
    const bookingIndex = db.bookings.findIndex(b => b.id === bookingId && b.userId === req.user.id);
    
    if (bookingIndex === -1) {
        return res.status(404).json({ error: 'Бронирование не найдено' });
    }
    
    db.bookings[bookingIndex].duration += hours;
    db.bookings[bookingIndex].price += additionalCost;
    db.bookings[bookingIndex].extendedAt = new Date().toISOString();
    writeDB(db);
    
    res.json({ success: true, booking: db.bookings[bookingIndex] });
});

// Получение отзывов пользователя
app.get('/api/user/reviews', authenticateToken, (req, res) => {
    const db = readDB();
    const reviews = db.reviews.filter(r => r.userId === req.user.id);
    res.json(reviews);
});

// Создание отзыва
app.post('/api/user/reviews', authenticateToken, (req, res) => {
    const { bookingId, station, rating, text } = req.body;
    
    if (!rating || !text) {
        return res.status(400).json({ error: 'Заполните все поля' });
    }
    
    const db = readDB();
    const newReview = {
        id: Date.now(),
        bookingId: bookingId || null,
        userId: req.user.id,
        userName: req.user.username,
        station: station || '',
        rating,
        text,
        date: new Date().toISOString()
    };
    
    db.reviews.push(newReview);
    
    if (bookingId) {
        const bookingIndex = db.bookings.findIndex(b => b.id === bookingId);
        if (bookingIndex !== -1) {
            db.bookings[bookingIndex].reviewed = true;
        }
    }
    
    writeDB(db);
    
    res.json({ success: true, review: newReview });
});

// Удаление отзыва
app.delete('/api/user/reviews/:id', authenticateToken, (req, res) => {
    const reviewId = parseInt(req.params.id);
    const db = readDB();
    const reviewIndex = db.reviews.findIndex(r => r.id === reviewId && r.userId === req.user.id);
    
    if (reviewIndex === -1) {
        return res.status(404).json({ error: 'Отзыв не найден' });
    }
    
    const review = db.reviews[reviewIndex];
    db.reviews.splice(reviewIndex, 1);
    
    if (review.bookingId) {
        const bookingIndex = db.bookings.findIndex(b => b.id === review.bookingId);
        if (bookingIndex !== -1) {
            db.bookings[bookingIndex].reviewed = false;
        }
    }
    
    writeDB(db);
    
    res.json({ success: true });
});

// ========== АДМИН API ==========

// Получение всех пользователей
app.get('/api/admin/users', authenticateToken, requireAdmin, (req, res) => {
    const db = readDB();
    const users = db.users.map(u => ({
        id: u.id,
        username: u.username,
        email: u.email,
        phone: u.phone,
        role: u.role,
        registered: u.registered
    }));
    res.json(users);
});

// Удаление пользователя
app.delete('/api/admin/users/:id', authenticateToken, requireAdmin, (req, res) => {
    const userId = req.params.id;
    const db = readDB();
    
    if (userId === '1') {
        return res.status(400).json({ error: 'Нельзя удалить главного администратора' });
    }
    
    db.users = db.users.filter(u => u.id !== userId);
    db.bookings = db.bookings.filter(b => b.userId !== userId);
    db.reviews = db.reviews.filter(r => r.userId !== userId);
    writeDB(db);
    
    res.json({ success: true });
});

// Получение всех бронирований
app.get('/api/admin/bookings', authenticateToken, requireAdmin, (req, res) => {
    const db = readDB();
    res.json(db.bookings);
});

// Удаление бронирования (админ)
app.delete('/api/admin/bookings/:id', authenticateToken, requireAdmin, (req, res) => {
    const bookingId = parseInt(req.params.id);
    const db = readDB();
    db.bookings = db.bookings.filter(b => b.id !== bookingId);
    writeDB(db);
    res.json({ success: true });
});

// Получение всех отзывов
app.get('/api/admin/reviews', authenticateToken, requireAdmin, (req, res) => {
    const db = readDB();
    res.json(db.reviews);
});

// Удаление отзыва (админ)
app.delete('/api/admin/reviews/:id', authenticateToken, requireAdmin, (req, res) => {
    const reviewId = parseInt(req.params.id);
    const db = readDB();
    const review = db.reviews.find(r => r.id === reviewId);
    
    db.reviews = db.reviews.filter(r => r.id !== reviewId);
    
    if (review && review.bookingId) {
        const bookingIndex = db.bookings.findIndex(b => b.id === review.bookingId);
        if (bookingIndex !== -1) {
            db.bookings[bookingIndex].reviewed = false;
        }
    }
    
    writeDB(db);
    res.json({ success: true });
});

// ========== ПУБЛИЧНЫЕ API (без авторизации) ==========

// Получение конфигураций
app.get('/api/configs', (req, res) => {
    const db = readDB();
    res.json(db.configs);
});

// Обновление конфигураций (админ)
app.put('/api/admin/configs', authenticateToken, requireAdmin, (req, res) => {
    const db = readDB();
    db.configs = req.body;
    writeDB(db);
    res.json({ success: true });
});

// Получение периферии
app.get('/api/peripherals', (req, res) => {
    const db = readDB();
    res.json(db.peripherals);
});

// Обновление периферии (админ)
app.put('/api/admin/peripherals', authenticateToken, requireAdmin, (req, res) => {
    const db = readDB();
    db.peripherals = req.body;
    writeDB(db);
    res.json({ success: true });
});

// Получение игр
app.get('/api/games', (req, res) => {
    const db = readDB();
    res.json(db.games);
});

// Обновление игр (админ)
app.put('/api/admin/games', authenticateToken, requireAdmin, (req, res) => {
    const db = readDB();
    db.games = req.body;
    writeDB(db);
    res.json({ success: true });
});

// Получение акций
app.get('/api/promotions', (req, res) => {
    const db = readDB();
    res.json(db.promotions);
});

// Обновление акций (админ)
app.put('/api/admin/promotions', authenticateToken, requireAdmin, (req, res) => {
    const db = readDB();
    db.promotions = req.body;
    writeDB(db);
    res.json({ success: true });
});

// Получение всех отзывов (для главной страницы)
app.get('/api/reviews', (req, res) => {
    const db = readDB();
    res.json(db.reviews);
});

// Запуск сервера
app.listen(PORT, () => {
    console.log(`🚀 CyberX сервер запущен на порту ${PORT}`);
    console.log(`📱 Доступно по адресу: http://localhost:${PORT}`);
});
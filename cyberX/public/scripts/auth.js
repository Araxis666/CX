const API_URL = window.location.origin;

let currentUser = null;

function setAuthToken(token) {
    if (token) {
        localStorage.setItem('cyberx_token', token);
    } else {
        localStorage.removeItem('cyberx_token');
    }
}

function getAuthToken() {
    return localStorage.getItem('cyberx_token');
}

async function apiRequest(url, options = {}) {
    const token = getAuthToken();
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers
    };
    
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }
    
    const response = await fetch(`${API_URL}${url}`, {
        ...options,
        headers
    });
    
    const data = await response.json();
    
    if (!response.ok) {
        throw new Error(data.error || 'Ошибка запроса');
    }
    
    return data;
}

async function register(username, password, email, phone) {
    const data = await apiRequest('/api/register', {
        method: 'POST',
        body: JSON.stringify({ username, password, email, phone })
    });
    
    if (data.token) {
        setAuthToken(data.token);
        currentUser = data.user;
        localStorage.setItem('cyberx_user', JSON.stringify(data.user));
    }
    
    return data;
}

async function login(username, password) {
    const data = await apiRequest('/api/login', {
        method: 'POST',
        body: JSON.stringify({ username, password })
    });
    
    if (data.token) {
        setAuthToken(data.token);
        currentUser = data.user;
        localStorage.setItem('cyberx_user', JSON.stringify(data.user));
    }
    
    return data;
}

function logout() {
    setAuthToken(null);
    currentUser = null;
    localStorage.removeItem('cyberx_user');
}

async function getCurrentUser() {
    if (currentUser) return currentUser;
    
    const token = getAuthToken();
    if (!token) return null;
    
    try {
        const user = await apiRequest('/api/user/profile');
        currentUser = user;
        return user;
    } catch (error) {
        setAuthToken(null);
        return null;
    }
}

document.addEventListener('DOMContentLoaded', async () => {
    const token = getAuthToken();
    if (token) {
        try {
            const user = await getCurrentUser();
            if (user) {
                currentUser = user;
                console.log('Пользователь авторизован:', user.username);
            }
        } catch (error) {
            console.log('Ошибка авторизации:', error);
        }
    }
});

window.cyberxAPI = {
    register,
    login,
    logout,
    getCurrentUser,
    apiRequest,
    getAuthToken
};
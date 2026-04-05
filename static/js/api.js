// ===== API CLASS =====
class ZooAPI {
    constructor(baseUrl = '/api.php') {
        this.baseUrl = baseUrl;
    }

    // ===== АВТОРИЗАЦИЯ =====
    
    async login(email, password) {
        return this.request('login', { email, password });
    }

    async register(name, email, phone, password, confirmPassword) {
        return this.request('register', { name, email, phone, password, confirmPassword });
    }

    async logout() {
        return this.request('logout', {});
    }

    // ===== ЖИВОТНЫЕ =====
    
    async saveAnimalsOrder(order) {
        return this.request('saveAnimalsOrder', { order });
    }

    // ===== БИЛЕТЫ =====
    
    async buyTickets(data) {
        return this.request('buyTickets', data);
    }

    // ===== ЭКСКУРСИИ =====
    
    async bookExcursion(data) {
        return this.request('bookExcursion', data);
    }

    // ===== ОТЗЫВЫ =====
    
    async submitReview(data) {
        return this.request('submitReview', data);
    }

    async getReviews() {
        return this.request('getReviews', {});
    }

    // ===== ПРОФИЛЬ =====
    
    async topUpBalance(amount) {
        return this.request('topUpBalance', { amount });
    }

    // ===== ПРОМОКОДЫ =====
    
    async applyPromoCode(code) {
        return this.request('applyPromoCode', { code });
    }

    async refreshCaptcha() {
        return this.request('refreshCaptcha', {});
    }

    // ===== ВСПОМОГАТЕЛЬНЫЙ МЕТОД =====
    
    async request(action, data) {
        try {
            console.log(`Отправка запроса к API: ${action}`, data);
            
            const response = await fetch(`${this.baseUrl}?action=${action}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });

            if (!response.ok) {
                console.error(`HTTP ошибка: ${response.status}`);
                throw new Error(`HTTP ${response.status}`);
            }

            const result = await response.json();
            console.log(`Ответ от API ${action}:`, result);
            
            return result;
        } catch (error) {
            console.error('API ошибка:', error);
            return { error: error.message };
        }
    }
}

// Глобальный экземпляр API
const api = new ZooAPI();
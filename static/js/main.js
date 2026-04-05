// ===== ИНИЦИАЛИЗАЦИЯ =====

document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    setupNavigation();
    setupHomeButtons();
    setupAuthForms();
    setupTicketsCalculator();
    setupFeedbackForm();
    setupProfileButtons();
    setupGameButtons();
    setupAnimalsDragDrop();
    setupExcursionSlider();
    setupReviews();
    setupImageLightbox();
}

// ===== НАВИГАЦИЯ =====

function setupNavigation() {
    const homeButton = document.querySelector('.home-button');
    const navbarToggler = document.querySelector('.navbar-toggler');
    const navbar = document.querySelector('.navbar');
    
    if (!homeButton) return;
    
    function checkNavigationVisibility() {
        const isMobile = navbarToggler && getComputedStyle(navbarToggler).display !== 'none';
        let isNavigationVisible = false;
        
        if (isMobile) {
            isNavigationVisible = isElementInViewport(navbarToggler) || 
                                isElementInViewport(document.querySelector('.navbar-collapse.show'));
        } else {
            isNavigationVisible = isElementInViewport(navbar);
        }
        
        homeButton.classList.toggle('visible', !isNavigationVisible);
    }
    
    function isElementInViewport(el) {
        if (!el) return false;
        const rect = el.getBoundingClientRect();
        return rect.top >= 0 && rect.left >= 0 && 
               rect.bottom <= window.innerHeight && rect.right <= window.innerWidth;
    }
    
    checkNavigationVisibility();
    window.addEventListener('scroll', () => {
        clearTimeout(window.scrollTimeout);
        window.scrollTimeout = setTimeout(checkNavigationVisibility, 10);
    });
    window.addEventListener('resize', checkNavigationVisibility);
    
    if (navbarToggler) {
        navbarToggler.addEventListener('click', () => {
            setTimeout(checkNavigationVisibility, 350);
        });
    }
}

// ===== ГЛАВНАЯ СТРАНИЦА (Перетаскивание элемента) =====

function setupHomeButtons() {
    const draggable = document.getElementById('draggable');
    if (!draggable) return;
    
    let isDragging = false;
    let startX, startY, initialX, initialY;
    
    draggable.addEventListener('mousedown', function(e) {
        isDragging = true;
        startX = e.clientX;
        startY = e.clientY;
        initialX = draggable.offsetLeft;
        initialY = draggable.offsetTop;
        draggable.classList.add('dragging');
        e.preventDefault();
    });
    
    document.addEventListener('mousemove', function(e) {
        if (!isDragging) return;
        
        const deltaX = e.clientX - startX;
        const deltaY = e.clientY - startY;
        
        draggable.style.left = (initialX + deltaX) + 'px';
        draggable.style.top = (initialY + deltaY) + 'px';
    });
    
    document.addEventListener('mouseup', function() {
        if (isDragging) {
            isDragging = false;
            draggable.classList.remove('dragging');
            
            draggable.style.transition = 'transform 0.2s';
            draggable.style.transform = 'scale(1.1)';
            setTimeout(() => {
                draggable.style.transform = 'scale(1)';
                setTimeout(() => {
                    draggable.style.transition = '';
                }, 200);
            }, 200);
        }
    });
}


// ===== УВЕЛИЧЕНИЕ ИЗОБРАЖЕНИЙ =====

function setupImageLightbox() {
    const lightbox = document.getElementById('imageLightbox');
    const lightboxContent = document.getElementById('imageLightboxContent');

    if (!lightbox || !lightboxContent || lightbox.dataset.initialized === 'true') {
        return;
    }

    let isOpen = false;

    function closeLightbox() {
        lightbox.classList.remove('active');
        lightbox.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('image-lightbox-open');
        isOpen = false;

        setTimeout(() => {
            if (!isOpen) {
                lightboxContent.innerHTML = '';
            }
        }, 250);
    }

    function openLightbox(imageElement) {
        const fullSrc = imageElement.dataset.fullsrc || imageElement.getAttribute('src') || imageElement.currentSrc || imageElement.src;
        if (!fullSrc) return;

        const lightboxImage = document.createElement('img');
        lightboxImage.className = 'image-lightbox-img';
        lightboxImage.src = fullSrc;
        lightboxImage.alt = '';
        lightboxImage.draggable = false;

        lightboxContent.innerHTML = '';
        lightboxContent.appendChild(lightboxImage);

        lightbox.classList.add('active');
        lightbox.setAttribute('aria-hidden', 'false');
        document.body.classList.add('image-lightbox-open');
        isOpen = true;
    }

    document.addEventListener('click', function(e) {
        const clickedImage = e.target.closest('.excursion-detail-image[data-image-modal="true"]');

        if (clickedImage) {
            e.preventDefault();
            e.stopPropagation();

            if (isOpen) {
                closeLightbox();
            } else {
                openLightbox(clickedImage);
            }
            return;
        }

        if (isOpen) {
            closeLightbox();
        }
    });

    lightbox.addEventListener('click', function() {
        if (isOpen) {
            closeLightbox();
        }
    });

    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && isOpen) {
            closeLightbox();
        }
    });

    lightbox.dataset.initialized = 'true';
}

// ===== АВТОРИЗАЦИЯ =====

function setupAuthForms() {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('login-email').value;
            const password = document.getElementById('login-password').value;
            
            const result = await api.login(email, password);
            
            if (result.success) {
                alert('Вход успешный!');
                location.href = '/index.php?page=profile';
            } else {
                alert('Ошибка: ' + (result.error || 'Неверные учетные данные'));
            }
        });
    }
    
    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const name = document.getElementById('reg-name').value;
            const email = document.getElementById('reg-email').value;
            const phone = document.getElementById('reg-phone').value;
            const password = document.getElementById('reg-password').value;
            const confirmPassword = document.getElementById('reg-confirm-password').value;
            
            const result = await api.register(name, email, phone, password, confirmPassword);
            
            if (result.success) {
                alert('Регистрация успешна!');
                location.href = '/index.php?page=profile';
            } else {
                alert('Ошибка: ' + (result.error || 'Ошибка при регистрации'));
            }
        });
    }
}

function showRegisterForm() {
    document.getElementById('login-form').classList.add('d-none');
    document.getElementById('register-form').classList.remove('d-none');
}

function showLoginForm() {
    document.getElementById('register-form').classList.add('d-none');
    document.getElementById('login-form').classList.remove('d-none');
}

async function logout() {
    if (confirm('Вы уверены, что хотите выйти?')) {
        await api.logout();
        alert('Вы вышли из системы');
        location.href = '/index.php';
    }
}

// ===== ФУНКЦИЯ ПОЛУЧЕНИЯ БАЛАНСА ПОЛЬЗОВАТЕЛЯ =====

function getUserBalance() {
    let balance = 0;
    
    // 1. Пробуем получить из специального скрытого элемента на странице билетов или экскурсий
    const userDataElement = document.getElementById('user-balance-data');
    if (userDataElement && userDataElement.dataset.userBalance) {
        balance = parseFloat(userDataElement.dataset.userBalance) || 0;
        console.log('Баланс из user-balance-data:', balance);
        return balance;
    }
    
    // 2. Пробуем получить из глобальной переменной
    if (window.userBalance !== undefined) {
        balance = parseFloat(window.userBalance) || 0;
        console.log('Баланс из window.userBalance:', balance);
        return balance;
    }
    
    // 3. Пробуем получить из data-атрибута на странице профиля
    const userElement = document.querySelector('[data-user-balance]');
    if (userElement && userElement.dataset.userBalance) {
        balance = parseFloat(userElement.dataset.userBalance) || 0;
        console.log('Баланс из data-user-balance:', balance);
        return balance;
    }
    
    // 4. Пробуем получить из текста на странице профиля
    const balanceText = document.getElementById('user-balance');
    if (balanceText) {
        const match = balanceText.textContent.match(/(\d+)/);
        if (match) {
            balance = parseInt(match[0]) || 0;
            console.log('Баланс из текста user-balance:', balance);
            return balance;
        }
    }
    
    console.log('Баланс не найден, возвращаем 0');
    return 0;
}

// ===== БИЛЕТЫ =====

let ticketCatalog = {};
let ticketOrder = {};
let totalTicketPrice = 0;

function getTicketCatalog() {
    return (window.ticketTypes && typeof window.ticketTypes === 'object') ? window.ticketTypes : {};
}

function buildEmptyTicketOrder() {
    const catalog = getTicketCatalog();
    const order = {};

    Object.entries(catalog).forEach(([type, item]) => {
        order[type] = {
            quantity: 0,
            price: parseInt(item.price) || 0,
            name: item.name || type
        };
    });

    return order;
}

function setupTicketsCalculator() {
    if (!document.querySelector('.ticket-quantity')) return;

    ticketCatalog = getTicketCatalog();
    ticketOrder = buildEmptyTicketOrder();

    const quantityInputs = document.querySelectorAll('.ticket-quantity');
    quantityInputs.forEach(input => {
        input.addEventListener('change', updateTicketsOrder);
        input.addEventListener('input', updateTicketsOrder);
    });
    
    updateTicketsOrder();
    calculateFamilyTotal();
}

function updateTicketsOrder() {
    ticketOrder = buildEmptyTicketOrder();
    totalTicketPrice = 0;
    
    document.querySelectorAll('.ticket-quantity').forEach(input => {
        const type = input.dataset.type;
        const quantity = parseInt(input.value) || 0;
        const price = parseInt(input.dataset.price) || 0;
        const name = input.dataset.name || (ticketCatalog[type] ? ticketCatalog[type].name : type);
        
        if (ticketOrder[type]) {
            ticketOrder[type].quantity = quantity;
            ticketOrder[type].price = price;
            ticketOrder[type].name = name;
            totalTicketPrice += quantity * price;
        }
    });
    
    updateTicketSummary();
}

function updateTicketSummary() {
    const orderSummary = document.getElementById('order-summary');
    const totalElement = document.getElementById('total-price');
    
    if (!orderSummary || !totalElement) return;
    
    if (totalTicketPrice === 0) {
        orderSummary.innerHTML = '<p class="text-muted">Выберите билеты</p>';
    } else {
        let summaryHTML = '';
        
        for (const data of Object.values(ticketOrder)) {
            if (data.quantity > 0) {
                const itemTotal = data.quantity * data.price;
                summaryHTML += `
                    <div class="price-item">
                        <span>${data.name} × ${data.quantity}:</span>
                        <span class="price-value">${itemTotal} руб.</span>
                    </div>
                `;
            }
        }
        orderSummary.innerHTML = summaryHTML;
    }
    
    totalElement.textContent = `${totalTicketPrice} руб.`;
}

async function checkAuthAndPurchase() {
    if (totalTicketPrice === 0) {
        alert('Выберите хотя бы один билет!');
        return;
    }
    
    showPurchaseModal();
}

function showPurchaseModal() {
    const modal = new bootstrap.Modal(document.getElementById('purchaseModal'));
    const purchaseDetails = document.getElementById('purchase-details');
    const currentBalance = document.getElementById('current-balance');
    const userBalance = getUserBalance();
    
    let detailsHTML = '<h6>Детали заказа:</h6>';
    
    for (const data of Object.values(ticketOrder)) {
        if (data.quantity > 0) {
            detailsHTML += `<p>${data.name} × ${data.quantity} = ${data.quantity * data.price} руб.</p>`;
        }
    }
    detailsHTML += `<p><strong>Итого: ${totalTicketPrice} руб.</strong></p>`;
    
    const maxBonuses = Math.min(userBalance, totalTicketPrice);
    
    detailsHTML += `
        <hr>
        <div class="mb-3">
            <label class="form-label fw-bold">Списать бонусы:</label>
            <div class="input-group">
                <input type="number" class="form-control" id="bonuses-to-use" 
                       min="0" max="${maxBonuses}" value="0" step="100">
                <span class="input-group-text">бонусов</span>
            </div>
            <small class="text-muted">Максимум: ${maxBonuses} бонусов (доступно: ${userBalance} бонусов)</small>
        </div>
        <div id="bonus-preview" class="small"></div>
    `;
    
    purchaseDetails.innerHTML = detailsHTML;
    currentBalance.textContent = `${userBalance.toFixed(2)} бонусов`;
    
    setTimeout(() => {
        const bonusInput = document.getElementById('bonuses-to-use');
        if (bonusInput) {
            bonusInput.addEventListener('input', updateBonusPreview);
            updateBonusPreview();
        }
    }, 100);
    
    modal.show();
}

function updateBonusPreview() {
    const bonusInput = document.getElementById('bonuses-to-use');
    if (!bonusInput) return;
    
    const bonusesToUse = parseInt(bonusInput.value) || 0;
    const maxBonuses = parseInt(bonusInput.max) || 0;
    
    if (bonusesToUse > maxBonuses) {
        bonusInput.value = maxBonuses;
    }
    
    const finalBonuses = Math.min(bonusesToUse, maxBonuses);
    const toPay = totalTicketPrice - finalBonuses;
    
    const previewDiv = document.getElementById('bonus-preview');
    previewDiv.innerHTML = `
        <p class="mb-0">К оплате: <strong>${toPay} руб.</strong> (списываем ${finalBonuses} бонусов)</p>
    `;
}

async function confirmPurchase() {
    const bonusInput = document.getElementById('bonuses-to-use');
    const useBonuses = bonusInput ? parseInt(bonusInput.value) || 0 : 0;
    
    const result = await api.buyTickets({ 
        total: totalTicketPrice,
        useBonuses: useBonuses 
    });
    
    if (result.success) {
        let message = 'Покупка успешно завершена!';
        if (result.bonusesUsed > 0) {
            message += ` Списано ${result.bonusesUsed} бонусов.`;
        }
        alert(message);
        location.href = '/index.php?page=profile';
    } else {
        alert('Ошибка: ' + (result.error || 'Ошибка при покупке'));
    }
}

function resetTicketsOrder() {
    document.querySelectorAll('.ticket-quantity').forEach(input => {
        input.value = 0;
    });
    updateTicketsOrder();
}

// ===== КАЛЬКУЛЯТОР СЕМЕЙНОГО ПОСЕЩЕНИЯ =====

function changeFamilyCount(type, delta) {
    const input = document.getElementById(`family-${type}`);
    if (!input) return;

    let value = (parseInt(input.value) || 0) + delta;
    
    if (value < 0) value = 0;
    if (value > 10) value = 10;
    
    input.value = value;
    calculateFamilyTotal();
}

function calculateFamilyTotal() {
    const catalog = getTicketCatalog();
    let baseTotal = 0;

    Object.entries(catalog).forEach(([type, item]) => {
        const input = document.getElementById(`family-${type}`);
        const count = parseInt(input?.value) || 0;
        const price = parseInt(item.price) || 0;
        const itemTotal = count * price;
        const totalEl = document.getElementById(`${type}-total`);
        const labelEl = document.getElementById(`${type}-summary-label`);

        if (labelEl) {
            labelEl.textContent = `${item.name} (${count}×${price}):`;
        }
        if (totalEl) {
            totalEl.textContent = `${itemTotal} руб.`;
        }

        baseTotal += itemTotal;
    });
    
    const baseTotalEl = document.getElementById('base-total');
    const familyTotalEl = document.getElementById('family-total');
    const savingsEl = document.getElementById('savings');

    if (baseTotalEl) baseTotalEl.textContent = `${baseTotal} руб.`;
    if (familyTotalEl) familyTotalEl.textContent = `${baseTotal} руб.`;
    if (savingsEl) savingsEl.textContent = '0';
}

function applyFamilyCalculation() {
    const catalog = getTicketCatalog();

    Object.keys(catalog).forEach(type => {
        const familyInput = document.getElementById(`family-${type}`);
        const purchaseInput = document.querySelector(`.ticket-quantity[data-type="${type}"]`);

        if (familyInput && purchaseInput) {
            purchaseInput.value = parseInt(familyInput.value) || 0;
        }
    });

    updateTicketsOrder();
    alert('✅ Расчет применен к форме заказа!');
}

function resetFamilyCalculator() {
    document.querySelectorAll('.family-count-input').forEach(input => {
        input.value = input.dataset.default || 0;
    });
    
    calculateFamilyTotal();
    resetTicketsOrder();
}

// ===== ЭКСКУРСИИ =====

let selectedExcursion = {
    id: '',
    name: '',
    price: 0,
    maxPeople: 15,
    duration: ''
};

function selectExcursion(excursionId) {
    const excursions = excursionsDataGlobal || [];
    const excursion = excursions.find(e => String(e.id) === String(excursionId));
    
    if (!excursion) return;
    
    selectedExcursion = {
        id: excursion.id,
        name: excursion.name,
        price: excursion.price,
        maxPeople: excursion.maxPeople,
        duration: excursion.duration
    };
    
    const selectedInput = document.getElementById('selected-excursion');
    const priceInput = document.getElementById('excursion-price');
    
    if (selectedInput) selectedInput.value = excursion.name;
    if (priceInput) priceInput.value = excursion.price;
    
    const participantsInput = document.getElementById('participants');
    if (participantsInput) {
        participantsInput.max = excursion.maxPeople;
        if (parseInt(participantsInput.value) > excursion.maxPeople) {
            participantsInput.value = excursion.maxPeople;
        }
    }
    
    updateExcursionTotal();
}

function updateExcursionTotal() {
    const participants = parseInt(document.getElementById('participants')?.value) || 1;
    const total = selectedExcursion.price * participants;
    
    const totalElement = document.getElementById('excursion-total');
    if (totalElement) {
        totalElement.textContent = total + ' руб.';
    }
    
    const summaryElement = document.getElementById('excursion-summary');
    if (summaryElement && selectedExcursion.name) {
        summaryElement.innerHTML = `
            <p><strong>${selectedExcursion.name}</strong></p>
            <p>Участников: ${participants}</p>
            <p>Цена за человека: ${selectedExcursion.price} руб.</p>
            <p>Длительность: ${selectedExcursion.duration}</p>
        `;
    }
}

function checkAuthAndBookExcursion() {
    if (!selectedExcursion.name) {
        alert('Пожалуйста, выберите экскурсию!');
        return;
    }
    
    const dateInput = document.getElementById('excursion-date');
    if (!dateInput.value) {
        alert('Пожалуйста, выберите дату!');
        return;
    }
    
    showExcursionModal();
}

// ОБНОВЛЕННАЯ функция показа модального окна бронирования экскурсии
function showExcursionModal() {
    const participants = parseInt(document.getElementById('participants').value) || 1;
    const total = selectedExcursion.price * participants;
    const dateInput = document.getElementById('excursion-date');
    const timeSelect = document.getElementById('excursion-time');
    
    const modal = new bootstrap.Modal(document.getElementById('bookingModal'));
    
    // ПОЛУЧАЕМ АКТУАЛЬНЫЙ БАЛАНС - используем ту же функцию, что и для билетов
    const userBalance = getUserBalance();
    console.log('Текущий баланс пользователя (экскурсия):', userBalance);
    
    const maxBonuses = Math.min(userBalance, total);
    
    const detailsHTML = `
        <h6>Детали бронирования:</h6>
        <p><strong>Экскурсия:</strong> ${selectedExcursion.name}</p>
        <p><strong>Дата:</strong> ${dateInput.value}</p>
        <p><strong>Время:</strong> ${timeSelect.value}</p>
        <p><strong>Участников:</strong> ${participants}</p>
        <p><strong>Длительность:</strong> ${selectedExcursion.duration}</p>
        <p><strong>Стоимость:</strong> ${total} руб.</p>
        
        <hr>
        <div class="mb-3">
            <label class="form-label fw-bold">Списать бонусы:</label>
            <div class="input-group">
                <input type="number" class="form-control" id="booking-bonuses-to-use" 
                       min="0" max="${maxBonuses}" value="0" step="100">
                <span class="input-group-text">бонусов</span>
            </div>
            <small class="text-muted">Максимум: ${maxBonuses} бонусов (доступно: ${userBalance} бонусов)</small>
        </div>
        <div id="booking-bonus-preview" class="small"></div>
    `;
    
    document.getElementById('booking-details').innerHTML = detailsHTML;
    document.getElementById('booking-balance').textContent = `${userBalance.toFixed(2)} бонусов`;
    
    // Добавляем обработчик для поля ввода бонусов
    setTimeout(() => {
        const bonusInput = document.getElementById('booking-bonuses-to-use');
        if (bonusInput) {
            bonusInput.addEventListener('input', updateBookingBonusPreview);
            updateBookingBonusPreview();
        }
    }, 100);
    
    modal.show();
}

function updateBookingBonusPreview() {
    const bonusInput = document.getElementById('booking-bonuses-to-use');
    if (!bonusInput) return;
    
    const participants = parseInt(document.getElementById('participants').value) || 1;
    const total = selectedExcursion.price * participants;
    
    const bonusesToUse = parseInt(bonusInput.value) || 0;
    const maxBonuses = parseInt(bonusInput.max);
    
    if (bonusesToUse > maxBonuses) {
        bonusInput.value = maxBonuses;
    }
    
    const finalBonuses = Math.min(bonusesToUse, maxBonuses);
    const toPay = total - finalBonuses;
    
    const previewDiv = document.getElementById('booking-bonus-preview');
    previewDiv.innerHTML = `
        <p class="mb-0">К оплате: <strong>${toPay} руб.</strong> (списываем ${finalBonuses} бонусов)</p>
    `;
}

// Обновленная функция подтверждения бронирования
async function confirmBooking() {
    const participants = parseInt(document.getElementById('participants').value) || 1;
    const total = selectedExcursion.price * participants;
    
    const bonusInput = document.getElementById('booking-bonuses-to-use');
    const useBonuses = bonusInput ? parseInt(bonusInput.value) || 0 : 0;
    
    const result = await api.bookExcursion({
        excursionName: selectedExcursion.name,
        date: document.getElementById('excursion-date').value,
        time: document.getElementById('excursion-time').value,
        participants: participants,
        total: total,
        duration: selectedExcursion.duration,
        useBonuses: useBonuses
    });
    
    if (result.success) {
        let message = 'Экскурсия успешно забронирована!';
        if (result.bonusesUsed > 0) {
            message += ` Списано ${result.bonusesUsed} бонусов.`;
        }
        alert(message);
        location.href = '/index.php?page=profile';
    } else {
        alert('Ошибка: ' + (result.error || 'Ошибка при бронировании'));
    }
}

// ===== ОТЗЫВЫ / FEEDBACK =====

let captchaText = '';
let captchaTimer = 300;
let isCaptchaReady = false;

function setupFeedbackForm() {
    const feedbackForm = document.getElementById('feedbackForm');
    if (!feedbackForm) return;
    
    feedbackForm.addEventListener('submit', handleFormSubmit);
    
    initializeStars();
    initializeCaptcha();
    
    const messageInput = document.getElementById('message');
    const captchaInput = document.getElementById('captcha-input');
    const subjectSelect = document.getElementById('subject');
    
    if (messageInput) messageInput.addEventListener('input', checkFormValidity);
    if (captchaInput) captchaInput.addEventListener('input', checkFormValidity);
    if (subjectSelect) subjectSelect.addEventListener('change', checkFormValidity);
}

function initializeStars() {
    const starsContainer = document.querySelector('.stars-container');
    if (!starsContainer) return;
    
    const stars = starsContainer.querySelectorAll('.star');
    const ratingInput = document.getElementById('rating');
    
    stars.forEach(star => {
        star.addEventListener('click', function() {
            const value = parseInt(this.dataset.value);
            ratingInput.value = value;
            
            stars.forEach(s => {
                if (parseInt(s.dataset.value) <= value) {
                    s.style.color = '#ffc107';
                } else {
                    s.style.color = '#ccc';
                }
            });
            
            checkFormValidity();
        });
    });
}

function initializeCaptcha() {
    generateCaptchaUI();
    startCaptchaTimer();
}

function generateCaptchaUI() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    captchaText = '';
    for (let i = 0; i < 6; i++) {
        captchaText += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    
    const canvas = document.createElement('canvas');
    canvas.width = 250;
    canvas.height = 80;
    const ctx = canvas.getContext('2d');
    
    ctx.fillStyle = '#f0f0f0';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.strokeStyle = '#ddd';
    for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(Math.random() * canvas.width, 0);
        ctx.lineTo(Math.random() * canvas.width, canvas.height);
        ctx.stroke();
    }
    
    ctx.font = 'bold 40px Arial';
    ctx.fillStyle = '#333';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    for (let i = 0; i < captchaText.length; i++) {
        ctx.save();
        ctx.translate(40 + i * 35, 40);
        ctx.rotate((Math.random() - 0.5) * 0.4);
        ctx.fillText(captchaText[i], 0, 0);
        ctx.restore();
    }
    
    const captchaDisplay = document.getElementById('captcha-display');
    if (captchaDisplay) {
        captchaDisplay.innerHTML = '';
        captchaDisplay.appendChild(canvas);
    }
    
    const captchaAnswer = document.getElementById('captcha-answer');
    if (captchaAnswer) {
        captchaAnswer.value = captchaText;
    }
    
    isCaptchaReady = true;
    checkFormValidity();
}

function refreshCaptcha() {
    const captchaInput = document.getElementById('captcha-input');
    if (captchaInput) {
        captchaInput.value = '';
    }
    
    generateCaptchaUI();
    captchaTimer = 300;
    
    const timerElement = document.getElementById('captcha-timer');
    if (timerElement) {
        const minutes = Math.floor(captchaTimer / 60);
        const seconds = captchaTimer % 60;
        timerElement.textContent = `Действительно: ${minutes}:${seconds.toString().padStart(2, '0')}`;
    }
}

function startCaptchaTimer() {
    setInterval(() => {
        captchaTimer--;
        
        if (captchaTimer <= 0) {
            refreshCaptcha();
        } else {
            const minutes = Math.floor(captchaTimer / 60);
            const seconds = captchaTimer % 60;
            const timerElement = document.getElementById('captcha-timer');
            if (timerElement) {
                timerElement.textContent = `Действительно: ${minutes}:${seconds.toString().padStart(2, '0')}`;
            }
        }
    }, 1000);
}

function checkFormValidity() {
    const submitBtn = document.getElementById('submit-btn');
    if (!submitBtn) return;
    
    const rating = document.getElementById('rating')?.value;
    const captchaInput = document.getElementById('captcha-input')?.value;
    const message = document.getElementById('message')?.value;
    
    const hasRating = rating && rating !== '0';
    const hasCaptcha = captchaInput && captchaInput.trim().length > 0;
    const hasMessage = message && message.trim().length > 0;
    
    const isValid = hasRating && hasMessage && hasCaptcha && isCaptchaReady;
    submitBtn.disabled = !isValid;
}

async function handleFormSubmit(e) {
    e.preventDefault();
    
    const rating = parseInt(document.getElementById('rating').value);
    const message = document.getElementById('message').value;
    const captchaInput = document.getElementById('captcha-input').value;
    const captchaAnswer = document.getElementById('captcha-answer').value;
    const subject = document.getElementById('subject').value;
    
    if (captchaInput.toUpperCase() !== captchaAnswer.toUpperCase()) {
        alert('Неверный код с картинки!');
        refreshCaptcha();
        return;
    }
    
    const submitBtn = document.getElementById('submit-btn');
    const submitText = document.getElementById('submit-text');
    const submitSpinner = document.getElementById('submit-spinner');
    
    if (submitBtn) submitBtn.disabled = true;
    if (submitText) submitText.classList.add('d-none');
    if (submitSpinner) submitSpinner.classList.remove('d-none');
    
    const result = await api.submitReview({
        rating,
        message,
        subject
    });
    
    if (result.success) {
        alert('Спасибо за ваш отзыв!');
        document.getElementById('feedbackForm').reset();
        document.getElementById('rating').value = '0';
        document.querySelectorAll('.star').forEach(s => {
            s.style.color = '#ccc';
        });
        refreshCaptcha();
        
        // Если мы на странице feedback, показываем сообщение и перенаправляем
        if (window.location.href.includes('page=feedback')) {
            setTimeout(() => {
                window.location.href = 'index.php?page=home';
            }, 1500);
        } else {
            // Если мы на главной, перезагружаем отзывы
            loadReviewsForHomePage();
        }
    } else {
        alert('Ошибка: ' + (result.error || 'Ошибка при отправке отзыва'));
    }
    
    if (submitBtn) submitBtn.disabled = false;
    if (submitText) submitText.classList.remove('d-none');
    if (submitSpinner) submitSpinner.classList.add('d-none');
}

// ===== ПРОФИЛЬ =====

function setupProfileButtons() {
    const paymentBtn = document.querySelector('[onclick*="showPaymentModal"]');
    if (paymentBtn) {
        paymentBtn.addEventListener('click', showPaymentModal);
    }
}

function showPaymentModal() {
    const paymentModal = new bootstrap.Modal(document.getElementById('paymentModal'));
    paymentModal.show();
}

function setAmount(amount) {
    const amountInput = document.getElementById('amount');
    if (amountInput) {
        amountInput.value = amount;
    }
}

async function processPayment() {
    const amount = parseInt(document.getElementById('amount').value);
    
    if (!amount || amount < 100) {
        alert('Минимальная сумма пополнения: 100 бонусов');
        return;
    }
    
    const result = await api.topUpBalance(amount);
    
    if (result.success) {
        alert(`Бонусный счет пополнен на ${amount} бонусов!`);
        
        const paymentModal = bootstrap.Modal.getInstance(document.getElementById('paymentModal'));
        if (paymentModal) paymentModal.hide();
        
        document.getElementById('amount').value = '1000';
        location.reload();
    } else {
        alert('Ошибка: ' + (result.error || 'Ошибка при пополнении'));
    }
}

// ===== ПРОМОКОДЫ =====

async function applyPromoCode() {
    const codeInput = document.getElementById('promo-code');
    const messageDiv = document.getElementById('promo-message');
    const code = codeInput.value.trim().toUpperCase();
    
    if (!code) {
        messageDiv.innerHTML = '<span class="text-danger">Введите промокод</span>';
        return;
    }
    
    messageDiv.innerHTML = '<span class="text-info">Проверяем...</span>';
    console.log('Отправляем промокод:', code);
    
    try {
        const result = await api.request('applyPromoCode', { code });
        console.log('Ответ от сервера:', result);
        
        if (result.success) {
            messageDiv.innerHTML = '<span class="text-success">✓ ' + result.message + '</span>';
            document.getElementById('user-balance').textContent = result.balance + ' бонусов';
            codeInput.value = '';
            
            // Обновляем data-атрибут
            const balanceCard = document.querySelector('[data-user-balance]');
            if (balanceCard) {
                balanceCard.dataset.userBalance = result.balance;
            }
            
            // Обновляем скрытый элемент на странице билетов и экскурсий, если он есть
            const userDataElement = document.getElementById('user-balance-data');
            if (userDataElement) {
                userDataElement.dataset.userBalance = result.balance;
            }
            
            // Обновляем глобальную переменную
            window.userBalance = result.balance;
            
            showNotification(result.message, 'success');
        } else {
            messageDiv.innerHTML = '<span class="text-danger">✗ ' + (result.error || 'Ошибка') + '</span>';
        }
    } catch (error) {
        console.error('Ошибка при активации промокода:', error);
        messageDiv.innerHTML = '<span class="text-danger">✗ Ошибка соединения с сервером</span>';
    }
}

// ===== ИГРА =====

function setupGameButtons() {
    const startBtn = document.getElementById('startBtn');
    const resetBtn = document.getElementById('resetBtn');
    
    if (startBtn) startBtn.addEventListener('click', startGame);
    if (resetBtn) resetBtn.addEventListener('click', resetGame);
}

let gameState = {
    score: 0,
    timeLeft: 60,
    totalClicks: 0,
    successfulClicks: 0,
    gameActive: false,
    animalsOnScreen: [],
    gameTimer: null,
    spawnTimer: null,
    startTime: null
};

const ANIMALS = [
    { emoji: '🐒', points: 10, color: '#ff6b6b' },
    { emoji: '🐘', points: 15, color: '#4ecdc4' },
    { emoji: '🐧', points: 8, color: '#45b7d1' },
    { emoji: '🐍', points: 12, color: '#96ceb4' },
    { emoji: '🦓', points: 10, color: '#feca57' },
    { emoji: '🦁', points: 20, color: '#ff9f43' }
];

function startGame() {
    resetGame();
    gameState.gameActive = true;
    gameState.startTime = Date.now();
    
    const startBtn = document.getElementById('startBtn');
    const resetBtn = document.getElementById('resetBtn');
    if (startBtn) startBtn.disabled = true;
    if (resetBtn) resetBtn.disabled = false;
    
    gameState.gameTimer = setInterval(() => {
        gameState.timeLeft--;
        document.getElementById('time').textContent = gameState.timeLeft;
        
        const timerFill = document.getElementById('timerFill');
        if (timerFill) {
            timerFill.style.width = (gameState.timeLeft / 60 * 100) + '%';
        }
        
        if (gameState.timeLeft <= 0) {
            clearInterval(gameState.gameTimer);
            clearInterval(gameState.spawnTimer);
            endGame();
        }
    }, 1000);
    
    spawnAnimalInterval();
}

function spawnAnimalInterval() {
    if (!gameState.gameActive) return;
    
    const gameArea = document.getElementById('gameArea');
    if (!gameArea) return;
    
    const animal = ANIMALS[Math.floor(Math.random() * ANIMALS.length)];
    const animalElement = document.createElement('div');
    animalElement.className = 'animal-square';
    animalElement.innerHTML = animal.emoji;
    animalElement.style.backgroundColor = animal.color;
    animalElement.dataset.points = animal.points;
    
    const maxX = gameArea.clientWidth - 80;
    const maxY = gameArea.clientHeight - 80;
    animalElement.style.left = Math.floor(Math.random() * maxX) + 'px';
    animalElement.style.top = Math.floor(Math.random() * maxY) + 'px';
    
    animalElement.addEventListener('click', () => clickAnimal(animalElement, animal.points));
    
    gameArea.appendChild(animalElement);
    gameState.animalsOnScreen.push(animalElement);
    
    setTimeout(() => {
        if (animalElement.parentNode) {
            animalElement.remove();
        }
    }, 3000);
    
    if (gameState.gameActive) {
        gameState.spawnTimer = setTimeout(spawnAnimalInterval, 1000);
    }
}

function clickAnimal(element, points) {
    if (!gameState.gameActive) return;
    
    gameState.totalClicks++;
    gameState.successfulClicks++;
    gameState.score += points;
    
    document.getElementById('score').textContent = gameState.score;
    document.getElementById('clicks').textContent = gameState.totalClicks;
    
    const elapsedSeconds = (Date.now() - gameState.startTime) / 1000;
    const clicksPerSecond = (gameState.successfulClicks / elapsedSeconds).toFixed(1);
    document.getElementById('speed').textContent = clicksPerSecond;
    
    element.classList.add('clicked');
    
    setTimeout(() => {
        if (element.parentNode) element.remove();
    }, 300);
}

function resetGame() {
    if (gameState.gameTimer) clearInterval(gameState.gameTimer);
    if (gameState.spawnTimer) clearInterval(gameState.spawnTimer);
    
    gameState = {
        score: 0,
        timeLeft: 60,
        totalClicks: 0,
        successfulClicks: 0,
        gameActive: false,
        animalsOnScreen: [],
        gameTimer: null,
        spawnTimer: null,
        startTime: null
    };
    
    document.getElementById('score').textContent = '0';
    document.getElementById('time').textContent = '60';
    document.getElementById('clicks').textContent = '0';
    document.getElementById('speed').textContent = '0.0';
    
    const timerFill = document.getElementById('timerFill');
    if (timerFill) {
        timerFill.style.width = '100%';
    }
    
    const gameArea = document.getElementById('gameArea');
    if (gameArea) {
        gameArea.innerHTML = '';
    }
    
    const startBtn = document.getElementById('startBtn');
    if (startBtn) startBtn.disabled = false;
}

function endGame() {
    gameState.gameActive = false;
    
    const startBtn = document.getElementById('startBtn');
    if (startBtn) startBtn.disabled = false;
    
    const gameArea = document.getElementById('gameArea');
    if (gameArea) {
        gameArea.innerHTML = '';
    }
    
    const elapsedSeconds = (Date.now() - gameState.startTime) / 1000;
    const clicksPerSecond = (gameState.successfulClicks / elapsedSeconds).toFixed(1);
    const accuracy = gameState.totalClicks > 0 ? Math.round((gameState.successfulClicks / gameState.totalClicks) * 100) : 100;
    
    document.getElementById('finalScore').textContent = gameState.score;
    document.getElementById('finalTotalScore').textContent = gameState.score;
    document.getElementById('finalTotalClicks').textContent = gameState.totalClicks;
    document.getElementById('finalSpeed').textContent = clicksPerSecond;
    document.getElementById('finalAccuracy').textContent = `${accuracy}%`;
    
    const gameOverModal = document.getElementById('gameOverModal');
    if (gameOverModal) {
        gameOverModal.style.display = 'flex';
    }
}

function closeModal() {
    const gameOverModal = document.getElementById('gameOverModal');
    if (gameOverModal) {
        gameOverModal.style.display = 'none';
    }
}

function restartGame() {
    closeModal();
    setTimeout(startGame, 500);
}

// ===== ЖИВОТНЫЕ - DRAG AND DROP =====

function setupAnimalsDragDrop() {
    if (!document.getElementById('animalsContainer')) return;
    
    initializeDragAndDrop();
}

function initializeDragAndDrop() {
    const animalsData = Array.isArray(window.animalsData) ? window.animalsData : [];

    if (!animalsData.length) {
        renderAnimals([]);
        setupEventListeners();
        return;
    }

    const serverOrder = Array.isArray(window.savedAnimalsOrder)
        ? window.savedAnimalsOrder.map(id => parseInt(id, 10)).filter(Number.isInteger)
        : [];

    let localOrder = [];
    try {
        const parsed = JSON.parse(localStorage.getItem('animalsOrder') || '[]');
        localOrder = Array.isArray(parsed)
            ? parsed.map(id => parseInt(id, 10)).filter(Number.isInteger)
            : [];
    } catch (error) {
        localOrder = [];
    }

    const preferredOrder = serverOrder.length ? serverOrder : localOrder;
    const animals = applyAnimalsOrder(animalsData, preferredOrder);

    renderAnimals(animals);
    setupEventListeners();
}

function applyAnimalsOrder(animalsData, orderIds) {
    if (!Array.isArray(animalsData) || !animalsData.length) {
        return [];
    }

    if (!Array.isArray(orderIds) || !orderIds.length) {
        return [...animalsData];
    }

    const animalsById = new Map(animalsData.map(animal => [Number(animal.id), animal]));
    const orderedIds = [...new Set(orderIds.map(id => Number(id)).filter(Number.isInteger))];
    const orderedAnimals = orderedIds.map(id => animalsById.get(id)).filter(Boolean);
    const remainingAnimals = animalsData.filter(animal => !orderedIds.includes(Number(animal.id)));

    return [...orderedAnimals, ...remainingAnimals];
}

function renderAnimals(animals) {
    const container = document.getElementById('animalsContainer');
    if (!container) return;

    if (!animals.length) {
        container.innerHTML = `
            <div class="col-12">
                <div class="alert alert-warning text-center mb-0">
                    В базе данных пока нет животных для отображения.
                </div>
            </div>
        `;
        return;
    }

    container.innerHTML = animals.map(animal => `
        <div class="col-md-6 col-lg-4 animal-card-wrapper" data-id="${animal.id}">
            <div class="card animal-card h-100 draggable" draggable="true" id="animal-${animal.id}">
                <div class="drag-controls">
                    <div class="drag-handle">↕</div>
                </div>
                <img src="${animal.image}" class="card-img-top animal-image" alt="${animal.name}" onerror="this.src='img/logo.png'">
                <div class="card-body text-center">
                    <h5 class="card-title">${animal.name}</h5>
                    <span class="badge bg-success mb-2">${animal.category}</span>
                </div>
            </div>
        </div>
    `).join('');

    setupDragEvents();
}

function setupDragEvents() {
    const draggables = document.querySelectorAll('.draggable');
    const dropZone = document.getElementById('dropZone');
    const saveBtn = document.getElementById('saveOrderBtn');
    const container = document.getElementById('animalsContainer');
    const resetBtn = document.getElementById('reset-order');

    let draggedElement = null;

    draggables.forEach(draggable => {
        draggable.ondragstart = function(e) {
            draggedElement = this;
            this.classList.add('dragging');
            e.dataTransfer.setData('text/plain', this.id);
            if (saveBtn) saveBtn.style.display = 'block';
        };

        draggable.ondragend = function() {
            this.classList.remove('dragging');
            if (dropZone) dropZone.classList.remove('active');
        };
    });

    if (dropZone) {
        dropZone.ondragover = function(e) {
            e.preventDefault();
            this.classList.add('active');
        };

        dropZone.ondragleave = function() {
            this.classList.remove('active');
        };

        dropZone.ondrop = function(e) {
            e.preventDefault();
            this.classList.remove('active');
            
            if (draggedElement) {
                const animalName = draggedElement.querySelector('.card-title').textContent;
                
                draggedElement.style.transition = 'all 0.5s ease';
                draggedElement.style.transform = 'translateY(20px)';
                draggedElement.style.opacity = '0';
                
                setTimeout(() => {
                    showNotification(`🎉 ${animalName} добавлен в избранное!`, 'success');
                    draggedElement.style.transition = '';
                    draggedElement.style.transform = '';
                    draggedElement.style.opacity = '';
                    draggedElement.classList.remove('dragging');
                }, 500);
            }
        };
    }

    if (container) {
        container.ondragover = function(e) {
            e.preventDefault();
            const afterElement = getDragAfterElement(this, e.clientY);
            const draggable = document.querySelector('.dragging');
            
            if (draggable) {
                if (afterElement == null) {
                    this.appendChild(draggable.parentElement);
                } else {
                    this.insertBefore(draggable.parentElement, afterElement.parentElement);
                }
            }
        };
    }

    if (saveBtn) {
        saveBtn.onclick = async function() {
            this.disabled = true;
            const result = await saveAnimalsOrder();
            this.disabled = false;
            this.style.display = 'none';
            showNotification(result.message, result.type);
        };
    }

    if (resetBtn) {
        resetBtn.onclick = async function() {
            await resetAnimalsOrder();
            if (saveBtn) saveBtn.style.display = 'none';
        };
    }
}

function getDragAfterElement(container, y) {
    const draggableElements = [...container.querySelectorAll('.draggable:not(.dragging)')];
    
    return draggableElements.reduce((closest, child) => {
        const box = child.getBoundingClientRect();
        const offset = y - box.top - box.height / 2;
        
        if (offset < 0 && offset > closest.offset) {
            return { offset: offset, element: child };
        } else {
            return closest;
        }
    }, { offset: Number.NEGATIVE_INFINITY }).element;
}

async function saveAnimalsOrder() {
    const container = document.getElementById('animalsContainer');
    if (!container) {
        return { message: 'Контейнер животных не найден', type: 'warning' };
    }

    const animalCards = container.querySelectorAll('.animal-card-wrapper');
    const order = Array.from(animalCards).map(card => parseInt(card.getAttribute('data-id'), 10));
    
    localStorage.setItem('animalsOrder', JSON.stringify(order));
    window.savedAnimalsOrder = order;

    animalCards.forEach((card, index) => {
        card.style.transition = 'all 0.3s ease';
        card.style.transform = `translateY(${index % 2 === 0 ? -5 : 5}px)`;
        
        setTimeout(() => {
            card.style.transform = '';
        }, 300);
    });

    if (window.isAnimalsOrderServerSave && typeof api !== 'undefined' && typeof api.saveAnimalsOrder === 'function') {
        const result = await api.saveAnimalsOrder(order);

        if (!result || result.error) {
            return {
                message: 'Порядок сохранён только в браузере. Сервер не подтвердил сохранение.',
                type: 'warning'
            };
        }
    }

    return {
        message: window.isAnimalsOrderServerSave ? 'Порядок сохранён в базе данных' : 'Порядок сохранён в браузере',
        type: 'success'
    };
}

async function resetAnimalsOrder() {
    const animalsData = Array.isArray(window.animalsData) ? [...window.animalsData] : [];
    const defaultOrder = animalsData.map(animal => Number(animal.id));

    localStorage.removeItem('animalsOrder');
    window.savedAnimalsOrder = defaultOrder;

    renderAnimals(animalsData);
    setupEventListeners();

    if (window.isAnimalsOrderServerSave && typeof api !== 'undefined' && typeof api.saveAnimalsOrder === 'function') {
        const result = await api.saveAnimalsOrder(defaultOrder);

        if (!result || result.error) {
            showNotification('Порядок сброшен только в браузере', 'warning');
            return;
        }
    }

    showNotification('Порядок сброшен', 'info');
}

let animalsHotkeysInitialized = false;

function setupEventListeners() {
    if (animalsHotkeysInitialized) {
        return;
    }

    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            const dragging = document.querySelector('.dragging');
            if (dragging) {
                dragging.classList.remove('dragging');
                showNotification('Перетаскивание отменено', 'warning');
            }
        }
    });

    animalsHotkeysInitialized = true;
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `alert alert-${type} alert-dismissible fade show`;
    notification.style.position = 'fixed';
    notification.style.top = '20px';
    notification.style.right = '20px';
    notification.style.zIndex = '9999';
    notification.style.minWidth = '300px';
    notification.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, 3000);
}

// ===== ЭКСКУРСИИ - СЛАЙДЕР =====

let currentSlide = 0;
let totalSlides = 0;
let excursionsDataGlobal = [];

function setupExcursionSlider() {
    const sliderTrack = document.getElementById('sliderTrack');
    if (!sliderTrack) return;
    
    excursionsDataGlobal = Array.isArray(window.excursionsData) ? window.excursionsData : [];
    
    totalSlides = excursionsDataGlobal.length;
    currentSlide = 0;
    
    createSliderCards();
    updateSlider();
    applyPreselectedExcursion();
}

function createSliderCards() {
    const sliderTrack = document.getElementById('sliderTrack');
    const sliderMode = window.excursionSliderMode === 'home' ? 'home' : 'full';
    
    if (!sliderTrack) {
        console.error('Элемент sliderTrack не найден!');
        return;
    }
    
    sliderTrack.innerHTML = '';

    excursionsDataGlobal.forEach((excursion, index) => {
        const card = document.createElement('div');
        const imageSrc = excursion.image || 'img/logo.png';
        card.className = 'slider-card';
        card.setAttribute('data-index', index);
        card.setAttribute('data-id', excursion.id);

        const actionButtons = sliderMode === 'home'
            ? `
                <div class="d-grid gap-2">
                    <a class="btn btn-outline-success" href="index.php?page=excursion&id=${excursion.id}">
                        Подробнее
                    </a>
                </div>
            `
            : `
                <div class="d-grid gap-2">
                    <a class="btn btn-outline-success" href="index.php?page=excursion&id=${excursion.id}">
                        Подробнее
                    </a>
                    <button class="btn btn-success slider-btn-select" onclick="selectExcursionFromSlider('${excursion.id}')">
                        Выбрать
                    </button>
                </div>
            `;
        
        card.innerHTML = `
            <img src="${imageSrc}" alt="${excursion.name}" class="slider-card-image" onerror="this.src='img/logo.png'">
            <div class="slider-card-body">
                <h5 class="slider-card-title">${excursion.name}</h5>
                <p class="slider-card-text">${excursion.description}</p>
                <div class="slider-card-features" style="list-style: none; padding-left: 0; margin: 10px 0;">
                    <div style="list-style: none; margin: 5px 0;"><strong>Длительность:</strong> ${excursion.duration}</div>
                    <div style="list-style: none; margin: 5px 0;"><strong>Группа:</strong> до ${excursion.maxPeople} чел.</div>
                </div>
                <div class="slider-card-price">${excursion.price} руб./группа</div>
                ${actionButtons}
            </div>
        `;
        sliderTrack.appendChild(card);
    });
}

function updateSlider() {
    const cards = document.querySelectorAll('.slider-card');

    if (cards.length === 0) {
        console.error('Карточки слайдера не найдены!');
        return;
    }

    cards.forEach((card, index) => {
        const cardIndex = parseInt(card.getAttribute('data-index'));
        
        card.classList.remove('prev', 'center', 'next', 'hidden');
        
        if (cardIndex === currentSlide) {
            card.classList.add('center');
        } else if (cardIndex === (currentSlide - 1 + excursionsDataGlobal.length) % excursionsDataGlobal.length) {
            card.classList.add('prev');
        } else if (cardIndex === (currentSlide + 1) % excursionsDataGlobal.length) {
            card.classList.add('next');
        } else {
            card.classList.add('hidden');
        }
    });
    
    selectCurrentExcursion();
}

function applyPreselectedExcursion() {
    const params = new URLSearchParams(window.location.search);
    const preselectedId = params.get('selected');

    if (!preselectedId || !excursionsDataGlobal.length) {
        return;
    }

    const excursionIndex = excursionsDataGlobal.findIndex(e => String(e.id) === String(preselectedId));
    if (excursionIndex === -1) {
        return;
    }

    currentSlide = excursionIndex;
    updateSlider();

    const formElement = document.getElementById('excursion-form');
    if (formElement) {
        setTimeout(() => {
            formElement.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }, 300);
    }
}

function selectCurrentExcursion() {
    if (window.excursionSliderMode === 'home') {
        return;
    }

    const currentExcursion = excursionsDataGlobal[currentSlide];
    if (currentExcursion) {
        selectExcursion(currentExcursion.id);
    }
}

function selectExcursionFromSlider(excursionId) {
    const excursionIndex = excursionsDataGlobal.findIndex(e => String(e.id) === String(excursionId));
    if (excursionIndex !== -1) {
        currentSlide = excursionIndex;
        updateSlider();
    }
    
    selectExcursion(excursionId);
    
    const formElement = document.getElementById('excursion-form');
    if (formElement) {
        setTimeout(() => {
            formElement.scrollIntoView({ 
                behavior: 'smooth',
                block: 'start'
            });
        }, 300);
    }
}

function prevSlide() {
    if (!excursionsDataGlobal.length) return;
    currentSlide = (currentSlide - 1 + excursionsDataGlobal.length) % excursionsDataGlobal.length;
    updateSlider();
}

function nextSlide() {
    if (!excursionsDataGlobal.length) return;
    currentSlide = (currentSlide + 1) % excursionsDataGlobal.length;
    updateSlider();
}

// ===== ОТЗЫВЫ (ЗАГРУЗКА) =====

function setupReviews() {
    // Загружаем отзывы на главной странице
    if (document.getElementById('reviews-container')) {
        loadReviewsForHomePage();
    }
}

async function loadReviewsForHomePage() {
    const container = document.getElementById('reviews-container');
    if (!container) return;
    
    try {
        const result = await api.getReviews();
        
        if (!result || result.error || !result.length) {
            container.innerHTML = '<div class="col-12 text-center"><p>Пока нет отзывов. Будьте первым!</p></div>';
            return;
        }
        
        const recentReviews = result.slice(0, 6);
        
        container.innerHTML = recentReviews.map(review => `
            <div class="col-md-6 col-lg-4">
                <div class="card h-100">
                    <div class="card-body">
                        <div class="d-flex justify-content-between align-items-start mb-2">
                            <h6 class="card-title mb-0">${review.userName || 'Аноним'}</h6>
                            <small class="text-muted">${new Date(review.created_at).toLocaleDateString('ru-RU')}</small>
                        </div>
                        <div class="mb-2">
                            <div class="rating-small">
                                ${'★'.repeat(review.rating)}${'☆'.repeat(5 - review.rating)}
                            </div>
                        </div>
                        <p class="card-text">${review.message}</p>
                    </div>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Ошибка загрузки отзывов:', error);
        container.innerHTML = '<div class="col-12 text-center"><p>Ошибка загрузки отзывов</p></div>';
    }
}
// Initialize Telegram WebApp
const tg = window.Telegram.WebApp;

// Initialize app
tg.ready();
tg.expand();

// Apply Telegram theme
if (tg.themeParams) {
    document.documentElement.style.setProperty('--tg-theme-bg-color', tg.themeParams.bg_color || '#1c1c1e');
    document.documentElement.style.setProperty('--tg-theme-text-color', tg.themeParams.text_color || '#ffffff');
    document.documentElement.style.setProperty('--tg-theme-hint-color', tg.themeParams.hint_color || '#8e8e93');
    document.documentElement.style.setProperty('--tg-theme-link-color', tg.themeParams.link_color || '#007aff');
    document.documentElement.style.setProperty('--tg-theme-button-color', tg.themeParams.button_color || '#007aff');
    document.documentElement.style.setProperty('--tg-theme-button-text-color', tg.themeParams.button_text_color || '#ffffff');
    document.documentElement.style.setProperty('--tg-theme-secondary-bg-color', tg.themeParams.secondary_bg_color || '#2c2c2e');
}

// Products data
const products = [
    {
        id: 1,
        brand: 'OstroVit',
        name: 'Creatine Monohydrate',
        weight: '300г',
        flavor: 'Green Apple',
        price: 35,
        emoji: '🍏',
        images: ['images/ostrovit-green-apple-front.jpg'],
        description: 'OstroVit Creatine Monohydrate - это высококачественный моногидрат креатина для увеличения силы и выносливости. Идеально подходит для интенсивных тренировок.',
        features: [
            '2600 мг креатина в сутки',
            'Креатин микронизированный 200 mesh',
            'Без добавок и наполнителей',
            'Без сахара',
            '30 порций в упаковке'
        ]
    },
    {
        id: 2,
        brand: 'OstroVit',
        name: 'Creatine Monohydrate',
        weight: '300г',
        flavor: 'Cherry',
        price: 35,
        emoji: '🍒',
        images: ['images/ostrovit-cherry-front.jpg'],
        description: 'OstroVit Creatine Monohydrate с вкусом вишни - это высококачественный моногидрат креатина для увеличения силы и выносливости. Идеально подходит для интенсивных тренировок.',
        features: [
            '2600 мг креатина в сутки',
            'Креатин микронизированный 200 mesh',
            'Без добавок и наполнителей',
            'Без сахара',
            '30 порций в упаковке'
        ]
    },
    {
        id: 3,
        brand: 'OstroVit',
        name: '100% Creatine Monohydrate',
        weight: '300г',
        flavor: 'Natural',
        price: 38,
        emoji: '💪',
        images: ['images/ostrovit-natural-front.jpg'],
        description: 'OstroVit 100% Creatine Monohydrate - это чистый моногидрат креатина без вкусовых добавок. Максимальная концентрация для лучшего результата.',
        features: [
            '2600 мг креатина в сутки',
            'Креатин микронизированный 200 mesh',
            'Без добавок и наполнителей',
            'Без сахара',
            'Натуральный состав',
            '30 порций в упаковке'
        ]
    },
    {
        id: 4,
        brand: 'ALLMAX',
        name: 'AMINOCORE BCAA',
        weight: '345г',
        flavor: 'Fruit Punch',
        price: 65,
        emoji: '🥤',
        images: ['images/allmax-bcaa-front.jpg', 'images/allmax-bcaa-back.jpg'],
        description: 'ALLMAX AMINOCORE BCAA - это мощная формула аминокислот с разветвлённой цепью (BCAA) в соотношении 9:6:5. Ускоряет восстановление и защищает мышцы.',
        features: [
            '8 г BCAA на порцию',
            'Соотношение 9:6:5 (L-Leucine, L-Valine, L-Isoleucine)',
            '0 г сахара',
            '0 г углеводов',
            '30 порций в упаковке',
            'С витаминами группы B'
        ]
    }
];

// Cart state
let cart = [];
let currentView = 'catalog';
let viewHistory = ['catalog'];

// Initialize app
function init() {
    renderProducts();
    updateCartBar();
    setupEventListeners();
}

// Render products
function renderProducts() {
    const grid = document.getElementById('products-grid');
    grid.innerHTML = products.map(product => `
        <div class="product-card" onclick="showProduct(${product.id})">
            <div class="product-image">
                ${product.images && product.images.length > 0
                    ? `<img src="${product.images[0]}" alt="${product.name}" onerror="this.style.display='none'; this.parentElement.innerHTML='${product.emoji}'">`
                    : product.emoji
                }
            </div>
            <div class="product-brand">${product.brand}</div>
            <div class="product-name">${product.name}</div>
            <div class="product-info">${product.weight} • ${product.flavor}</div>
            <div class="product-price">${product.price} ₾</div>
            <button class="btn-add" onclick="event.stopPropagation(); addToCart(${product.id})">+ В корзину</button>
        </div>
    `).join('');
}

// Add to cart
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    updateCartBar();
    tg.HapticFeedback.impactOccurred('light');
}

// Remove from cart
function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    renderCart();
    updateCartBar();
}

// Update quantity
function updateQuantity(productId, delta) {
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity += delta;
        if (item.quantity <= 0) {
            removeFromCart(productId);
        } else {
            renderCart();
            updateCartBar();
        }
    }
}

// Update cart bar
function updateCartBar() {
    const cartBar = document.getElementById('cart-bar');
    const countEl = document.getElementById('cart-bar-count');
    const totalEl = document.getElementById('cart-bar-total');

    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    if (totalItems > 0) {
        cartBar.style.display = 'block';
        countEl.textContent = `${totalItems} ${getItemsWord(totalItems)}`;
        totalEl.textContent = `${totalPrice} ₾`;
    } else {
        cartBar.style.display = 'none';
    }
}

// Get correct word form for items
function getItemsWord(count) {
    const lastTwo = count % 100;
    const lastOne = count % 10;

    if (lastTwo >= 11 && lastTwo <= 19) {
        return 'товаров';
    }

    if (lastOne === 1) {
        return 'товар';
    }

    if (lastOne >= 2 && lastOne <= 4) {
        return 'товара';
    }

    return 'товаров';
}

// Render cart
function renderCart() {
    const cartItems = document.getElementById('cart-items');
    const cartEmpty = document.getElementById('cart-empty');
    const cartCheckoutBtn = document.getElementById('cart-checkout-btn');

    if (cart.length === 0) {
        cartItems.style.display = 'none';
        cartEmpty.style.display = 'block';
        cartCheckoutBtn.style.display = 'none';
        return;
    }

    cartItems.style.display = 'flex';
    cartEmpty.style.display = 'none';
    cartCheckoutBtn.style.display = 'block';

    cartItems.innerHTML = cart.map(item => `
        <div class="cart-item">
            <div class="cart-item-image">${item.emoji}</div>
            <div class="cart-item-info">
                <div class="cart-item-name">${item.brand} ${item.name}</div>
                <div class="cart-item-details">${item.weight} • ${item.flavor}</div>
                <div class="cart-item-price">${item.price * item.quantity} ₾</div>
            </div>
            <div class="cart-item-controls">
                <button class="btn-quantity" onclick="updateQuantity(${item.id}, -1)">−</button>
                <span class="cart-item-quantity">${item.quantity}</span>
                <button class="btn-quantity" onclick="updateQuantity(${item.id}, 1)">+</button>
            </div>
        </div>
    `).join('');
}

// Navigation
function showView(viewId) {
    document.querySelectorAll('.view').forEach(view => {
        view.classList.remove('active');
    });
    document.getElementById(viewId).classList.add('active');
    currentView = viewId;

    const backBtn = document.getElementById('back-btn');
    backBtn.style.display = viewHistory.length > 1 ? 'flex' : 'none';

    if (viewId === 'cart') {
        renderCart();
    }

    if (viewId === 'checkout') {
        // Reset form
        document.getElementById('checkout-form').reset();
        document.getElementById('address-group').style.display = 'none';
        document.getElementById('address').required = false;
        updateOrderSummary();
    }
}

// Show product detail
function showProduct(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    viewHistory.push('product');
    showView('product-view');
    renderProductDetail(product);
}

// Render product detail
function renderProductDetail(product) {
    const detail = document.getElementById('product-detail');

    const hasImages = product.images && product.images.length > 0;
    const imagesHtml = hasImages ? `
        <div class="product-gallery">
            <div class="product-gallery-main">
                <img id="gallery-image" src="${product.images[0]}" alt="${product.name}">
                ${product.images.length > 1 ? `
                    <button class="gallery-arrow prev" onclick="changeImage(-1)">‹</button>
                    <button class="gallery-arrow next" onclick="changeImage(1)">›</button>
                ` : ''}
            </div>
            ${product.images.length > 1 ? `
                <div class="gallery-nav">
                    ${product.images.map((_, index) => `
                        <div class="gallery-dot ${index === 0 ? 'active' : ''}" onclick="goToImage(${index})"></div>
                    `).join('')}
                </div>
            ` : ''}
        </div>
    ` : `
        <div class="product-gallery">
            <div class="product-gallery-main">
                <span style="font-size: 80px;">${product.emoji}</span>
            </div>
        </div>
    `;

    const featuresHtml = product.features && product.features.length > 0 ? `
        <div class="product-detail-features">
            <h4>Особенности:</h4>
            <ul>
                ${product.features.map(feature => `<li>${feature}</li>`).join('')}
            </ul>
        </div>
    ` : '';

    detail.innerHTML = `
        ${imagesHtml}
        <div class="product-detail-info">
            <div class="product-detail-brand">${product.brand}</div>
            <div class="product-detail-name">${product.name}</div>
            <div class="product-detail-meta">${product.weight} • ${product.flavor}</div>
            <div class="product-detail-price">${product.price} ₾</div>
            <div class="product-detail-description">${product.description}</div>
            ${featuresHtml}
            <div class="product-detail-actions">
                <button class="btn btn-secondary" onclick="goBack()">Назад</button>
                <button class="btn btn-primary" onclick="addToCart(${product.id}); goBack();">+ В корзину</button>
            </div>
        </div>
    `;

    // Store current product images for gallery navigation
    window.currentProductImages = product.images || [];
    window.currentImageIndex = 0;
}

// Gallery navigation
function changeImage(delta) {
    if (!window.currentProductImages || window.currentProductImages.length <= 1) return;

    window.currentImageIndex += delta;
    if (window.currentImageIndex < 0) {
        window.currentImageIndex = window.currentProductImages.length - 1;
    } else if (window.currentImageIndex >= window.currentProductImages.length) {
        window.currentImageIndex = 0;
    }

    const img = document.getElementById('gallery-image');
    if (img) {
        img.src = window.currentProductImages[window.currentImageIndex];
    }

    // Update dots
    const dots = document.querySelectorAll('.gallery-dot');
    dots.forEach((dot, index) => {
        dot.classList.toggle('active', index === window.currentImageIndex);
    });
}

function goToImage(index) {
    if (!window.currentProductImages || window.currentProductImages.length <= 1) return;

    window.currentImageIndex = index;
    const img = document.getElementById('gallery-image');
    if (img) {
        img.src = window.currentProductImages[window.currentImageIndex];
    }

    // Update dots
    const dots = document.querySelectorAll('.gallery-dot');
    dots.forEach((dot, i) => {
        dot.classList.toggle('active', i === window.currentImageIndex);
    });
}

function showCatalog() {
    viewHistory = ['catalog'];
    showView('catalog-view');
}

function showCart() {
    if (cart.length === 0) {
        showCatalog();
        return;
    }
    viewHistory.push('cart');
    showView('cart-view');
}

function showCheckout() {
    if (cart.length === 0) {
        showCatalog();
        return;
    }
    viewHistory.push('checkout');
    showView('checkout-view');
}

function goBack() {
    if (viewHistory.length > 1) {
        viewHistory.pop();
        const previousView = viewHistory[viewHistory.length - 1];
        showView(previousView + '-view');
    }
}

// Update order summary
function updateOrderSummary() {
    const countEl = document.getElementById('summary-count');
    const totalEl = document.getElementById('summary-total');
    const paymentOptions = document.getElementById('payment-options');

    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    countEl.textContent = totalItems;
    totalEl.textContent = `${totalPrice} ₾`;

    // Initialize default payment options
    paymentOptions.innerHTML = `
        <label class="radio-label">
            <input type="radio" name="payment" value="yandex" required>
            <span>Yandex Pay (на карту)</span>
        </label>
        <label class="radio-label">
            <input type="radio" name="payment" value="bank_of_georgia" required>
            <span>Bank of Georgia (перевод)</span>
        </label>
        <label class="radio-label">
            <input type="radio" name="payment" value="cash" required>
            <span>Наличными</span>
        </label>
    `;
}

// Setup event listeners
function setupEventListeners() {
    // Delivery type change
    document.querySelectorAll('input[name="delivery"]').forEach(radio => {
        radio.addEventListener('change', (e) => {
            const addressGroup = document.getElementById('address-group');
            const paymentOptions = document.getElementById('payment-options');

            if (e.target.value === 'courier') {
                addressGroup.style.display = 'flex';
                document.getElementById('address').required = true;
                paymentOptions.innerHTML = `
                    <label class="radio-label">
                        <input type="radio" name="payment" value="yandex" required>
                        <span>Yandex Pay (на карту)</span>
                    </label>
                `;
            } else {
                addressGroup.style.display = 'none';
                document.getElementById('address').required = false;
                document.getElementById('address').value = '';
                paymentOptions.innerHTML = `
                    <label class="radio-label">
                        <input type="radio" name="payment" value="bank_of_georgia" required>
                        <span>Bank of Georgia (перевод)</span>
                    </label>
                    <label class="radio-label">
                        <input type="radio" name="payment" value="cash" required>
                        <span>Наличными</span>
                    </label>
                `;
            }
        });
    });

    // Checkout form submit
    document.getElementById('checkout-form').addEventListener('submit', handleCheckout);
}

// Handle checkout
async function handleCheckout(e) {
    e.preventDefault();

    // Check if config is set
    if (!BOT_TOKEN || BOT_TOKEN === 'YOUR_BOT_TOKEN_HERE' || BOT_TOKEN.length < 10) {
        alert('Ошибка: Некорректный BOT_TOKEN в config.js. Проверьте настройки.');
        return;
    }

    if (!CHAT_ID || CHAT_ID === 'YOUR_CHAT_ID_HERE') {
        alert('Ошибка: Некорректный CHAT_ID в config.js. Проверьте настройки.');
        return;
    }

    const city = document.getElementById('city').value;
    const deliveryEl = document.querySelector('input[name="delivery"]:checked');
    const paymentEl = document.querySelector('input[name="payment"]:checked');

    if (!city) {
        alert('Пожалуйста, выберите город');
        return;
    }

    if (!deliveryEl) {
        alert('Пожалуйста, выберите способ получения');
        return;
    }

    const delivery = deliveryEl.value;
    const address = document.getElementById('address').value;

    if (delivery === 'courier' && !address) {
        alert('Пожалуйста, укажите адрес доставки');
        return;
    }

    const phone = document.getElementById('phone').value;
    if (!phone) {
        alert('Пожалуйста, укажите телефон');
        return;
    }

    if (!paymentEl) {
        alert('Пожалуйста, выберите способ оплаты');
        return;
    }

    const payment = paymentEl.value;

    const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    // Get Telegram user info
    const user = tg.initDataUnsafe?.user;
    const username = user?.username ? '@' + user.username : 'Не указан';
    const userId = user?.id || 'Не указан';

    // Format order message
    const message = formatOrderMessage({
        username,
        userId,
        city,
        delivery,
        address,
        phone,
        payment,
        cart,
        totalPrice
    });

    // Send order to Telegram
    try {
        await sendOrderToTelegram(message);
        showSuccess();
    } catch (error) {
        console.error('Error sending order:', error);
        alert('Ошибка при отправке заказа: ' + error.message + '\n\nПроверьте консоль (F12) для деталей.');
    }
}

// Format order message
function formatOrderMessage(data) {
    const cityNames = {
        'tbilisi': 'Тбилиси',
        'rustavi': 'Рустави'
    };

    const deliveryNames = {
        'courier': 'Доставка курьером',
        'pickup': 'Самовывоз'
    };

    const paymentNames = {
        'yandex': 'Yandex Pay (на карту)',
        'bank_of_georgia': 'Bank of Georgia (перевод)',
        'cash': 'Наличными'
    };

    let itemsText = data.cart.map(item =>
        `• ${item.brand} ${item.name} (${item.weight}, ${item.flavor}) x${item.quantity} = ${item.price * item.quantity} ₾`
    ).join('\n');

    let message = `🛒 <b>НОВЫЙ ЗАКАЗ</b>\n\n`;
    message += `👤 Клиент: ${data.username} (ID: ${data.userId})\n`;
    message += `📍 Город: ${cityNames[data.city]}\n`;
    message += `🚚 Способ получения: ${deliveryNames[data.delivery]}\n`;

    if (data.delivery === 'courier') {
        message += `🏠 Адрес: ${data.address}\n`;
    }

    message += `📱 Телефон: ${data.phone}\n`;
    message += `💳 Оплата: ${paymentNames[data.payment]}\n\n`;
    message += `📦 Товары:\n${itemsText}\n\n`;
    message += `💰 <b>Итого: ${data.totalPrice} ₾</b>`;

    return message;
}

// Send order to Telegram
async function sendOrderToTelegram(message) {
    const url = `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`;

    console.log('Sending to:', url);
    console.log('Chat ID:', CHAT_ID);
    console.log('Message:', message);

    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            chat_id: CHAT_ID,
            text: message,
            parse_mode: 'HTML'
        })
    });

    const data = await response.json();
    console.log('Response:', data);

    if (!response.ok) {
        throw new Error(`Telegram API Error: ${data.description || 'Unknown error'} (code: ${data.error_code})`);
    }

    if (!data.ok) {
        throw new Error(`Telegram API Error: ${data.description || 'Unknown error'} (code: ${data.error_code})`);
    }

    return data;
}

// Show success view
function showSuccess() {
    viewHistory = ['catalog'];
    showView('success-view');

    // Set manager link
    const managerLink = document.getElementById('manager-link');
    managerLink.href = `https://t.me/${MANAGER_USERNAME.replace('@', '')}`;

    // Clear cart
    cart = [];
    updateCartBar();

    // Haptic feedback
    tg.HapticFeedback.notificationOccurred('success');
}

// Initialize on load
document.addEventListener('DOMContentLoaded', init);

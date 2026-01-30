// ==================== DATABASE ====================
class Database {
    constructor() {
        this.users = this.getFromStorage('users') || [];
        this.menu = this.getFromStorage('menu') || this.getDefaultMenu();
        this.orders = this.getFromStorage('orders') || [];
        this.currentUser = this.getFromStorage('currentUser') || null;
        this.adminPassword = 'admin123'; // Simple password - use bcrypt in production
    }

    getDefaultMenu() {
        return [
            {
                id: 1,
                name: 'Dosa',
                category: 'appetizer',
                price: 50,
                image: 'C:\\Users\\prabh\\OneDrive\\Desktop\\web\\new web\\image\\dosa.jpg',
                description: 'Crispy South Indian rice and lentil crepe',
                popular: true,
                new: false,
                rating: 4.5
            },
            {
                id: 2,
                name: 'Idli',
                category: 'appetizer',
                price: 40,
                image: 'C:\\Users\\prabh\\OneDrive\\Desktop\\web\\new web\\image\\idli.jpg',
                description: 'Soft steamed rice cakes with sambar',
                popular: true,
                new: false,
                rating: 4.3
            },
            {
                id: 3,
                name: 'Biryani',
                category: 'main',
                price: 190,
                image: 'C:\\Users\\prabh\\OneDrive\\Desktop\\web\\new web\\image\\biryanai (1).jpg',
                description: 'Fragrant rice with aromatic spices and fresh vegetables',
                popular: true,
                new: false,
                rating: 4.7
            },
            {
                id: 4,
                name: 'Gulab Jamun',
                category: 'dessert',
                price: 70,
                image: 'C:\\Users\\prabh\\OneDrive\\Desktop\\web\\new web\\image\\gulab.jpg',
                description: 'Sweet fried milk solids in sugar syrup',
                popular: false,
                new: true,
                rating: 4.4
            },
            {
                id: 5,
                name: 'Mango Lassi',
                category: 'beverage',
                price: 50,
                image: 'C:\\Users\\prabh\\OneDrive\\Desktop\\web\\new web\\image\\lasi (1).jpg',
                description: 'Refreshing yogurt-based mango drink',
                popular: false,
                new: false,
                rating: 4.6
            }
        ];
    }

    getFromStorage(key) {
        try {
            return JSON.parse(localStorage.getItem(key));
        } catch (e) {
            return null;
        }
    }

    saveToStorage(key, data) {
        localStorage.setItem(key, JSON.stringify(data));
    }

    registerUser(name, email, phone, password) {
        if (this.users.find(u => u.email === email)) {
            return { success: false, message: 'Email already registered' };
        }

        if (this.users.find(u => u.phone === phone)) {
            return { success: false, message: 'Phone number already registered' };
        }

        const user = {
            id: Date.now(),
            name,
            email,
            phone,
            password: this.hashPassword(password),
            address: '',
            createdAt: new Date()
        };

        this.users.push(user);
        this.saveToStorage('users', this.users);
        return { success: true, user };
    }

    loginUser(identifier, password) {
        // Allow login by email or phone number
        const user = this.users.find(u => {
            const hashedPassword = this.hashPassword(password);
            return (u.email === identifier || u.phone === identifier) && u.password === hashedPassword;
        });

        if (!user) {
            return { success: false, message: 'Invalid email/phone or password' };
        }

        this.currentUser = { ...user };
        delete this.currentUser.password;
        this.saveToStorage('currentUser', this.currentUser);
        return { success: true, user: this.currentUser };
    }

    logoutUser() {
        this.currentUser = null;
        localStorage.removeItem('currentUser');
    }

    hashPassword(password) {
        // Simple hash for demo (use bcrypt in production)
        return btoa(password);
    }

    addMenuItem(name, category, price, image, description, popular, newItem) {
        const item = {
            id: Date.now(),
            name,
            category,
            price: parseFloat(price),
            image,
            description,
            popular,
            new: newItem,
            rating: 4.5
        };

        this.menu.push(item);
        this.saveToStorage('menu', this.menu);
        return item;
    }

    deleteMenuItem(id) {
        this.menu = this.menu.filter(item => item.id !== id);
        this.saveToStorage('menu', this.menu);
    }

    createOrder(items, total, deliveryAddress) {
        const order = {
            id: 'ORD' + Date.now(),
            userId: this.currentUser.id,
            items: items.map(item => ({
                id: item.id,
                name: item.name,
                price: item.price,
                quantity: item.quantity
            })),
            total: parseFloat(total),
            deliveryAddress,
            status: 'confirmed',
            createdAt: new Date().toISOString(),
            estimatedDelivery: new Date(Date.now() + 45 * 60000).toISOString()
        };

        this.orders.push(order);
        this.saveToStorage('orders', this.orders);
        return order;
    }

    getUserOrders(userId) {
        return this.orders.filter(order => order.userId === userId);
    }

    getAllOrders() {
        return this.orders;
    }

    updateUserProfile(name, phone, address) {
        if (this.currentUser) {
            this.currentUser.name = name;
            this.currentUser.phone = phone;
            this.currentUser.address = address;

            const userIndex = this.users.findIndex(u => u.id === this.currentUser.id);
            if (userIndex !== -1) {
                this.users[userIndex] = { ...this.users[userIndex], ...this.currentUser };
                this.saveToStorage('users', this.users);
            }

            this.saveToStorage('currentUser', this.currentUser);
        }
    }

    getAnalytics() {
        return {
            totalOrders: this.orders.length,
            totalRevenue: this.orders.reduce((sum, order) => sum + order.total, 0),
            totalUsers: this.users.length,
            avgOrderValue: this.orders.length > 0 ? 
                this.orders.reduce((sum, order) => sum + order.total, 0) / this.orders.length : 0,
            monthlyRevenue: this.getMonthlyRevenue()
        };
    }

    getMonthlyRevenue() {
        const months = {};
        this.orders.forEach(order => {
            const date = new Date(order.createdAt);
            const month = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
            months[month] = (months[month] || 0) + order.total;
        });
        return months;
    }

    isAdmin(email) {
        return email === 'prabhakaran4558@gmail.com' || email === 'admin@restaurant.com';
    }
}

// ==================== CART ====================
class Cart {
    constructor() {
        this.items = this.getFromStorage('cart') || [];
    }

    getFromStorage(key) {
        try {
            return JSON.parse(localStorage.getItem(key));
        } catch (e) {
            return [];
        }
    }

    saveToStorage() {
        localStorage.setItem('cart', JSON.stringify(this.items));
    }

    addItem(item, quantity = 1) {
        const existingItem = this.items.find(i => i.id === item.id);

        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            this.items.push({ ...item, quantity });
        }

        this.saveToStorage();
        return this.items;
    }

    removeItem(id) {
        this.items = this.items.filter(item => item.id !== id);
        this.saveToStorage();
    }

    updateQuantity(id, quantity) {
        const item = this.items.find(i => i.id === id);
        if (item) {
            item.quantity = Math.max(1, quantity);
            this.saveToStorage();
        }
    }

    getTotal() {
        return this.items.reduce((total, item) => total + (item.price * item.quantity), 0);
    }

    getCount() {
        return this.items.reduce((count, item) => count + item.quantity, 0);
    }

    clear() {
        this.items = [];
        this.saveToStorage();
    }
}

// ==================== UI MANAGER ====================
class UIManager {
    constructor(db, cart) {
        this.db = db;
        this.cart = cart;
        this.adminAuthenticated = false;
        this.selectedPaymentMethod = null;
        this.currentStep = 1;
        this.initEventListeners();
    }

    initEventListeners() {
        // Auth
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.switchTab(e.target.dataset.tab));
        });

        document.getElementById('login-form').addEventListener('submit', (e) => this.handleLogin(e));
        document.getElementById('signup-form').addEventListener('submit', (e) => this.handleSignup(e));

        // Navigation with proper redirects
        document.getElementById('cart-btn').addEventListener('click', () => {
            if (!this.db.currentUser) {
                this.showToast('Please login first', 'warning');
                return;
            }
            this.showSection('cart');
        });

        document.getElementById('orders-btn').addEventListener('click', () => {
            if (!this.db.currentUser) {
                this.showToast('Please login first', 'warning');
                return;
            }
            this.showSection('orders');
        });

        document.getElementById('user-btn').addEventListener('click', () => {
            this.toggleUserDropdown();
        });

        document.getElementById('profile-btn').addEventListener('click', () => {
            if (!this.db.currentUser) {
                this.showToast('Please login first', 'warning');
                return;
            }
            this.showSection('profile');
            document.getElementById('user-dropdown').classList.add('hidden');
        });

        document.getElementById('logout-btn').addEventListener('click', () => {
            this.handleLogout();
        });

        document.getElementById('admin-btn').addEventListener('click', () => {
            this.handleAdminAccess();
        });

        // Admin Lock
        document.getElementById('admin-lock-form').addEventListener('submit', (e) => this.handleAdminAuth(e));
        document.getElementById('cancel-admin').addEventListener('click', () => this.closeAdminLock());

        // Search & Filter
        document.getElementById('search-input').addEventListener('input', (e) => this.filterMenu(e.target.value, null, null));
        document.getElementById('category-filter').addEventListener('change', (e) => {
            const search = document.getElementById('search-input').value;
            this.filterMenu(search, e.target.value, null);
        });

        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.handleFilterClick(e));
        });

        // Cart
        document.getElementById('clear-cart').addEventListener('click', () => this.handleClearCart());
        document.getElementById('pay-now').addEventListener('click', () => this.showPaymentModal());
        document.getElementById('continue-shopping').addEventListener('click', () => this.showSection('menu'));

        // Payment
        document.getElementById('payment-form').addEventListener('submit', (e) => this.handlePayment(e));
        document.getElementById('payment-method').addEventListener('change', (e) => this.handlePaymentMethodChange(e));

        // Close modal
        document.querySelector('.close')?.addEventListener('click', () => {
            this.closePaymentModal();
        });

        // Mobile menu icon
        const menuIcon = document.getElementById('menu-icon');
        const headerRight = document.getElementById('header-right');
        
        if (menuIcon) {
            menuIcon.addEventListener('click', () => {
                menuIcon.classList.toggle('active');
                headerRight.classList.toggle('active');
            });
        }

        // Close menu when clicking on navigation items
        document.querySelectorAll('#header-right button, #header-right input, #header-right select').forEach(item => {
            item.addEventListener('click', () => {
                if (window.innerWidth <= 768) {
                    menuIcon.classList.remove('active');
                    headerRight.classList.remove('active');
                }
            });
        });

        // Admin menu tabs
        document.querySelectorAll('.admin-tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.switchAdminTab(e.target.dataset.tab));
        });

        // Menu form
        document.getElementById('menu-form').addEventListener('submit', (e) => this.handleAddMenuItem(e));

        // Profile form
        document.getElementById('profile-form').addEventListener('submit', (e) => this.handleProfileUpdate(e));
    }

    handleAdminAccess() {
        if (!this.db.currentUser) {
            this.showToast('Please login first', 'warning');
            return;
        }

        if (!this.db.isAdmin(this.db.currentUser.email)) {
            this.showToast('Unauthorized access', 'error');
            return;
        }

        if (!this.adminAuthenticated) {
            document.getElementById('admin-lock-modal').classList.remove('hidden');
        } else {
            this.showSection('admin');
        }
    }

    handleAdminAuth(e) {
        e.preventDefault();
        const password = document.getElementById('admin-password').value;

        if (password === this.db.adminPassword) {
            this.adminAuthenticated = true;
            document.getElementById('admin-lock-modal').classList.add('hidden');
            document.getElementById('admin-password').value = '';
            this.showToast('Admin access granted', 'success');
            this.showSection('admin');
        } else {
            document.getElementById('admin-lock-error').textContent = 'Invalid password';
            document.getElementById('admin-password').value = '';
        }
    }

    closeAdminLock() {
        document.getElementById('admin-lock-modal').classList.add('hidden');
        document.getElementById('admin-password').value = '';
        document.getElementById('admin-lock-error').textContent = '';
    }

    switchTab(tab) {
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));

        document.querySelector(`.tab-btn[data-tab="${tab}"]`)?.classList.add('active');
        document.getElementById(`${tab}-form`)?.classList.add('active');
    }

    async handleLogin(e) {
        e.preventDefault();
        const identifier = document.getElementById('login-identifier').value;
        const password = document.getElementById('login-password').value;

        const result = this.db.loginUser(identifier, password);

        if (result.success) {
            this.showToast('Login successful!', 'success');
            this.hideAuthModal();
            this.updateUI();
            document.getElementById('login-identifier').value = '';
            document.getElementById('login-password').value = '';
            setTimeout(() => this.showSection('menu'), 500);
        } else {
            document.getElementById('login-error').textContent = result.message;
        }
    }

    async handleSignup(e) {
        e.preventDefault();
        const name = document.getElementById('signup-name').value;
        const email = document.getElementById('signup-email').value;
        const phone = document.getElementById('signup-phone').value;
        const password = document.getElementById('signup-password').value;

        if (password.length < 6) {
            document.getElementById('signup-error').textContent = 'Password must be at least 6 characters';
            return;
        }

        // Validate phone number format
        const phoneRegex = /^[0-9]{10}$/;
        if (!phoneRegex.test(phone.replace(/\D/g, ''))) {
            document.getElementById('signup-error').textContent = 'Phone number must be at least 10 digits';
            return;
        }

        const result = this.db.registerUser(name, email, phone, password);

        if (result.success) {
            this.showToast('Account created! Please login', 'success');
            document.getElementById('signup-name').value = '';
            document.getElementById('signup-email').value = '';
            document.getElementById('signup-phone').value = '';
            document.getElementById('signup-password').value = '';
            this.switchTab('login');
        } else {
            document.getElementById('signup-error').textContent = result.message;
        }
    }

    hideAuthModal() {
        document.getElementById('auth-modal').classList.add('hidden');
    }

    handleLogout() {
        this.db.logoutUser();
        this.cart.clear();
        this.adminAuthenticated = false;
        this.showToast('Logged out successfully', 'success');
        document.getElementById('auth-modal').classList.remove('hidden');
        this.showSection('menu');
        this.updateUI();
    }

    toggleUserDropdown() {
        document.getElementById('user-dropdown').classList.toggle('hidden');
    }

    updateUI() {
        if (this.db.currentUser) {
            document.getElementById('username').textContent = this.db.currentUser.name.split(' ')[0];
            document.getElementById('admin-btn').classList.toggle('hidden', 
                !this.db.isAdmin(this.db.currentUser.email));
        } else {
            document.getElementById('username').textContent = '';
            document.getElementById('admin-btn').classList.add('hidden');
        }

        this.updateCartCount();
    }

    updateCartCount() {
        document.getElementById('cart-count').textContent = this.cart.getCount();
    }

    renderMenu() {
        const menu = document.getElementById('menu');
        menu.innerHTML = '';

        this.db.menu.forEach(item => {
            const itemEl = document.createElement('div');
            itemEl.className = 'menu-item';
            itemEl.innerHTML = `
                <img src="${item.image}" alt="${item.name}">
                <div class="menu-item-content">
                    <div class="menu-item-header">
                        <h3 class="menu-item-name">${item.name}</h3>
                        <span class="menu-item-category">${item.category}</span>
                    </div>
                    <div class="menu-item-badges">
                        ${item.popular ? '<span class="badge">Popular</span>' : ''}
                        ${item.new ? '<span class="badge">New</span>' : ''}
                    </div>
                    <p class="menu-item-description">${item.description || ''}</p>
                    <div class="menu-item-rating">
                        ${'★'.repeat(Math.floor(item.rating))}
                        <span style="color: #999; font-size: 0.85rem;">${item.rating}</span>
                    </div>
                    <div class="menu-item-footer">
                        <span class="menu-item-price">₹${item.price.toFixed(2)}</span>
                        <button class="add-to-cart-btn" data-id="${item.id}">Add to Cart</button>
                    </div>
                </div>
            `;

            itemEl.querySelector('.add-to-cart-btn').addEventListener('click', () => {
                if (!this.db.currentUser) {
                    this.showToast('Please login first', 'warning');
                    return;
                }
                this.cart.addItem(item);
                this.updateCartCount();
                this.showToast(`${item.name} added to cart!`, 'success');
            });

            menu.appendChild(itemEl);
        });
    }

    renderCart() {
        const cartItems = document.getElementById('cart-items');
        const emptyMessage = document.getElementById('empty-cart');

        if (this.cart.items.length === 0) {
            cartItems.innerHTML = '';
            emptyMessage.style.display = 'block';
            document.getElementById('pay-now').disabled = true;
            return;
        }

        emptyMessage.style.display = 'none';
        cartItems.innerHTML = '';

        this.cart.items.forEach(item => {
            const li = document.createElement('li');
            li.className = 'cart-item';
            li.innerHTML = `
                <img src="${item.image}" alt="${item.name}" class="cart-item-image">
                <div class="cart-item-details">
                    <h3>${item.name}</h3>
                    <p>₹${item.price.toFixed(2)} each</p>
                </div>
                <div class="cart-item-controls">
                    <button class="qty-btn" data-id="${item.id}" data-action="decrease">−</button>
                    <span style="min-width: 30px; text-align: center;">${item.quantity}</span>
                    <button class="qty-btn" data-id="${item.id}" data-action="increase">+</button>
                </div>
                <span class="cart-item-price">₹${(item.price * item.quantity).toFixed(2)}</span>
            `;

            li.querySelectorAll('.qty-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const id = parseInt(e.target.dataset.id);
                    const action = e.target.dataset.action;
                    const item = this.cart.items.find(i => i.id === id);

                    if (action === 'increase') {
                        this.cart.updateQuantity(id, item.quantity + 1);
                    } else if (item.quantity > 1) {
                        this.cart.updateQuantity(id, item.quantity - 1);
                    } else {
                        this.cart.removeItem(id);
                    }

                    this.renderCart();
                    this.updatePriceBreakdown();
                    this.updateCartCount();
                });
            });

            cartItems.appendChild(li);
        });

        this.updatePriceBreakdown();
        document.getElementById('pay-now').disabled = false;
    }

    updatePriceBreakdown() {
        const subtotal = this.cart.getTotal();
        const tax = subtotal * 0.05;
        const delivery = 2.50;
        const total = subtotal + tax + delivery;

        document.getElementById('subtotal').textContent = subtotal.toFixed(2);
        document.getElementById('tax').textContent = tax.toFixed(2);
        document.getElementById('total').textContent = total.toFixed(2);
        document.getElementById('payment-total').textContent = total.toFixed(2);
    }

    handleClearCart() {
        if (confirm('Are you sure you want to clear your cart?')) {
            this.cart.clear();
            this.renderCart();
            this.updateCartCount();
            this.showToast('Cart cleared', 'success');
        }
    }

    showPaymentModal() {
        document.getElementById('payment-modal').classList.remove('hidden');
        this.currentStep = 1;
        this.showStep(1);
        
        // Pre-fill user data if logged in
        if (this.db.currentUser) {
            document.getElementById('payment-name').value = this.db.currentUser.name;
            document.getElementById('payment-email').value = this.db.currentUser.email;
            document.getElementById('payment-phone').value = this.db.currentUser.phone;
            document.getElementById('payment-address').value = this.db.currentUser.address;
        }
    }

    closePaymentModal() {
        document.getElementById('payment-modal').classList.add('hidden');
        this.currentStep = 1;
        document.getElementById('payment-form').reset();
        document.getElementById('payment-method').value = '';
        document.querySelectorAll('.payment-section').forEach(s => s.classList.remove('active'));
    }

    showStep(stepNumber) {
        this.currentStep = stepNumber;
        
        // Hide all steps
        document.querySelectorAll('.checkout-step').forEach(step => {
            step.classList.remove('active');
        });
        
        // Remove active from all progress steps
        document.querySelectorAll('.step').forEach(step => {
            step.classList.remove('active');
        });
        
        // Show selected step
        document.querySelector(`.checkout-step[data-step="${stepNumber}"]`)?.classList.add('active');
        document.querySelector(`.step[data-step="${stepNumber}"]`)?.classList.add('active');
        
        // Update progress bar
        const progressFill = document.getElementById('progress-fill');
        progressFill.style.width = (stepNumber * 33.33) + '%';
        
        // If on step 3, populate review
        if (stepNumber === 3) {
            this.populateReview();
        }
    }

    nextStep() {
        if (this.currentStep === 1) {
            // Validate step 1
            const name = document.getElementById('payment-name').value;
            const email = document.getElementById('payment-email').value;
            const phone = document.getElementById('payment-phone').value;
            const address = document.getElementById('payment-address').value;

            if (!name || !email || !phone || !address) {
                this.showToast('Please fill all fields', 'warning');
                return;
            }

            this.showStep(2);
        } else if (this.currentStep === 2) {
            // Validate payment method
            const paymentMethod = document.getElementById('payment-method').value;
            
            if (!paymentMethod) {
                this.showToast('Please select a payment method', 'warning');
                return;
            }

            // Validate based on payment method
            if (paymentMethod === 'card') {
                const cardNumber = document.getElementById('card-number').value;
                const cardExpiry = document.getElementById('card-expiry').value;
                const cardCVV = document.getElementById('card-cvv').value;

                if (!cardNumber || !cardExpiry || !cardCVV) {
                    this.showToast('Please enter valid card details', 'warning');
                    return;
                }

                if (!this.validateCardNumber(cardNumber)) {
                    this.showToast('Invalid card number', 'error');
                    return;
                }
            } else if (paymentMethod === 'upi') {
                const upiId = document.getElementById('upi-id').value;
                if (!upiId) {
                    this.showToast('Please enter UPI ID', 'warning');
                    return;
                }

                if (!this.validateUPIID(upiId)) {
                    this.showToast('Invalid UPI ID format', 'error');
                    return;
                }
            } else if (paymentMethod === 'upi-qr') {
                const txnId = document.getElementById('upi-txn-id').value;
                if (!txnId) {
                    this.showToast('Please enter transaction ID', 'warning');
                    return;
                }
            } else if (paymentMethod === 'wallet') {
                const selectedWallet = document.querySelector('input[name="wallet"]:checked');
                if (!selectedWallet) {
                    this.showToast('Please select a wallet', 'warning');
                    return;
                }
            }

            this.showStep(3);
        }
    }

    previousStep() {
        if (this.currentStep > 1) {
            this.showStep(this.currentStep - 1);
        }
    }

    populateReview() {
        document.getElementById('review-name').textContent = document.getElementById('payment-name').value;
        document.getElementById('review-email').textContent = document.getElementById('payment-email').value;
        document.getElementById('review-phone').textContent = document.getElementById('payment-phone').value;
        document.getElementById('review-address').textContent = document.getElementById('payment-address').value;
        document.getElementById('review-method').textContent = this.getPaymentMethodLabel(document.getElementById('payment-method').value);
    }

    getPaymentMethodLabel(method) {
        const labels = {
            'card': 'Credit/Debit Card',
            'upi': 'UPI',
            'upi-qr': 'UPI QR Code',
            'wallet': 'Digital Wallet'
        };
        return labels[method] || 'Unknown';
    }

    handlePaymentMethodChange(e) {
        const method = e.target.value;
        this.selectedPaymentMethod = method;

        // Hide all payment sections
        document.querySelectorAll('.payment-section').forEach(section => {
            section.classList.remove('active');
        });

        // Show selected payment section
        if (method === 'card') {
            document.getElementById('card-section').classList.add('active');
        } else if (method === 'upi') {
            document.getElementById('upi-section').classList.add('active');
        } else if (method === 'upi-qr') {
            document.getElementById('upi-qr-section').classList.add('active');
            this.generateUPIQRCode();
        } else if (method === 'wallet') {
            document.getElementById('wallet-section').classList.add('active');
        }
    }

    generateUPIQRCode() {
        const container = document.getElementById('qr-code');
        container.innerHTML = '';

        const total = document.getElementById('payment-total').textContent;
        const restaurantUPI = 'srivishnu@restaurant';
        
        const upiString = `upi://pay?pa=${restaurantUPI}&pn=Sri%20Vishnu%20Restaurant&am=${total}&tn=Food%20Order&tr=${Date.now()}`;

        new QRCode(container, {
            text: upiString,
            width: 250,
            height: 250,
            colorDark: '#1e3a8a',
            colorLight: '#ffffff',
            correctLevel: QRCode.CorrectLevel.H
        });
    }

    async handlePayment(e) {
        e.preventDefault();

        const paymentMethod = document.getElementById('payment-method').value;
        const name = document.getElementById('payment-name').value;
        const email = document.getElementById('payment-email').value;
        const phone = document.getElementById('payment-phone').value;
        const address = document.getElementById('payment-address').value;

        // Create order
        const order = this.db.createOrder(
            this.cart.items,
            document.getElementById('payment-total').textContent,
            address
        );

        // Log payment details
        const paymentRecord = {
            orderId: order.id,
            method: paymentMethod,
            amount: order.total,
            timestamp: new Date().toISOString(),
            customerName: name,
            customerEmail: email,
            customerPhone: phone
        };

        // Save to localStorage for demo purposes
        const payments = JSON.parse(localStorage.getItem('payments')) || [];
        payments.push(paymentRecord);
        localStorage.setItem('payments', JSON.stringify(payments));

        this.showToast(`Payment successful! Order ID: ${order.id}`, 'success');
        this.cart.clear();
        this.renderCart();
        this.updateCartCount();
        this.closePaymentModal();
        
        this.renderOrders();
        this.showSection('orders');
    }

    validateCardNumber(cardNumber) {
        const cleaned = cardNumber.replace(/\s/g, '');
        return cleaned.length >= 13 && cleaned.length <= 19 && /^\d+$/.test(cleaned);
    }

    validateUPIID(upiId) {
        const upiRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9]+$/;
        return upiRegex.test(upiId);
    }

    renderOrders() {
        const ordersList = document.getElementById('orders-list');
        const userOrders = this.db.getUserOrders(this.db.currentUser.id);

        if (userOrders.length === 0) {
            ordersList.innerHTML = '<p class="empty-message">No orders yet</p>';
            return;
        }

        ordersList.innerHTML = '';
        userOrders.slice().reverse().forEach(order => {
            const card = document.createElement('div');
            card.className = 'order-card';
            card.innerHTML = `
                <div class="order-header">
                    <span class="order-id">Order #${order.id}</span>
                    <span class="order-status status-${order.status}">${order.status.toUpperCase()}</span>
                </div>
                <div class="order-details">
                    <p><strong>Date:</strong> ${new Date(order.createdAt).toLocaleDateString()}</p>
                    <p><strong>Delivery:</strong> ${new Date(order.estimatedDelivery).toLocaleTimeString()}</p>
                    <p><strong>Items:</strong> ${order.items.length}</p>
                </div>
                <div class="order-items">
                    ${order.items.map(item => `<p>• ${item.name} x${item.quantity}</p>`).join('')}
                </div>
                <div class="order-total">Total: ₹${order.total.toFixed(2)}</div>
                <button class="print-btn" data-order-id="${order.id}">Print Bill</button>
            `;
            
            card.querySelector('.print-btn').addEventListener('click', () => {
                this.printBill(order);
            });
            
            ordersList.appendChild(card);
        });
    }

    printBill(order) {
        const user = this.db.currentUser;
        const logoPath = window.location.origin + window.location.pathname.replace(/\/[^/]*$/, '') + '/image/logo.png';
        const billContent = `
            <html>
                <head>
                    <title>Order Bill - ${order.id}</title>
                    <style>
                        body {
                            font-family: Arial, sans-serif;
                            max-width: 400px;
                            margin: 0;
                            padding: 20px;
                            background: white;
                        }
                        .bill-container {
                            border: 1px solid #333;
                            padding: 20px;
                            text-align: center;
                        }
                        .bill-header {
                            border-bottom: 2px solid #333;
                            padding-bottom: 10px;
                            margin-bottom: 15px;
                        }
                        .bill-logo {
                            width: 120px;
                            height: 120px;
                            margin: 0 auto 10px auto;
                            display: block;
                            border-radius: 50%;
                            object-fit: cover;
                        }
                        .bill-header h1 {
                            margin: 0;
                            font-size: 24px;
                            color: #d4af37;
                        }
                        .bill-header p {
                            margin: 5px 0;
                            font-size: 12px;
                        }
                        .bill-section {
                            text-align: left;
                            margin: 15px 0;
                        }
                        .bill-section h3 {
                            border-bottom: 1px solid #ddd;
                            padding-bottom: 5px;
                            margin: 10px 0 5px 0;
                        }
                        .bill-item {
                            display: flex;
                            justify-content: space-between;
                            padding: 5px 0;
                            font-size: 14px;
                        }
                        .bill-item-name {
                            flex: 1;
                        }
                        .bill-item-qty {
                            margin: 0 10px;
                        }
                        .bill-item-price {
                            text-align: right;
                            min-width: 60px;
                        }
                        .bill-summary {
                            border-top: 2px solid #333;
                            border-bottom: 2px solid #333;
                            padding: 10px 0;
                            margin: 15px 0;
                        }
                        .summary-row {
                            display: flex;
                            justify-content: space-between;
                            padding: 5px 0;
                            font-size: 14px;
                        }
                        .summary-row.total {
                            font-weight: bold;
                            font-size: 16px;
                            padding: 10px 0;
                        }
                        .bill-footer {
                            text-align: center;
                            font-size: 12px;
                            margin-top: 15px;
                            border-top: 1px solid #333;
                            padding-top: 10px;
                        }
                        .order-id {
                            font-weight: bold;
                            font-size: 16px;
                        }
                        @media print {
                            body {
                                margin: 0;
                                padding: 0;
                            }
                        }
                    </style>
                </head>
                <body>
                    <div class="bill-container">
                        <div class="bill-header">
                            <img src="${logoPath}" alt="Sri Vishnu Restaurant Logo" class="bill-logo">
                            <h1>Sri Vishnu Restaurant</h1>
                            <p>Fine Dining & Catering</p>
                            <p>29 YMCA Street, Chennai, Tamil Nadu 600043</p>
                            <p>Phone: +91 9994664558</p>
                        </div>
                        
                        <div class="bill-section">
                            <h3>Order Details</h3>
                            <p><strong>Order ID:</strong> <span class="order-id">${order.id}</span></p>
                            <p><strong>Date:</strong> ${new Date(order.createdAt).toLocaleDateString()}</p>
                            <p><strong>Time:</strong> ${new Date(order.createdAt).toLocaleTimeString()}</p>
                        </div>
                        
                        <div class="bill-section">
                            <h3>Customer Details</h3>
                            <p><strong>Name:</strong> ${user.name}</p>
                            <p><strong>Email:</strong> ${user.email}</p>
                            <p><strong>Phone:</strong> ${user.phone}</p>
                            <p><strong>Address:</strong> ${order.deliveryAddress}</p>
                        </div>
                        
                        <div class="bill-section">
                            <h3>Items Ordered</h3>
                            ${order.items.map(item => `
                                <div class="bill-item">
                                    <div class="bill-item-name">${item.name}</div>
                                    <div class="bill-item-qty">x${item.quantity}</div>
                                    <div class="bill-item-price">₹${(item.price * item.quantity).toFixed(2)}</div>
                                </div>
                            `).join('')}
                        </div>
                        
                        <div class="bill-summary">
                            <div class="summary-row">
                                <span>Subtotal:</span>
                                <span>₹${(order.total * 0.95 - 2.50).toFixed(2)}</span>
                            </div>
                            <div class="summary-row">
                                <span>Tax (5%):</span>
                                <span>₹${((order.total * 0.95 - 2.50) * 0.05).toFixed(2)}</span>
                            </div>
                            <div class="summary-row">
                                <span>Delivery Fee:</span>
                                <span>₹2.50</span>
                            </div>
                            <div class="summary-row total">
                                <span>Total Amount:</span>
                                <span>₹${order.total.toFixed(2)}</span>
                            </div>
                        </div>
                        
                        <div class="bill-section">
                            <h3>Payment Status</h3>
                            <p><strong>Status:</strong> ${order.status.toUpperCase()}</p>
                        </div>
                        
                        <div class="bill-footer">
                            <p>Thank you for your order!</p>
                            <p>Estimated Delivery: ${new Date(order.estimatedDelivery).toLocaleTimeString()}</p>
                            <p style="margin-top: 10px; font-size: 10px;">Printed on: ${new Date().toLocaleString()}</p>
                        </div>
                    </div>
                </body>
            </html>
        `;

        const printWindow = window.open('', '', 'width=600,height=800');
        printWindow.document.write(billContent);
        printWindow.document.close();
        printWindow.focus();
        
        setTimeout(() => {
            printWindow.print();
        }, 250);
    }

    renderAdminMenu() {
        const tbody = document.getElementById('menu-items');
        tbody.innerHTML = '';

        this.db.menu.forEach(item => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${item.name}</td>
                <td>${item.category}</td>
                <td>₹${item.price.toFixed(2)}</td>
                <td>
                    <div class="action-btns">
                        <button class="delete-btn" data-id="${item.id}">Delete</button>
                    </div>
                </td>
            `;

            tr.querySelector('.delete-btn').addEventListener('click', () => {
                if (confirm('Delete this item?')) {
                    this.db.deleteMenuItem(item.id);
                    this.renderAdminMenu();
                    this.renderMenu();
                    this.showToast('Item deleted', 'success');
                }
            });

            tbody.appendChild(tr);
        });
    }

    renderAdminOrders() {
        const tbody = document.getElementById('admin-orders');
        tbody.innerHTML = '';

        this.db.orders.forEach(order => {
            const user = this.db.users.find(u => u.id === order.userId);
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${order.id}</td>
                <td>${user?.name || 'Unknown'}</td>
                <td>$${order.total.toFixed(2)}</td>
                <td><span class="order-status status-${order.status}">${order.status}</span></td>
                <td>${new Date(order.createdAt).toLocaleDateString()}</td>
                <td>
                    <button class="view-btn">View</button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    }

    updateAnalytics() {
        const analytics = this.db.getAnalytics();

        document.getElementById('total-orders').textContent = analytics.totalOrders;
        document.getElementById('total-revenue').textContent = `$${analytics.totalRevenue.toFixed(2)}`;
        document.getElementById('total-users').textContent = analytics.totalUsers;
        document.getElementById('avg-order-value').textContent = `$${analytics.avgOrderValue.toFixed(2)}`;

        this.renderRevenueChart(analytics.monthlyRevenue);
    }

    renderRevenueChart(monthlyData) {
        const ctx = document.getElementById('revenue-chart')?.getContext('2d');
        if (!ctx) return;

        if (window.revenueChart) {
            window.revenueChart.destroy();
        }

        window.revenueChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: Object.keys(monthlyData),
                datasets: [{
                    label: 'Monthly Revenue',
                    data: Object.values(monthlyData),
                    borderColor: '#dc2626',
                    backgroundColor: 'rgba(220, 38, 38, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: true
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return '$' + value;
                            }
                        }
                    }
                }
            }
        });
    }

    handleAddMenuItem(e) {
        e.preventDefault();

        const item = this.db.addMenuItem(
            document.getElementById('item-name').value,
            document.getElementById('item-category').value,
            document.getElementById('item-price').value,
            document.getElementById('item-image').value,
            document.getElementById('item-description').value,
            document.getElementById('item-popular').checked,
            document.getElementById('item-new').checked
        );

        this.showToast('Item added successfully!', 'success');
        e.target.reset();
        this.renderAdminMenu();
        this.renderMenu();
    }

    handleProfileUpdate(e) {
        e.preventDefault();

        this.db.updateUserProfile(
            document.getElementById('profile-name').value,
            document.getElementById('profile-phone').value,
            document.getElementById('profile-address').value
        );

        this.showToast('Profile updated!', 'success');
        this.updateUI();
    }

    loadProfileData() {
        if (this.db.currentUser) {
            document.getElementById('profile-name').value = this.db.currentUser.name;
            document.getElementById('profile-email').value = this.db.currentUser.email;
            document.getElementById('profile-phone').value = this.db.currentUser.phone || '';
            document.getElementById('profile-address').value = this.db.currentUser.address || '';
        }
    }

    filterMenu(search, category, filter) {
        let filtered = this.db.menu;

        if (search) {
            const searchLower = search.toLowerCase();
            filtered = filtered.filter(item => 
                item.name.toLowerCase().includes(searchLower) ||
                (item.description && item.description.toLowerCase().includes(searchLower)) ||
                (item.category && item.category.toLowerCase().includes(searchLower))
            );
        }

        if (category) {
            filtered = filtered.filter(item => item.category === category);
        }

        if (filter === 'popular') {
            filtered = filtered.filter(item => item.popular);
        } else if (filter === 'new') {
            filtered = filtered.filter(item => item.new);
        } else if (filter === 'deals') {
            filtered = filtered.filter(item => item.price < 100);
        }

        this.renderFilteredMenu(filtered);
    }

    renderFilteredMenu(items) {
        const menu = document.getElementById('menu');
        menu.innerHTML = '';

        if (items.length === 0) {
            menu.innerHTML = '<p class="empty-message" style="grid-column: 1/-1;">No items found</p>';
            return;
        }

        items.forEach(item => {
            const itemEl = document.createElement('div');
            itemEl.className = 'menu-item';
            itemEl.innerHTML = `
                <img src="${item.image}" alt="${item.name}">
                <div class="menu-item-content">
                    <div class="menu-item-header">
                        <h3 class="menu-item-name">${item.name}</h3>
                        <span class="menu-item-category">${item.category}</span>
                    </div>
                    <div class="menu-item-badges">
                        ${item.popular ? '<span class="badge">Popular</span>' : ''}
                        ${item.new ? '<span class="badge">New</span>' : ''}
                    </div>
                    <p class="menu-item-description">${item.description || ''}</p>
                    <div class="menu-item-rating">
                        ${'★'.repeat(Math.floor(item.rating))}
                        <span style="color: #999; font-size: 0.85rem;">${item.rating}</span>
                    </div>
                    <div class="menu-item-footer">
                        <span class="menu-item-price">₹${item.price.toFixed(2)}</span>
                        <button class="add-to-cart-btn" data-id="${item.id}">Add to Cart</button>
                    </div>
                </div>
            `;

            itemEl.querySelector('.add-to-cart-btn').addEventListener('click', () => {
                if (!this.db.currentUser) {
                    this.showToast('Please login first', 'warning');
                    return;
                }
                this.cart.addItem(item);
                this.updateCartCount();
                this.showToast(`${item.name} added to cart!`, 'success');
            });

            menu.appendChild(itemEl);
        });
    }

    handleFilterClick(e) {
        document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
        e.target.classList.add('active');

        const filter = e.target.dataset.filter;
        this.filterMenu('', null, filter === 'all' ? null : filter);
    }

    showSection(sectionName) {
        document.querySelectorAll('.main-content').forEach(el => el.classList.add('hidden'));

        if (sectionName === 'menu') {
            document.getElementById('menu-section').classList.remove('hidden');
            this.renderMenu();
        } else if (sectionName === 'cart') {
            document.getElementById('cart-section').classList.remove('hidden');
            this.renderCart();
        } else if (sectionName === 'orders') {
            document.getElementById('orders-section').classList.remove('hidden');
            this.renderOrders();
        } else if (sectionName === 'profile') {
            document.getElementById('profile-section').classList.remove('hidden');
            this.loadProfileData();
        } else if (sectionName === 'admin') {
            document.getElementById('admin-section').classList.remove('hidden');
            this.updateAnalytics();
            this.renderAdminMenu();
            this.renderAdminOrders();
        }
    }

    switchAdminTab(tab) {
        document.querySelectorAll('.admin-tab-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelectorAll('.admin-tab-content').forEach(content => content.classList.remove('active'));

        document.querySelector(`.admin-tab-btn[data-tab="${tab}"]`)?.classList.add('active');
        document.getElementById(`${tab}-tab`)?.classList.add('active');

        if (tab === 'analytics') {
            this.updateAnalytics();
        }
    }

    showToast(message, type = 'success') {
        const toast = document.getElementById('toast');
        toast.textContent = message;
        toast.className = `toast show ${type}`;

        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }

    init() {
        if (!this.db.currentUser) {
            document.getElementById('auth-modal').classList.remove('hidden');
        } else {
            this.updateUI();
            this.showSection('menu');
        }
    }
}

// ==================== INITIALIZATION ====================
const db = new Database();
const cart = new Cart();
const ui = new UIManager(db, cart);

ui.init();
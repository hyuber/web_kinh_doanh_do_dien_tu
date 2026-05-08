// --- Data Initialization ---
const initialProducts = [
    { id: 1, name: "Vé VIP CyberQuest 2026", price: 5000000, category: "Sự kiện", rarity: "Tuyệt phẩm", image: "https://images.unsplash.com/photo-1540575861501-7c00117fb3c9?w=800&h=1000&fit=crop", description: "Toàn quyền truy cập Global Tech Summit.", detailDescription: "Vé VIP bao gồm chỗ ngồi hàng đầu, tiệc networking với các CEO công nghệ và bộ quà tặng độc quyền từ CyberQuest Summit." },
    { id: 2, name: "CyberBoard X-Pro Mini", price: 8500000, category: "Linh kiện", rarity: "Cao cấp", image: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&h=1000&fit=crop", description: "Bo mạch AI thế hệ mới cho Dev.", detailDescription: "Trang bị chip xử lý NPU chuyên dụng, hỗ trợ các mô hình ngôn ngữ lớn chạy cục bộ, lý tưởng cho giới lập trình viên AI." },
    { id: 3, name: "Quest Vision VR 4K", price: 18500000, category: "Thiết bị", rarity: "Tuyệt phẩm", image: "https://images.unsplash.com/photo-1622979135225-d2ba269cf1ac?w=800&h=1000&fit=crop", description: "Vũ trụ ảo trong tầm mắt bạn.", detailDescription: "Kính thực tế ảo thế hệ mới với độ phân giải 4K mỗi mắt, tích hợp công nghệ theo dõi cử chỉ tiên tiến nhất." },
    { id: 4, name: "Masterclass: Quantum AI", price: 1200000, category: "Sự kiện", rarity: "Đặc biệt", image: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800&h=1000&fit=crop", description: "Kiến thức từ tương lai.", detailDescription: "Buổi học chuyên sâu về cách ứng dụng AI vào quy trình sản xuất doanh nghiệp, diễn ra trong 4 giờ liên tục." },
    { id: 5, name: "Cloud GPU Power (24h)", price: 2500000, category: "Linh kiện", rarity: "Tuyệt phẩm", image: "https://images.unsplash.com/photo-1591405351990-4726e33df58d?w=800&h=1000&fit=crop", description: "Sức mạnh H100 tức thì.", detailDescription: "Sức mạnh tính toán khủng khiếp cho các dự án Training AI ngắn hạn, cam kết uptime 99.9%." },
    { id: 6, name: "CyberKey Radiant Edition", price: 3200000, category: "Phụ kiện", rarity: "Đặc biệt", image: "https://images.unsplash.com/photo-1626958390898-162d3577f293?w=800&h=1000&fit=crop", description: "Bàn phím cơ giới hạn Summit.", detailDescription: "Layout 75%, hotswap, đèn nền RGB đồng bộ với chủ đề CyberQuest Radiant Violet / Cyber Teal." },
    { id: 7, name: "Summit Swag Box 2026", price: 2490000, category: "Quà tặng", rarity: "Đặc biệt", image: "https://images.unsplash.com/photo-1549462229-4d9ce9d70162?w=800&h=1000&fit=crop", description: "Quà tặng sự kiện độc quyền.", detailDescription: "Chứa đựng 5 vật phẩm ngẫu nhiên từ sự kiện CyberQuest 2026: Áo khoác techwear, USB 1TB, mô hình robot Summit..." }
];

// Helper to handle data migration or force update for theme changes
const currentThemeVersion = "3.0"; // Major bump to force storage refresh
const lastVersion = localStorage.getItem('summit_version');

let products;
if (lastVersion !== currentThemeVersion) {
    products = initialProducts;
    localStorage.setItem('summit_products', JSON.stringify(products));
    localStorage.setItem('summit_version', currentThemeVersion);
    // Cleanup old keys
    localStorage.removeItem('dalat_products');
    localStorage.removeItem('site_version');
} else {
    products = JSON.parse(localStorage.getItem('summit_products')) || initialProducts;
}

let cart = JSON.parse(localStorage.getItem('summit_cart')) || [];
let orders = JSON.parse(localStorage.getItem('summit_orders')) || [];
let currentUser = JSON.parse(localStorage.getItem('summit_user')) || null;

// Save to localStorage
const saveProducts = () => localStorage.setItem('summit_products', JSON.stringify(products));
const saveCart = () => localStorage.setItem('summit_cart', JSON.stringify(cart));
const saveOrders = () => localStorage.setItem('summit_orders', JSON.stringify(orders));

// --- UI Utilities ---
const formatPrice = (price) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

const showToast = (message, type = 'success') => {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast-custom animate__animated animate__fadeInDown`;
    toast.innerHTML = `<i class="fa-solid ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i> ${message}`;
    container.appendChild(toast);
    setTimeout(() => {
        toast.classList.replace('animate__fadeInDown', 'animate__fadeOutUp');
        setTimeout(() => toast.remove(), 500);
    }, 3000);
};

// --- Navigation ---
const showPage = (page) => {
    if (page === 'admin' && !currentUser) {
        showAuthModal();
        return; // Stop execution, don't change visibility
    }

    document.getElementById('home-page').classList.toggle('hidden', page !== 'home');
    document.getElementById('admin-page').classList.toggle('hidden', page !== 'admin');
    window.scrollTo(0, 0);

    if (page === 'admin') {
        // Tech effect when clicking Admin button
        const adminLink = document.querySelector('button[onclick="showPage(\'admin\')"]');
        if (adminLink) {
            const rect = adminLink.getBoundingClientRect();
            createTechParticleEffect(rect.left + rect.width / 2, rect.top + rect.height / 2);
        }
        renderAdminProducts();
    }

    renderProducts();
};

// --- Product Rendering ---
let currentCategory = 'Tất cả';
let currentRarity = 'Tất cả';
let searchQuery = '';

const RarityLevels = ['Tất cả', 'Phổ biến', 'Đặc biệt', 'Cao cấp', 'Tuyệt phẩm'];

const renderFilters = () => {
    // Categories
    const categories = ['Tất cả', 'Sự kiện', 'Thiết bị', 'Linh kiện', 'Phụ kiện', 'Quà tặng'];
    const catContainer = document.getElementById('category-filters');
    catContainer.innerHTML = categories.map(cat => `
        <button onclick="filterCategory('${cat}')" class="px-6 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all whitespace-nowrap ${currentCategory === cat ? 'bg-cyber-neon text-white shadow-lg shadow-cyber-neon/40' : 'bg-cyber-surface text-ink/40 hover:bg-cyber-surface/80 border border-cyber-neon/5'}">
            ${cat}
        </button>
    `).join('');

    // Rarity
    const rarityContainer = document.getElementById('rarity-filters');
    if (rarityContainer) {
        const rarityThemes = {
            'Tất cả': 'bg-ink text-cyber-bg shadow-ink/20',
            'Phổ biến': 'bg-slate-600 text-white shadow-slate-500/20',
            'Đặc biệt': 'bg-cyber-accent text-cyber-bg shadow-[0_0_20px_rgba(45,212,191,0.4)]',
            'Cao cấp': 'bg-cyber-neon text-white shadow-[0_0_20px_rgba(0,243,255,0.4)]',
            'Tuyệt phẩm': 'bg-amber-500 text-cyber-bg shadow-[0_0_20px_rgba(245,158,11,0.4)]'
        };

        rarityContainer.innerHTML = RarityLevels.map(r => `
            <button onclick="filterRarity('${r}')" class="px-6 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all whitespace-nowrap ${currentRarity === r ? rarityThemes[r] : 'bg-cyber-surface text-ink/40 hover:bg-cyber-surface/80 border border-white/5'}">
                ${r}
            </button>
        `).join('');
    }
};

const filterCategory = (cat) => {
    currentCategory = cat;
    renderFilters();
    renderProducts();
};

const filterRarity = (rarity) => {
    currentRarity = rarity;
    renderFilters();
    renderProducts();
};

const getRarityBadge = (rarity) => {
    const configs = {
        'Phổ biến': 'bg-slate-800 text-slate-400 border-slate-700',
        'Đặc biệt': 'bg-teal-500/10 text-cyber-accent border-cyber-accent/30 shadow-[0_0_15px_rgba(45,212,191,0.2)]',
        'Cao cấp': 'bg-blue-500/10 text-cyber-neon border-cyber-neon/30 shadow-[0_0_15px_rgba(0,243,255,0.2)]',
        'Tuyệt phẩm': 'bg-amber-500/10 text-amber-500 border-amber-500/30 shadow-[0_0_15px_rgba(245,158,11,0.2)]'
    };
    return `<span class="px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest border ${configs[rarity] || 'bg-slate-800 text-slate-400'}">${rarity || 'N/A'}</span>`;
};

const renderProducts = () => {
    const filtered = products.filter(p => {
        const matchesCat = currentCategory === 'Tất cả' || p.category === currentCategory;
        const matchesRarity = currentRarity === 'Tất cả' || (p.rarity || 'Phổ biến') === currentRarity;
        const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCat && matchesRarity && matchesSearch;
    });

    const container = document.getElementById('product-grid');
    container.innerHTML = filtered.map(p => `
        <div class="product-card group animate__animated animate__fadeIn">
            <div class="aspect-[4/5] rounded-[32px] overflow-hidden bg-cyber-surface mb-6 relative">
                <div class="absolute top-4 left-4 z-10">
                    ${getRarityBadge(p.rarity || 'Phổ biến')}
                </div>
                <img src="${p.image}" alt="${p.name}" class="w-full h-full object-cover transition-transform duration-700" loading="lazy">
                <div class="absolute inset-0 bg-ink/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                    <button onclick="showQuickView(${p.id})" class="w-12 h-12 bg-white rounded-full flex items-center justify-center text-ink hover:bg-cyber-neon hover:text-white transition-all transform translate-y-4 group-hover:translate-y-0 duration-500">
                        <i class="fa-solid fa-eye"></i>
                    </button>
                    <button onclick="addToCart(${p.id})" class="w-12 h-12 bg-white rounded-full flex items-center justify-center text-ink hover:bg-cyber-neon hover:text-white transition-all transform translate-y-4 group-hover:translate-y-0 duration-500 delay-75">
                        <i class="fa-solid fa-cart-plus"></i>
                    </button>
                </div>
            </div>
            <h3 class="text-lg font-black text-ink mb-1 line-clamp-1 cursor-pointer hover:text-cyber-neon transition-colors uppercase tracking-tighter cyber-glow" onclick="showQuickView(${p.id})">${p.name}</h3>
            <p class="text-[11px] text-ink/70 mb-3 line-clamp-2 leading-tight">${p.description}</p>
            <div class="flex items-center justify-between mt-auto">
                <p class="text-[9px] font-bold uppercase tracking-widest text-ink/30">${p.category}</p>
                <p class="text-sm font-bold text-cyber-neon">${formatPrice(p.price)}</p>
            </div>
        </div>
    `).join('');
};

// --- Quick View Logic ---
const showQuickView = (id) => {
    const p = products.find(prod => prod.id == id);
    if (!p) return;

    document.getElementById('qv-image').src = p.image;
    document.getElementById('qv-name').textContent = p.name;
    document.getElementById('qv-category').textContent = p.category;
    document.getElementById('qv-price').textContent = formatPrice(p.price);
    document.getElementById('qv-desc').textContent = p.description || 'Không có mô tả ngắn.';
    document.getElementById('qv-detail-desc').textContent = p.detailDescription || 'Không có thông tin chi tiết cho sản phẩm này.';
    
    const addBtn = document.getElementById('qv-add-btn');
    addBtn.onclick = () => {
        addToCart(p.id);
        hideQuickView();
    };

    document.getElementById('quickview-modal').classList.remove('hidden');
};

const hideQuickView = () => {
    document.getElementById('quickview-modal').classList.add('hidden');
};

// --- Cart Logic ---
const toggleCart = () => {
    const sidebar = document.getElementById('cart-sidebar');
    const overlay = document.getElementById('cart-overlay');
    const isOpen = sidebar.classList.contains('translate-x-0');
    
    if (isOpen) {
        sidebar.classList.add('translate-x-full');
        sidebar.classList.remove('translate-x-0');
        overlay.classList.add('hidden');
    } else {
        sidebar.classList.remove('translate-x-full');
        sidebar.classList.add('translate-x-0');
        overlay.classList.remove('hidden');
        renderCart();
    }
};

const addToCart = (id) => {
    const product = products.find(p => p.id === id);
    const existing = cart.find(item => item.id === id);
    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    saveCart();
    updateCartCount();
    showToast(`Đã thêm ${product.name} vào giỏ hàng`);
};

const updateCartCount = () => {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cart-count').textContent = count;
};

const renderCart = () => {
    renderMiniCart();
    const container = document.getElementById('cart-items');
    const totalEl = document.getElementById('cart-total');
    
    if (cart.length === 0) {
        container.innerHTML = `
            <div class="h-full flex flex-col items-center justify-center text-ink/20 space-y-4">
                <i class="fa-solid fa-shopping-basket text-6xl"></i>
                <p class="text-[10px] font-bold uppercase tracking-widest">Giỏ hàng trống</p>
            </div>
        `;
        totalEl.textContent = '0₫';
        return;
    }

    container.innerHTML = cart.map(item => `
        <div class="flex gap-5 group">
            <div class="w-20 h-20 rounded-xl overflow-hidden bg-cyber-surface flex-shrink-0">
                <img src="${item.image}" class="w-full h-full object-cover mix-blend-multiply">
            </div>
            <div class="flex-1">
                <div class="flex justify-between">
                    <h4 class="font-bold text-ink text-sm line-clamp-1">${item.name}</h4>
                    <button onclick="removeFromCart(${item.id})" class="text-ink/20 hover:text-red-500 transition-colors">
                        <i class="fa-solid fa-trash-can"></i>
                    </button>
                </div>
                <p class="text-cyber-neon font-bold text-sm mt-1">${formatPrice(item.price)}</p>
                <div class="flex items-center gap-3 mt-3">
                    <div class="flex items-center bg-cyber-surface rounded-lg overflow-hidden">
                        <button onclick="updateQuantity(${item.id}, ${item.quantity - 1})" class="p-1 px-2 hover:bg-black/5 text-ink/50"><i class="fa-solid fa-minus text-[10px]"></i></button>
                        <span class="px-2 text-xs font-bold w-8 text-center text-ink">${item.quantity}</span>
                        <button onclick="updateQuantity(${item.id}, ${item.quantity + 1})" class="p-1 px-2 hover:bg-black/5 text-ink/50"><i class="fa-solid fa-plus text-[10px]"></i></button>
                    </div>
                </div>
            </div>
        </div>
    `).join('');

    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    totalEl.textContent = formatPrice(total);
};

const renderMiniCart = () => {
    const container = document.getElementById('mini-cart-items');
    const totalEl = document.getElementById('mini-cart-total');
    
    if (!container || !totalEl) return;

    if (cart.length === 0) {
        container.innerHTML = '<p class="text-[10px] text-ink/40 italic">Giỏ hàng trống</p>';
        totalEl.textContent = '0₫';
        return;
    }

    container.innerHTML = cart.map(item => `
        <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-lg overflow-hidden bg-cyber-surface flex-shrink-0">
                <img src="${item.image}" class="w-full h-full object-cover mix-blend-multiply">
            </div>
            <div class="flex-1 min-w-0">
                <h5 class="text-[10px] font-bold text-ink truncate">${item.name}</h5>
                <p class="text-[8px] text-ink/40 uppercase tracking-widest">${item.quantity} x ${formatPrice(item.price)}</p>
            </div>
            <div class="text-[10px] font-bold text-cyber-neon">${formatPrice(item.price * item.quantity)}</div>
        </div>
    `).join('');

    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    totalEl.textContent = formatPrice(total);
};

const updateQuantity = (id, q) => {
    if (q < 1) return removeFromCart(id);
    const item = cart.find(i => i.id === id);
    if (item) item.quantity = q;
    saveCart();
    renderCart();
    updateCartCount();
};

const removeFromCart = (id) => {
    cart = cart.filter(i => i.id !== id);
    saveCart();
    renderCart();
    updateCartCount();
};

// --- Checkout Logic ---
const showCheckoutModal = () => {
    if (cart.length === 0) return showToast('Giỏ hàng của bạn đang trống', 'error');
    toggleCart();
    document.getElementById('checkout-modal').classList.remove('hidden');
    renderCheckoutSummary();
};

const hideCheckoutModal = () => {
    document.getElementById('checkout-modal').classList.add('hidden');
};

const renderCheckoutSummary = () => {
    const container = document.getElementById('checkout-summary');
    container.innerHTML = cart.map(item => `
        <div class="flex justify-between items-center">
            <div class="flex items-center gap-4">
                <div class="w-12 h-12 bg-white rounded-lg overflow-hidden flex-shrink-0">
                    <img src="${item.image}" class="w-full h-full object-cover mix-blend-multiply">
                </div>
                <div>
                    <div class="text-sm font-bold text-ink line-clamp-1">${item.name}</div>
                    <div class="text-[10px] text-ink/40 uppercase tracking-widest">Số lượng: ${item.quantity}</div>
                </div>
            </div>
            <div class="text-sm font-bold text-cyber-neon">${formatPrice(item.price * item.quantity)}</div>
        </div>
    `).join('');

    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    document.getElementById('checkout-total').textContent = formatPrice(total);
};

document.getElementById('checkout-form').onsubmit = (e) => {
    e.preventDefault();
    
    // Create order record
    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const order = {
        id: Date.now(),
        items: [...cart],
        total: total,
        date: new Date().toISOString(),
        customer: {
            name: document.getElementById('customer-name').value,
            email: document.getElementById('customer-email').value,
            phone: document.getElementById('customer-phone').value,
            address: document.getElementById('customer-address').value
        }
    };
    
    orders.push(order);
    saveOrders();
    
    // Trigger storage event manually for same-tab notifications
    window.dispatchEvent(new CustomEvent('new-order-placed', { detail: order }));
    
    showToast('Đặt hàng thành công! Chúng tôi sẽ liên hệ sớm nhất.');
    cart = [];
    saveCart();
    updateCartCount();
    hideCheckoutModal();
    e.target.reset();
};

// --- Admin & Auth Logic ---
const showAuthModal = () => {
    document.getElementById('auth-modal').classList.remove('hidden');
    const adminBtn = document.getElementById('admin-btn');
    if (adminBtn) {
        const rect = adminBtn.getBoundingClientRect();
        createTechBurst(rect.left + rect.width / 2, rect.top + rect.height / 2);
    }
};
const hideAuthModal = () => document.getElementById('auth-modal').classList.add('hidden');

const createTechBurst = (x, y) => {
    const container = document.getElementById('effect-container');
    if (!container) return;

    const particles = ['◈', '◇', '▪', '▫', '⚡', '0', '1', '✨', '💠'];
    const count = 20;

    for (let i = 0; i < count; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle-burst';
        particle.innerText = particles[Math.floor(Math.random() * particles.length)];
        
        const angle = (Math.PI * 2 * i) / count + (Math.random() * 0.5);
        const tx = Math.cos(angle) * 250 * (0.5 + Math.random());
        const ty = Math.sin(angle) * 250 * (0.5 + Math.random());
        
        particle.style.left = `${x}px`;
        particle.style.top = `${y}px`;
        particle.style.setProperty('--tx', `${tx}px`);
        particle.style.setProperty('--ty', `${ty}px`);
        particle.style.fontSize = `${12 + Math.random() * 18}px`;
        particle.style.color = Math.random() > 0.5 ? '#00f3ff' : '#2dd4bf'; // Neon Sea Blue or Cyber Teal
        particle.style.position = 'fixed';
        particle.style.pointerEvents = 'none';
        particle.classList.add('cyber-glow');
        
        container.appendChild(particle);
        setTimeout(() => particle.remove(), 2000);
    }
};

document.getElementById('auth-form').onsubmit = (e) => {
    e.preventDefault();
    const u = document.getElementById('auth-username').value;
    const p = document.getElementById('auth-password').value;

    if (u === 'Hyu' && p === 'Huy dep trai') {
        currentUser = { username: u, role: 'admin' };
        localStorage.setItem('summit_user', JSON.stringify(currentUser));
        updateAuthUI();
        hideAuthModal();
        showPage('admin');
        showToast('Xác thực quản lý thành công. Chào mừng trở lại!');
        
        // Tech burst
        const btn = document.getElementById('admin-btn');
        const rect = btn.getBoundingClientRect();
        createTechBurst(rect.left + rect.width/2, rect.top + rect.height/2);
    } else {
        showToast('Tài khoản hoặc mật khẩu không đúng', 'error');
    }
};

const handleLogout = () => {
    currentUser = null;
    localStorage.removeItem('summit_user');
    updateAuthUI();
    showPage('home');
    showToast('Đã đăng xuất khỏi hệ thống quản trị');
};

const updateAuthUI = () => {
    const adminBtn = document.getElementById('admin-btn');
    const userControls = document.getElementById('user-controls');
    if (currentUser) {
        adminBtn.classList.add('hidden');
        userControls.classList.remove('hidden');
    } else {
        adminBtn.classList.remove('hidden');
        userControls.classList.add('hidden');
    }
};

const renderAdminProducts = () => {
    renderStats();
    const container = document.getElementById('admin-product-list');
    container.innerHTML = products.map(p => `
        <tr class="border-b border-black/5 hover:bg-cyber-surface/50 transition-colors">
            <td class="px-8 py-5">
                <div class="flex items-center gap-4">
                    <img src="${p.image}" class="w-12 h-12 rounded-lg object-cover">
                    <span class="font-bold text-ink text-sm">${p.name}</span>
                </div>
            </td>
            <td class="px-8 py-5">
                <div class="flex flex-col gap-1">
                    <span class="text-xs text-ink/40 font-bold uppercase tracking-widest">${p.category}</span>
                    <div class="scale-75 origin-left">
                        ${getRarityBadge(p.rarity || 'Phổ biến')}
                    </div>
                </div>
            </td>
            <td class="px-8 py-5 font-bold text-cyber-neon text-sm">${formatPrice(p.price)}</td>
            <td class="px-8 py-5">
                <div class="flex gap-3">
                    <button onclick="editProduct(${p.id})" class="p-2 text-ink/20 hover:text-cyber-neon transition-colors"><i class="fa-solid fa-pen-to-square"></i></button>
                    <button onclick="deleteProduct(${p.id})" class="p-2 text-ink/20 hover:text-red-500 transition-colors"><i class="fa-solid fa-trash-can"></i></button>
                </div>
            </td>
        </tr>
    `).join('');
};

// --- Stats Logic ---
const renderStats = () => {
    const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);
    const totalOrders = orders.length;
    const totalProducts = products.length;

    const revEl = document.getElementById('stat-revenue');
    const ordEl = document.getElementById('stat-orders');
    const prodEl = document.getElementById('stat-products');

    if (revEl) revEl.textContent = formatPrice(totalRevenue);
    if (ordEl) ordEl.textContent = totalOrders;
    if (prodEl) prodEl.textContent = totalProducts;
};

const showOrdersModal = () => {
    document.getElementById('orders-modal').classList.remove('hidden');
    renderOrdersList();
    
    // Burst effect
    const card = document.querySelector('[onclick="showOrdersModal()"]');
    if (card) {
        const rect = card.getBoundingClientRect();
        createTechBurst(rect.left + rect.width/2, rect.top + rect.height/2);
    }
};

const hideOrdersModal = () => {
    document.getElementById('orders-modal').classList.add('hidden');
};

const renderOrdersList = () => {
    const container = document.getElementById('orders-list-container');
    if (orders.length === 0) {
        container.innerHTML = `
            <div class="py-20 text-center text-ink/20">
                <i class="fa-solid fa-receipt text-6xl mb-4"></i>
                <p class="text-[10px] font-bold uppercase tracking-widest">Chưa có đơn hàng nào</p>
            </div>
        `;
        return;
    }

    container.innerHTML = orders.map(order => `
        <div class="bg-cyber-surface/30 rounded-[32px] p-8 border border-black/5 cursor-pointer hover:bg-cyber-surface/50 transition-all group relative" onclick="toggleOrderDetails(${order.id})">
            <div class="flex flex-wrap justify-between items-center gap-4 mb-0 pb-0 border-b-0 border-black/5" id="order-header-${order.id}">
                <div>
                    <div class="text-[10px] font-bold uppercase tracking-widest text-ink/40 mb-1">Mã đơn hàng</div>
                    <div class="font-bold text-ink">#${order.id}</div>
                </div>
                <div>
                    <div class="text-[10px] font-bold uppercase tracking-widest text-ink/40 mb-1">Khách hàng</div>
                    <div class="font-bold text-ink">${order.customer?.name || 'Vô danh'}</div>
                </div>
                <div class="hidden md:block">
                    <div class="text-[10px] font-bold uppercase tracking-widest text-ink/40 mb-1">Địa chỉ</div>
                    <div class="font-bold text-ink line-clamp-1 max-w-[200px]">${order.customer?.address || 'N/A'}</div>
                </div>
                <div>
                    <div class="text-[10px] font-bold uppercase tracking-widest text-ink/40 mb-1">Ngày đặt</div>
                    <div class="font-bold text-ink">${new Date(order.date).toLocaleString('vi-VN')}</div>
                </div>
                <div class="flex items-center gap-6">
                    <div>
                        <div class="text-[10px] font-bold uppercase tracking-widest text-ink/40 mb-1">Tổng tiền</div>
                        <div class="font-bold text-cyber-neon text-lg">${formatPrice(order.total)}</div>
                    </div>
                    <div class="flex items-center gap-2">
                        <button onclick="confirmDeleteOrder(event, ${order.id})" class="w-10 h-10 rounded-full bg-white flex items-center justify-center text-ink/20 hover:text-red-500 transition-all transform hover:scale-110">
                            <i class="fa-solid fa-trash-can text-sm"></i>
                        </button>
                        <div class="w-10 h-10 rounded-full bg-white flex items-center justify-center text-ink/20 group-hover:text-cyber-neon transition-all transform group-hover:scale-110" id="order-chevron-${order.id}">
                            <i class="fa-solid fa-chevron-down transition-transform duration-300"></i>
                        </div>
                    </div>
                </div>
            </div>
            
            <div id="order-details-${order.id}" class="hidden mt-8 pt-8 border-t border-black/5 animate__animated animate__fadeIn">
                ${order.customer ? `
                <div class="mb-6 p-4 bg-white/50 rounded-2xl border border-black/5">
                    <div class="text-[10px] font-bold uppercase tracking-widest text-ink/40 mb-3 border-b border-black/5 pb-2">Thông tin khách hàng</div>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <div class="text-[8px] font-bold uppercase tracking-widest text-ink/30">Người mua</div>
                            <div class="text-xs font-bold text-ink">${order.customer.name}</div>
                        </div>
                        <div>
                            <div class="text-[8px] font-bold uppercase tracking-widest text-ink/30">Số điện thoại</div>
                            <div class="text-xs font-bold text-ink">${order.customer.phone}</div>
                        </div>
                        <div class="md:col-span-2">
                            <div class="text-[8px] font-bold uppercase tracking-widest text-ink/30">Địa chỉ giao hàng</div>
                            <div class="text-xs font-bold text-ink">${order.customer.address}</div>
                        </div>
                    </div>
                </div>
                ` : ''}

                <div class="space-y-4">
                    <div class="text-[10px] font-bold uppercase tracking-widest text-ink/40 mb-2">Danh sách sản phẩm</div>
                    ${order.items.map(item => `
                        <div class="flex items-center justify-between">
                            <div class="flex items-center gap-4">
                                <img src="${item.image}" class="w-10 h-10 rounded-lg object-cover">
                                <div>
                                    <div class="text-xs font-bold text-ink">${item.name}</div>
                                    <div class="text-[10px] text-ink/40 uppercase tracking-widest">${item.quantity} x ${formatPrice(item.price)}</div>
                                </div>
                            </div>
                            <div class="text-xs font-bold text-ink">${formatPrice(item.price * item.quantity)}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>
    `).reverse().join('');
};

const toggleOrderDetails = (id) => {
    const details = document.getElementById(`order-details-${id}`);
    const chevron = document.querySelector(`#order-chevron-${id} i`);
    
    if (details.classList.contains('hidden')) {
        details.classList.remove('hidden');
        chevron.classList.add('rotate-180');
    } else {
        details.classList.add('hidden');
        chevron.classList.remove('rotate-180');
    }
};

// --- Product Modal Logic ---
let selectedFileBase64 = null;

const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            selectedFileBase64 = e.target.result;
            const preview = document.getElementById('image-preview');
            preview.querySelector('img').src = selectedFileBase64;
            preview.classList.remove('hidden');
        };
        reader.readAsDataURL(file);
    }
};

const showProductModal = (id = null) => {
    const modal = document.getElementById('product-modal');
    const title = document.getElementById('modal-title');
    const form = document.getElementById('product-form');
    const preview = document.getElementById('image-preview');
    
    selectedFileBase64 = null;
    preview.classList.add('hidden');
    preview.querySelector('img').src = '';
    
    if (id) {
        const p = products.find(prod => prod.id == id);
        title.textContent = 'Sửa sản phẩm';
        document.getElementById('edit-id').value = p.id;
        document.getElementById('p-name').value = p.name;
        document.getElementById('p-price').value = p.price;
        document.getElementById('p-category').value = p.category;
        document.getElementById('p-rarity').value = p.rarity || 'Phổ biến';
        document.getElementById('p-image').value = p.image;
        document.getElementById('p-desc').value = p.description;
        document.getElementById('p-detail-desc').value = p.detailDescription || '';
        
        if (p.image && p.image.startsWith('data:')) {
            preview.querySelector('img').src = p.image;
            preview.classList.remove('hidden');
        }
    } else {
        title.textContent = 'Thêm sản phẩm';
        form.reset();
        document.getElementById('edit-id').value = '';
    }
    modal.classList.remove('hidden');
};

const hideProductModal = () => document.getElementById('product-modal').classList.add('hidden');

document.getElementById('product-form').onsubmit = (e) => {
    e.preventDefault();
    const id = document.getElementById('edit-id').value;
    const urlImage = document.getElementById('p-image').value;
    
    const data = {
        name: document.getElementById('p-name').value,
        price: parseInt(document.getElementById('p-price').value),
        category: document.getElementById('p-category').value,
        rarity: document.getElementById('p-rarity').value,
        image: selectedFileBase64 || urlImage || 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800&h=1000&fit=crop',
        description: document.getElementById('p-desc').value,
        detailDescription: document.getElementById('p-detail-desc').value
    };

    if (id) {
        const index = products.findIndex(p => p.id == id);
        if (index !== -1) {
            products[index] = { ...products[index], ...data };
            showToast('Đã cập nhật sản phẩm');
        }
    } else {
        const newId = products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1;
        products.push({ id: newId, ...data });
        showToast('Đã thêm sản phẩm mới');
    }

    saveProducts();
    renderAdminProducts();
    renderProducts();
    renderFilters();
    hideProductModal();
};

// --- Delete Logic ---
let productToDelete = null;
let orderToDelete = null;

const deleteProduct = (id) => {
    productToDelete = id;
    orderToDelete = null;
    document.getElementById('delete-modal').classList.remove('hidden');
};

const confirmDeleteOrder = (event, id) => {
    event.stopPropagation();
    orderToDelete = id;
    productToDelete = null;
    document.getElementById('delete-modal').classList.remove('hidden');
};

const hideDeleteModal = () => {
    document.getElementById('delete-modal').classList.add('hidden');
    productToDelete = null;
    orderToDelete = null;
};

document.getElementById('confirm-delete-btn').onclick = () => {
    if (productToDelete) {
        products = products.filter(p => p.id != productToDelete);
        saveProducts();
        renderAdminProducts();
        renderProducts();
        renderFilters();
        showToast('Đã xóa sản phẩm');
        hideDeleteModal();
    } else if (orderToDelete) {
        orders = orders.filter(o => o.id != orderToDelete);
        saveOrders();
        renderOrdersList();
        renderStats();
        showToast('Đã xóa đơn hàng');
        hideDeleteModal();
    }
};

const editProduct = (id) => showProductModal(id);

// --- Falling Data Stream Effects ---
const createDataStreamEffect = () => {
    const container = document.getElementById('effect-container');
    if (!container) return;

    const effect = document.createElement('div');
    const icons = ['0', '1', '◈', '◇', '▪', '▫', '⚡', '⛓️', '📡', '🛰️'];
    
    effect.className = 'tech-effect';
    const icon = icons[Math.floor(Math.random() * icons.length)];
    effect.innerText = icon;
    
    if (icon === '⚡' || icon === '⛓️' || icon === '📡' || icon === '🛰️') {
        effect.style.color = '#00f3ff'; // Neon Sea Blue
        if (Math.random() > 0.7) effect.classList.add('cyber-glow');
    } else if (icon === '0' || icon === '1') {
        effect.style.color = '#00f3ff'; // Cyber Blue
        effect.style.opacity = '0.3';
    } else {
        effect.style.color = '#f8fafc'; // White
    }
    
    const startLeft = Math.random() * 110 - 5;
    const size = Math.random() * (18 - 8) + 8;
    const duration = Math.random() * (10 - 4) + 4;
    const delay = Math.random() * 5;
    const zIndex = Math.random() > 0.5 ? 60 : 40;
    
    effect.style.left = `${startLeft}%`;
    effect.style.fontFamily = 'monospace';
    effect.style.fontSize = `${size}px`;
    effect.style.animationDuration = `${duration}s`;
    effect.style.animationDelay = `-${delay}s`;
    effect.style.zIndex = zIndex;
    
    container.appendChild(effect);
    
    setTimeout(() => {
        effect.remove();
    }, duration * 1000);
};

// Start effects
setInterval(createDataStreamEffect, 250);

// --- Countdown Timer ---
const startCountdown = () => {
    // Set target date to 7 days from now
    const targetDate = new Date();
    targetDate.setDate(targetDate.getDate() + 7);
    
    const updateTimer = () => {
        const now = new Date().getTime();
        const distance = targetDate.getTime() - now;
        
        if (distance < 0) {
            clearInterval(timerInterval);
            return;
        }
        
        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);
        
        const dEl = document.getElementById('timer-days');
        const hEl = document.getElementById('timer-hours');
        const mEl = document.getElementById('timer-minutes');
        const sEl = document.getElementById('timer-seconds');
        
        if (dEl) dEl.innerText = days.toString().padStart(2, '0');
        if (hEl) hEl.innerText = hours.toString().padStart(2, '0');
        if (mEl) mEl.innerText = minutes.toString().padStart(2, '0');
        if (sEl) sEl.innerText = seconds.toString().padStart(2, '0');
    };
    
    const timerInterval = setInterval(updateTimer, 1000);
    updateTimer();
};

// --- Init ---
document.getElementById('product-search').oninput = (e) => {
    searchQuery = e.target.value;
    renderProducts();
};

// --- Real-time Notifications for Admin ---
const setupRealTimeNotifications = () => {
    // Listen for storage events (orders added in other tabs)
    window.addEventListener('storage', (e) => {
        if (e.key === 'dalat_orders' && currentUser?.role === 'admin') {
            const newOrders = JSON.parse(e.newValue);
            const oldOrders = JSON.parse(e.oldValue || '[]');
            
            if (newOrders.length > oldOrders.length) {
                const latestOrder = newOrders[newOrders.length - 1];
                showToast(`🔔 CÓ ĐƠN HÀNG MỚI từ ${latestOrder.customer.name}!`, 'success');
                // Refresh local 'orders' variable
                orders = newOrders;
                renderStats();
            }
        }
    });

    // Listen for custom events (orders added in the same tab)
    window.addEventListener('new-order-placed', (e) => {
        if (currentUser?.role === 'admin') {
            const order = e.detail;
            showToast(`🔔 CÓ ĐƠN HÀNG MỚI từ ${order.customer.name}!`, 'success');
            renderStats();
        }
    });
};

updateAuthUI();
updateCartCount();
renderCart();
renderFilters();
renderProducts();
startCountdown();
renderAdminProducts();
setupRealTimeNotifications();

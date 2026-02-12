// ===== CONSTANTS =====
const ADMIN_EMAIL = 'admin@shophub.com';
const ADMIN_DEFAULT_PASSWORD = 'Admin123!@#';

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', function() {
    initializeSystem();
    loadProducts();
    checkUserStatus();
});

function initializeSystem() {
    if (!localStorage.getItem('adminAccount')) {
        const adminData = {
            email: ADMIN_EMAIL,
            password: ADMIN_DEFAULT_PASSWORD,
            role: 'admin'
        };
        localStorage.setItem('adminAccount', JSON.stringify(adminData));
        console.log('✅ Admin account initialized');
        console.log('Email:', ADMIN_EMAIL);
        console.log('Password:', ADMIN_DEFAULT_PASSWORD);
    }
}

function checkUserStatus() {
    const user = JSON.parse(localStorage.getItem('currentUser'));
    if (user) {
        document.getElementById('loginNav').style.display = 'none';
        document.getElementById('registerNav').style.display = 'none';
        if (user.role === 'admin') {
            document.getElementById('adminNavLink').style.display = 'block';
        } else if (user.role === 'seller') {
            document.getElementById('sellerNavLink').style.display = 'block';
        }
        document.getElementById('logoutNavLink').style.display = 'block';
    }
}

// ===== MODAL MANAGEMENT =====
function openModal(modalId) {
    document.getElementById(modalId).classList.add('active');
}

function openLoginModal() {
    openModal('loginModal');
    switchLoginTab('seller');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

window.onclick = function(event) {
    if (event.target.classList.contains('modal')) {
        event.target.classList.remove('active');
    }
}

// ===== NAVIGATION =====
function toggleMobileMenu() {
    document.getElementById('navMenu').classList.toggle('active');
}

function scrollToHome() {
    closeAllPages();
    document.getElementById('home').style.display = 'block';
    document.getElementById('products').style.display = 'block';
    document.getElementById('contact').style.display = 'block';
    document.getElementById('footer').style.display = 'block';
    window.scrollTo(0, 0);
}

function scrollTo(sectionId) {
    const element = document.getElementById(sectionId);
    if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
    }
}

function goToHome() {
    localStorage.removeItem('currentUser');
    location.reload();
}

function goToAdmin() {
    showAdminDashboard();
}

function goToSellerDash() {
    showSellerDashboard();
}

function closeAllPages() {
    document.getElementById('sellerDashboard').style.display = 'none';
    document.getElementById('adminDashboard').style.display = 'none';
}

// ===== LOGIN FUNCTIONS =====
function switchLoginTab(tabName) {
    document.querySelectorAll('.login-form').forEach(form => form.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    
    if (tabName === 'seller') {
        document.getElementById('sellerLoginForm').classList.add('active');
        event.target.classList.add('active');
    } else if (tabName === 'admin') {
        document.getElementById('adminLoginForm').classList.add('active');
        event.target.classList.add('active');
    }
}

function handleSellerLogin(event) {
    event.preventDefault();
    const email = document.getElementById('sellerLoginEmail').value;
    const password = document.getElementById('sellerLoginPassword').value;

    const seller = JSON.parse(localStorage.getItem(`seller_${email}`));
    
    if (!seller) {
        alert('❌ Seller account not found!');
        return;
    }

    if (seller.password !== password) {
        alert('❌ Incorrect password!');
        return;
    }

    if (seller.status !== 'approved') {
        alert('⏳ Your account is pending admin approval. Please check back later.');
        return;
    }

    localStorage.setItem('currentUser', JSON.stringify({
        email: seller.email,
        businessName: seller.businessName,
        role: 'seller'
    }));

    alert('✅ Login successful!');
    closeModal('loginModal');
    checkUserStatus();
    showSellerDashboard();
}

function handleAdminLogin(event) {
    event.preventDefault();
    const email = document.getElementById('adminLoginEmail').value.trim();
    const password = document.getElementById('adminLoginPassword').value.trim();

    console.log('Admin login attempt:');
    console.log('Email entered:', email);
    console.log('Password entered:', password);
    console.log('Expected email:', ADMIN_EMAIL);
    console.log('Expected password:', ADMIN_DEFAULT_PASSWORD);

    const admin = JSON.parse(localStorage.getItem('adminAccount'));

    if (!admin) {
        alert('❌ Admin account not found!');
        return;
    }

    if (email !== admin.email) {
        alert('❌ Invalid admin email!\n\nCorrect email: admin@shophub.com');
        return;
    }

    if (password !== admin.password) {
        alert('❌ Incorrect admin password!\n\nCorrect password: Admin123!@#');
        return;
    }

    localStorage.setItem('currentUser', JSON.stringify({
        email: admin.email,
        role: 'admin'
    }));

    alert('✅ Admin login successful!');
    closeModal('loginModal');
    checkUserStatus();
    showAdminDashboard();
}

// ===== REGISTRATION =====
function handleRegister(event) {
    event.preventDefault();
    
    const email = document.getElementById('regEmail').value;
    const password = document.getElementById('regPassword').value;
    const confirmPassword = document.getElementById('regConfirmPassword').value;

    if (password !== confirmPassword) {
        alert('❌ Passwords do not match!');
        return;
    }

    if (JSON.parse(localStorage.getItem(`seller_${email}`))) {
        alert('❌ This email is already registered!');
        return;
    }

    const sellerData = {
        email,
        password,
        fullName: document.getElementById('regFullName').value,
        businessName: document.getElementById('regBusinessName').value,
        phone: document.getElementById('regPhone').value,
        whatsapp: document.getElementById('regWhatsapp').value,
        address: document.getElementById('regAddress').value,
        status: 'pending',
        products: [],
        createdAt: new Date().toISOString()
    };

    localStorage.setItem(`seller_${email}`, JSON.stringify(sellerData));

    alert('✅ Account created successfully!\n\n⏳ Please wait for admin approval.');
    closeModal('registerModal');
    event.target.reset();
}

// ===== LOGOUT =====
function handleLogout() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('currentUser');
        location.reload();
    }
}

function handleAdminLogout() {
    if (confirm('Are you sure you want to logout from Admin Panel?')) {
        localStorage.removeItem('currentUser');
        location.reload();
    }
}

// ===== PRODUCTS MANAGEMENT =====
function loadProducts() {
    const grid = document.getElementById('productsGrid');
    if (!grid) return;

    const allProducts = getAllApprovedProducts();
    displayProducts(allProducts, 'productsGrid');
}

function getAllApprovedProducts() {
    const products = [];
    for (let key in localStorage) {
        if (key.startsWith('seller_')) {
            const seller = JSON.parse(localStorage.getItem(key));
            if (seller.status === 'approved' && seller.products && seller.products.length > 0) {
                seller.products.forEach(product => {
                    products.push({
                        ...product,
                        sellerEmail: seller.email,
                        sellerPhone: seller.phone,
                        sellerWhatsapp: seller.whatsapp,
                        sellerBusinessName: seller.businessName
                    });
                });
            }
        }
    }
    return products;
}

function displayProducts(products, gridId) {
    const grid = document.getElementById(gridId);
    if (!grid) return;

    if (products.length === 0) {
        grid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: #666; padding: 40px;">No products available yet.</p>';
        return;
    }

    grid.innerHTML = products.map(product => `
        <div class="product-card" onclick="openProductDetail('${product.id}', '${product.sellerEmail}')">
            <img src="${product.image}" alt="${product.name}" class="product-image">
            <div class="product-info">
                <div class="product-name">${product.name}</div>
                <div class="product-category">${product.category}</div>
                <div class="product-price">₦${Number(product.price).toLocaleString()}</div>
                <div class="product-seller">📦 By: ${product.sellerBusinessName}</div>
                <div class="seller-contact">
                    <a href="mailto:${product.sellerEmail}" class="email-link" onclick="event.stopPropagation()">📧 Email</a>
                    <a href="https://wa.me/${product.sellerWhatsapp.replace(/\D/g, '')}" target="_blank" class="whatsapp-link" onclick="event.stopPropagation()">💬 Chat</a>
                </div>
            </div>
        </div>
    `).join('');
}

function searchProducts() {
    const searchTerm = document.getElementById('searchBox').value.toLowerCase();
    const products = getAllApprovedProducts();
    const filtered = products.filter(p => 
        p.name.toLowerCase().includes(searchTerm) ||
        p.description.toLowerCase().includes(searchTerm)
    );
    displayProducts(filtered, 'productsGrid');
}

function filterByCategory() {
    const category = document.getElementById('categoryFilter').value;
    const products = getAllApprovedProducts();
    const filtered = category ? products.filter(p => p.category === category) : products;
    displayProducts(filtered, 'productsGrid');
}

function openProductDetail(productId, sellerEmail) {
    const seller = JSON.parse(localStorage.getItem(`seller_${sellerEmail}`));
    const product = seller.products.find(p => p.id === productId);

    if (!product) return;

    const detail = document.getElementById('productDetail');
    const colorsHtml = product.colors ? `
        <div class="product-detail-colors">
            <strong>Available Colors:</strong>
            <div class="color-list">
                ${product.colors.split(',').map(color => `<div class="color-item">${color.trim()}</div>`).join('')}
            </div>
        </div>
    ` : '';

    detail.innerHTML = `
        <div class="product-detail">
            <img src="${product.image}" alt="${product.name}" class="product-detail-image">
            <div class="product-detail-info">
                <h3>${product.name}</h3>
                <div class="product-detail-price">₦${Number(product.price).toLocaleString()}</div>
                <div class="product-detail-category">${product.category}</div>
                
                ${colorsHtml}

                <p><strong>Description:</strong><br>${product.description}</p>

                <div class="product-detail-seller">
                    <h4>${seller.businessName}</h4>
                    <div class="seller-contact-detail">
                        <p><strong>Owner:</strong> ${seller.fullName}</p>
                        <p><strong>Address:</strong> ${seller.address}</p>
                        <p><strong>Phone:</strong> ${seller.phone}</p>
                    </div>
                    <div class="seller-contact-detail">
                        <a href="mailto:${seller.email}" class="btn-primary">📧 Email Seller</a>
                        <a href="https://wa.me/${seller.whatsapp.replace(/\D/g, '')}" target="_blank" class="btn-primary">💬 WhatsApp Seller</a>
                    </div>
                </div>
            </div>
        </div>
    `;

    openModal('productModal');
}

// ===== SELLER DASHBOARD =====
function showSellerDashboard() {
    const user = JSON.parse(localStorage.getItem('currentUser'));
    if (!user || user.role !== 'seller') return;

    closeAllPages();
    document.getElementById('sellerDashboard').style.display = 'block';
    document.getElementById('sellerNameDisplay').textContent = '👤 ' + user.businessName;
    loadSellerProfile();
}

function loadSellerProfile() {
    const user = JSON.parse(localStorage.getItem('currentUser'));
    const seller = JSON.parse(localStorage.getItem(`seller_${user.email}`));

    if (!seller) return;

    document.getElementById('profileBusinessName').textContent = seller.businessName;
    document.getElementById('profileOwnerName').textContent = seller.fullName;
    document.getElementById('profileEmail').textContent = seller.email;
    document.getElementById('profilePhone').textContent = seller.phone;
    document.getElementById('profileWhatsapp').textContent = seller.whatsapp;
    document.getElementById('profileAddress').textContent = seller.address;
    
    const statusBadge = document.getElementById('profileStatus');
    statusBadge.textContent = seller.status.toUpperCase();
    statusBadge.className = `status-badge ${seller.status}`;

    loadSellerProducts();
}

function switchSellerTab(tabName) {
    document.querySelectorAll('#sellerDashboard .dashboard-tab').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('#sellerDashboard .menu-btn').forEach(btn => btn.classList.remove('active'));
    
    document.getElementById(tabName + 'Tab').classList.add('active');
    event.target.classList.add('active');
}

function loadSellerProducts() {
    const user = JSON.parse(localStorage.getItem('currentUser'));
    const seller = JSON.parse(localStorage.getItem(`seller_${user.email}`));
    const grid = document.getElementById('sellerProductsGrid');

    if (!seller.products || seller.products.length === 0) {
        grid.innerHTML = '<p style="grid-column: 1/-1; text-align: center;">No products added yet. Go to "Add Product" to start selling!</p>';
        return;
    }

    grid.innerHTML = seller.products.map(product => `
        <div class="seller-product-card">
            <img src="${product.image}" alt="${product.name}">
            <h4>${product.name}</h4>
            <p class="product-category">${product.category}</p>
            <div class="seller-product-price">₦${Number(product.price).toLocaleString()}</div>
            <div class="seller-product-actions">
                <button class="btn-primary" onclick="editProduct('${product.id}')">Edit</button>
                <button class="btn-danger" onclick="deleteProduct('${product.id}')">Delete</button>
            </div>
        </div>
    `).join('');
}

function previewProductImage() {
    const file = document.getElementById('addProductImage').files[0];
    const preview = document.getElementById('imagePreview');
    
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            preview.src = e.target.result;
            preview.style.display = 'block';
        };
        reader.readAsDataURL(file);
    }
}

function handleAddProduct(event) {
    event.preventDefault();

    const user = JSON.parse(localStorage.getItem('currentUser'));
    const file = document.getElementById('addProductImage').files[0];

    if (!file) {
        alert('Please select an image!');
        return;
    }

    const reader = new FileReader();
    reader.onload = function(e) {
        const product = {
            id: Date.now().toString(),
            name: document.getElementById('addProductName').value,
            price: document.getElementById('addProductPrice').value,
            category: document.getElementById('addProductCategory').value,
            colors: document.getElementById('addProductColors').value,
            description: document.getElementById('addProductDescription').value,
            image: e.target.result,
            addedDate: new Date().toISOString()
        };

        const seller = JSON.parse(localStorage.getItem(`seller_${user.email}`));
        if (!seller.products) seller.products = [];
        seller.products.push(product);

        localStorage.setItem(`seller_${user.email}`, JSON.stringify(seller));

        alert('✅ Product added successfully!');
        event.target.reset();
        document.getElementById('imagePreview').style.display = 'none';
        loadSellerProducts();
    };

    reader.readAsDataURL(file);
}

function deleteProduct(productId) {
    if (confirm('Are you sure you want to delete this product?')) {
        const user = JSON.parse(localStorage.getItem('currentUser'));
        const seller = JSON.parse(localStorage.getItem(`seller_${user.email}`));
        seller.products = seller.products.filter(p => p.id !== productId);
        localStorage.setItem(`seller_${user.email}`, JSON.stringify(seller));
        loadSellerProducts();
        alert('✅ Product deleted!');
    }
}

function editProduct(productId) {
    alert('⚠️ Edit feature coming soon! Please delete and re-add the product.');
}

function clearAllProducts() {
    if (confirm('⚠️ Are you sure? This will delete ALL your products!')) {
        const user = JSON.parse(localStorage.getItem('currentUser'));
        const seller = JSON.parse(localStorage.getItem(`seller_${user.email}`));
        seller.products = [];
        localStorage.setItem(`seller_${user.email}`, JSON.stringify(seller));
        loadSellerProducts();
        alert('✅ All products cleared!');
    }
}

function handleSellerChangePassword(event) {
    event.preventDefault();

    const user = JSON.parse(localStorage.getItem('currentUser'));
    const seller = JSON.parse(localStorage.getItem(`seller_${user.email}`));
    const currentPassword = document.getElementById('currentPassword').value;
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    if (seller.password !== currentPassword) {
        alert('❌ Current password is incorrect!');
        return;
    }

    if (newPassword !== confirmPassword) {
        alert('❌ New passwords do not match!');
        return;
    }

    if (newPassword.length < 6) {
        alert('❌ Password must be at least 6 characters!');
        return;
    }

    seller.password = newPassword;
    localStorage.setItem(`seller_${user.email}`, JSON.stringify(seller));
    alert('✅ Password changed successfully!');
    event.target.reset();
}

function deleteAccount() {
    if (confirm('⚠️ Are you sure? This will permanently delete your account!')) {
        const user = JSON.parse(localStorage.getItem('currentUser'));
        localStorage.removeItem(`seller_${user.email}`);
        localStorage.removeItem('currentUser');
        alert('✅ Account deleted!');
        location.reload();
    }
}

// ===== ADMIN DASHBOARD =====
function showAdminDashboard() {
    const user = JSON.parse(localStorage.getItem('currentUser'));
    if (!user || user.role !== 'admin') {
        alert('❌ Admin access only!');
        return;
    }

    closeAllPages();
    document.getElementById('adminDashboard').style.display = 'block';
    loadAdminDashboard();
}

function loadAdminDashboard() {
    updateAdminStats();
    loadPendingSellers();
    loadApprovedSellers();
    loadAdminProducts();
}

function updateAdminStats() {
    let totalSellers = 0;
    let approvedCount = 0;
    let pendingCount = 0;
    let totalProducts = 0;

    for (let key in localStorage) {
        if (key.startsWith('seller_')) {
            totalSellers++;
            const seller = JSON.parse(localStorage.getItem(key));
            if (seller.status === 'approved') {
                approvedCount++;
                totalProducts += seller.products ? seller.products.length : 0;
            } else if (seller.status === 'pending') {
                pendingCount++;
            }
        }
    }

    document.getElementById('statTotalSellers').textContent = totalSellers;
    document.getElementById('statApprovedSellers').textContent = approvedCount;
    document.getElementById('statPendingSellers').textContent = pendingCount;
    document.getElementById('statTotalProducts').textContent = totalProducts;
}

function switchAdminTab(tabName) {
    document.querySelectorAll('#adminDashboard .dashboard-tab').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('#adminDashboard .menu-btn').forEach(btn => btn.classList.remove('active'));
    
    document.getElementById(tabName + 'Tab').classList.add('active');
    event.target.classList.add('active');
}

function loadPendingSellers() {
    const grid = document.getElementById('pendingSellersGrid');
    const sellers = [];

    for (let key in localStorage) {
        if (key.startsWith('seller_')) {
            const seller = JSON.parse(localStorage.getItem(key));
            if (seller.status === 'pending') {
                sellers.push(seller);
            }
        }
    }

    if (sellers.length === 0) {
        grid.innerHTML = '<p style="grid-column: 1/-1; text-align: center;">No pending applications.</p>';
        return;
    }

    grid.innerHTML = sellers.map(seller => `
        <div class="seller-card">
            <h3>${seller.businessName}</h3>
            <div class="seller-details">
                <p><strong>Owner:</strong> ${seller.fullName}</p>
                <p><strong>Email:</strong> ${seller.email}</p>
                <p><strong>Phone:</strong> ${seller.phone}</p>
                <p><strong>WhatsApp:</strong> ${seller.whatsapp}</p>
                <p><strong>Address:</strong> ${seller.address}</p>
                <p><strong>Applied:</strong> ${new Date(seller.createdAt).toLocaleDateString()}</p>
            </div>
            <div class="seller-card-actions">
                <button class="btn-success" onclick="approveSeller('${seller.email}')">✓ Approve</button>
                <button class="btn-danger" onclick="rejectSeller('${seller.email}')">✗ Reject</button>
            </div>
        </div>
    `).join('');
}

function loadApprovedSellers() {
    const grid = document.getElementById('approvedSellersGrid');
    const sellers = [];

    for (let key in localStorage) {
        if (key.startsWith('seller_')) {
            const seller = JSON.parse(localStorage.getItem(key));
            if (seller.status === 'approved') {
                sellers.push(seller);
            }
        }
    }

    if (sellers.length === 0) {
        grid.innerHTML = '<p style="grid-column: 1/-1; text-align: center;">No approved sellers yet.</p>';
        return;
    }

    grid.innerHTML = sellers.map(seller => `
        <div class="seller-card">
            <h3>${seller.businessName}</h3>
            <p style="color: var(--success-color); font-weight: bold;">✓ Approved</p>
            <div class="seller-details">
                <p><strong>Owner:</strong> ${seller.fullName}</p>
                <p><strong>Email:</strong> ${seller.email}</p>
                <p><strong>Phone:</strong> ${seller.phone}</p>
                <p><strong>Products:</strong> ${seller.products ? seller.products.length : 0}</p>
            </div>
            <div class="seller-card-actions">
                <button class="btn-danger" onclick="suspendSeller('${seller.email}')">Suspend</button>
            </div>
        </div>
    `).join('');
}

function loadAdminProducts() {
    const products = getAllApprovedProducts();
    displayProducts(products, 'adminProductsGrid');
}

function approveSeller(email) {
    const seller = JSON.parse(localStorage.getItem(`seller_${email}`));
    seller.status = 'approved';
    seller.approvedDate = new Date().toISOString();
    localStorage.setItem(`seller_${email}`, JSON.stringify(seller));
    alert('✅ Seller approved successfully!');
    loadAdminDashboard();
}

function rejectSeller(email) {
    if (confirm('Are you sure you want to reject this seller?')) {
        localStorage.removeItem(`seller_${email}`);
        alert('✅ Seller rejected!');
        loadAdminDashboard();
    }
}

function suspendSeller(email) {
    if (confirm('Are you sure you want to suspend this seller?')) {
        const seller = JSON.parse(localStorage.getItem(`seller_${email}`));
        seller.status = 'suspended';
        localStorage.setItem(`seller_${email}`, JSON.stringify(seller));
        alert('✅ Seller suspended!');
        loadAdminDashboard();
    }
}

function adminSearchProducts() {
    const searchTerm = document.getElementById('adminSearchBox').value.toLowerCase();
    const products = getAllApprovedProducts();
    const filtered = products.filter(p => 
        p.name.toLowerCase().includes(searchTerm) ||
        p.description.toLowerCase().includes(searchTerm)
    );
    displayProducts(filtered, 'adminProductsGrid');
}

function adminFilterByCategory() {
    const category = document.getElementById('adminCategoryFilter').value;
    const products = getAllApprovedProducts();
    const filtered = category ? products.filter(p => p.category === category) : products;
    displayProducts(filtered, 'adminProductsGrid');
}

function handleAdminChangePassword(event) {
    event.preventDefault();

    const currentPassword = document.getElementById('adminCurrentPassword').value;
    const newPassword = document.getElementById('adminNewPassword').value;
    const confirmNewPassword = document.getElementById('adminConfirmNewPassword').value;

    const admin = JSON.parse(localStorage.getItem('adminAccount'));

    if (admin.password !== currentPassword) {
        alert('❌ Current password is incorrect!');
        return;
    }

    if (newPassword !== confirmNewPassword) {
        alert('❌ New passwords do not match!');
        return;
    }

    if (newPassword.length < 6) {
        alert('❌ Password must be at least 6 characters!');
        return;
    }

    admin.password = newPassword;
    localStorage.setItem('adminAccount', JSON.stringify(admin));
    alert('✅ Admin password changed successfully!');
    event.target.reset();
}
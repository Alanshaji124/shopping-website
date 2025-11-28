// app.js

// --- Global Utilities & Functions ---

function showToast(message, title = 'Notification') {
    const toastEl = document.getElementById('liveToast');
    if (toastEl) {
        document.getElementById('toastMessage').textContent = message;
        document.getElementById('toastTitle').textContent = title;
        const toast = new bootstrap.Toast(toastEl);
        toast.show();
    }
}

function updateNavbar() {
    const navLinks = document.getElementById('navLinks');
    if (!navLinks) return;

    const loggedInUser = JSON.parse(localStorage.getItem('loggedInUser'));

    let links = `
        <li class="nav-item"><a class="nav-link" href="index.html">Home</a></li>
        <li class="nav-item"><a class="nav-link" href="shop.html">Shop</a></li>
    `;

    if (loggedInUser) {
        if (loggedInUser.role === 'admin') {
            links += `<li class="nav-item"><a class="nav-link" href="add-product.html">Add Product</a></li>`;
        }
        links += `
            <li class="nav-item"><a class="nav-link" href="cart.html"><i class="fas fa-shopping-cart"></i> Cart <span id="cartCount" class="badge bg-danger rounded-pill">0</span></a></li>
            <li class="nav-item"><a class="nav-link btn btn-link text-white" href="#" id="logoutBtn">Logout (${loggedInUser.name})</a></li>
        `;
    } else {
        links += `
            <li class="nav-item"><a class="nav-link" href="login.html">Login</a></li>
            <li class="nav-item"><a class="nav-link" href="register.html">Register</a></li>
        `;
    }

    navLinks.innerHTML = links;

    // Attach Logout Listener
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            localStorage.removeItem('loggedInUser');
            window.location.href = 'login.html';
        });
    }

    updateCartCount();
}

function updateCartCount() {
    const cartCountEl = document.getElementById('cartCount');
    if (cartCountEl) {
        const cart = JSON.parse(localStorage.getItem('cart')) || [];
        const count = cart.reduce((acc, item) => acc + item.quantity, 0);
        cartCountEl.textContent = count;
    }
}

function renderCart() {
    const cartItemsContainer = document.getElementById('cartItemsContainer');
    if (!cartItemsContainer) return;

    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const emptyMsg = document.getElementById('emptyCartMessage');
    const subtotalEl = document.getElementById('cartSubtotal');
    const totalEl = document.getElementById('cartTotal');

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '';
        if (emptyMsg) emptyMsg.classList.remove('d-none');
        if (subtotalEl) subtotalEl.textContent = '$0.00';
        if (totalEl) totalEl.textContent = '$0.00';
    } else {
        if (emptyMsg) emptyMsg.classList.add('d-none');
        let total = 0;

        cartItemsContainer.innerHTML = cart.map(item => {
            const itemTotal = item.price * item.quantity;
            total += itemTotal;
            return `
                <tr>
                    <td>
                        <div class="d-flex align-items-center">
                            <img src="${item.image}" alt="${item.name}" class="img-fluid rounded me-3" style="width: 50px; height: 50px; object-fit: cover;" onerror="this.src='https://dummyimage.com/50x50/dee2e6/6c757d.jpg'">
                            <div>
                                <h6 class="mb-0">${item.name}</h6>
                            </div>
                        </div>
                    </td>
                    <td>$${item.price.toFixed(2)}</td>
                    <td>
                        <input type="number" class="form-control form-control-sm" value="${item.quantity}" min="1" style="width: 70px;" onchange="updateCartQuantity(${item.id}, this.value)">
                    </td>
                    <td>$${itemTotal.toFixed(2)}</td>
                    <td>
                        <button class="btn btn-sm btn-outline-danger" onclick="removeFromCart(${item.id})"><i class="fas fa-trash"></i></button>
                    </td>
                </tr>
            `;
        }).join('');

        if (subtotalEl) subtotalEl.textContent = `$${total.toFixed(2)}`;
        if (totalEl) totalEl.textContent = `$${total.toFixed(2)}`;
    }
}

// --- Global Actions (HTML OnClick/OnChange) ---

function addToCart(productId) {
    const products = JSON.parse(localStorage.getItem('products')) || [];
    const product = products.find(p => p.id === productId);

    if (product) {
        const cart = JSON.parse(localStorage.getItem('cart')) || [];
        const existingItem = cart.find(item => item.id === productId);

        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({ ...product, quantity: 1 });
        }

        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartCount();
        showToast('Added to cart!', 'Success');
    }
}

function updateCartQuantity(productId, quantity) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    const item = cart.find(i => i.id === productId);
    if (item) {
        item.quantity = parseInt(quantity);
        if (item.quantity < 1) item.quantity = 1;
        localStorage.setItem('cart', JSON.stringify(cart));
        renderCart();
        updateCartCount();
    }
}

function removeFromCart(productId) {
    if (confirm('Remove this item from cart?')) {
        let cart = JSON.parse(localStorage.getItem('cart')) || [];
        cart = cart.filter(i => i.id !== productId);
        localStorage.setItem('cart', JSON.stringify(cart));
        renderCart();
        updateCartCount();
    }
}

function deleteProduct(productId) {
    if (confirm('Are you sure you want to delete this product?')) {
        let products = JSON.parse(localStorage.getItem('products')) || [];
        products = products.filter(p => p.id !== productId);
        localStorage.setItem('products', JSON.stringify(products));
        window.location.reload();
    }
}

function editProduct(productId) {
    window.location.href = `edit-product.html?id=${productId}`;
}

// --- Initialization ---

document.addEventListener('DOMContentLoaded', () => {
    updateNavbar();
    renderCart();

    // Register Form
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('regName').value;
            const email = document.getElementById('regEmail').value;
            const password = document.getElementById('regPassword').value;
            const confirmPassword = document.getElementById('regConfirmPassword').value;

            if (password.length < 6) {
                showToast('Password must be at least 6 characters long.', 'Error');
                return;
            }
            if (password !== confirmPassword) {
                showToast('Passwords do not match.', 'Error');
                return;
            }

            const users = JSON.parse(localStorage.getItem('users')) || [];
            if (users.some(u => u.email === email)) {
                showToast('Email already registered.', 'Error');
                return;
            }

            users.push({ id: Date.now(), name, email, password });
            localStorage.setItem('users', JSON.stringify(users));

            showToast('Registration successful! Redirecting...', 'Success');
            setTimeout(() => window.location.href = 'login.html', 1500);
        });
    }

    // Login Form
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('loginEmail').value;
            const password = document.getElementById('loginPassword').value;

            if (email === 'admin@gmail.com' && password === 'admin123') {
                localStorage.setItem('loggedInUser', JSON.stringify({ email, role: 'admin', name: 'Admin' }));
                showToast('Login successful!', 'Success');
                setTimeout(() => window.location.href = 'index.html', 1000);
                return;
            }

            const users = JSON.parse(localStorage.getItem('users')) || [];
            const user = users.find(u => u.email === email && u.password === password);

            if (user) {
                localStorage.setItem('loggedInUser', JSON.stringify({ ...user, role: 'user' }));
                showToast('Login successful!', 'Success');
                setTimeout(() => window.location.href = 'index.html', 1000);
            } else {
                showToast('Invalid credentials.', 'Error');
            }
        });
    }

    // Add Product Form
    const addProductForm = document.getElementById('addProductForm');
    if (addProductForm) {
        const loggedInUser = JSON.parse(localStorage.getItem('loggedInUser'));
        if (!loggedInUser || loggedInUser.role !== 'admin') {
            window.location.href = 'index.html';
        } else {
            addProductForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const name = document.getElementById('prodName').value;
                const price = document.getElementById('prodPrice').value;
                const description = document.getElementById('prodDesc').value;
                const image = document.getElementById('prodImage').value;

                const products = JSON.parse(localStorage.getItem('products')) || [];
                products.push({
                    id: Date.now(),
                    name,
                    price: parseFloat(price),
                    description,
                    image
                });
                localStorage.setItem('products', JSON.stringify(products));

                showToast('Product added!', 'Success');
                setTimeout(() => window.location.href = 'shop.html', 1000);
            });
        }
    }

    // Edit Product Form
    const editProductForm = document.getElementById('editProductForm');
    if (editProductForm) {
        const loggedInUser = JSON.parse(localStorage.getItem('loggedInUser'));
        if (!loggedInUser || loggedInUser.role !== 'admin') {
            window.location.href = 'index.html';
        } else {
            const urlParams = new URLSearchParams(window.location.search);
            const productId = parseInt(urlParams.get('id'));
            const products = JSON.parse(localStorage.getItem('products')) || [];
            const product = products.find(p => p.id === productId);

            if (product) {
                document.getElementById('prodId').value = product.id;
                document.getElementById('editProdName').value = product.name;
                document.getElementById('editProdPrice').value = product.price;
                document.getElementById('editProdDesc').value = product.description;
                document.getElementById('editProdImage').value = product.image;
            } else {
                alert('Product not found!');
                window.location.href = 'shop.html';
            }

            editProductForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const id = parseInt(document.getElementById('prodId').value);
                const name = document.getElementById('editProdName').value;
                const price = document.getElementById('editProdPrice').value;
                const description = document.getElementById('editProdDesc').value;
                const image = document.getElementById('editProdImage').value;

                const index = products.findIndex(p => p.id === id);
                if (index !== -1) {
                    products[index] = { id, name, price: parseFloat(price), description, image };
                    localStorage.setItem('products', JSON.stringify(products));
                    showToast('Product updated!', 'Success');
                    setTimeout(() => window.location.href = 'shop.html', 1000);
                }
            });
        }
    }

    // Shop Page Rendering
    const productsContainer = document.getElementById('productsContainer');
    if (productsContainer) {
        const products = JSON.parse(localStorage.getItem('products')) || [];
        const loggedInUser = JSON.parse(localStorage.getItem('loggedInUser'));
        const isAdmin = loggedInUser && loggedInUser.role === 'admin';

        if (products.length === 0) {
            productsContainer.innerHTML = '<div class="col-12 text-center"><p>No products found.</p></div>';
        } else {
            productsContainer.innerHTML = products.map(product => `
                <div class="col mb-5">
                    <div class="card h-100 shadow-sm">
                        <img class="card-img-top product-card-img" src="${product.image}" alt="${product.name}" onerror="this.src='https://dummyimage.com/450x300/dee2e6/6c757d.jpg'" />
                        <div class="card-body p-4">
                            <div class="text-center">
                                <h5 class="fw-bolder">${product.name}</h5>
                                $${product.price.toFixed(2)}
                                <p class="text-muted small mt-2">${product.description}</p>
                            </div>
                        </div>
                        <div class="card-footer p-4 pt-0 border-top-0 bg-transparent">
                            <div class="text-center d-flex justify-content-center gap-2">
                                <button class="btn btn-outline-dark mt-auto" onclick="addToCart(${product.id})">Add to Cart</button>
                                ${isAdmin ? `
                                    <button class="btn btn-warning mt-auto" onclick="editProduct(${product.id})"><i class="fas fa-edit"></i></button>
                                    <button class="btn btn-danger mt-auto" onclick="deleteProduct(${product.id})"><i class="fas fa-trash"></i></button>
                                ` : ''}
                            </div>
                        </div>
                    </div>
                </div>
            `).join('');
        }
    }

    // Protected Route Check
    const path = window.location.pathname;
    const isAuthPage = path.includes('login.html') || path.includes('register.html');
    if (!isAuthPage) {
        const loggedInUser = JSON.parse(localStorage.getItem('loggedInUser'));
        if (!loggedInUser) {
            if (path.endsWith('/') || path.includes('index.html')) {
                window.location.href = 'login.html';
            }
        }
    }
});

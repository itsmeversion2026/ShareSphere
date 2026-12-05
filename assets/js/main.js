// ShareSphere front-end demo: donations, registration and login using browser LocalStorage.
// NOTE: This is a classroom/demo authentication flow, not secure production authentication.

document.addEventListener('DOMContentLoaded', () => {
    // Create a demo account once, so the login page can be tested immediately.
    let users = JSON.parse(localStorage.getItem('shakesphere_users') || '[]');
    if (!users.some(user => user.email === 'demo@sharesphere.org')) {
        users.push({ name: 'Demo User', email: 'demo@sharesphere.org', password: 'Demo123', role: 'Donor' });
        localStorage.setItem('shakesphere_users', JSON.stringify(users));
    }

    // Initialize default mock donations if not present.
    if (!localStorage.getItem('shakesphere_donations')) {
        const initialDonations = [
            { id: 1, name: 'Canned Food Supplies', donor: 'Riya Shah', category: 'Food', qty: 100, condition: 'New', location: 'City Center', status: 'Verified', image: 'https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=600&q=80' },
            { id: 2, name: 'Engineering Textbooks', donor: 'Aarav Patel', category: 'Books', qty: 25, condition: 'Good', location: 'University Campus', status: 'Verified', image: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=600&q=80' },
            { id: 3, name: 'Winter Jackets', donor: 'Priya Sharma', category: 'Clothing', qty: 40, condition: 'Like New', location: 'District West', status: 'Pending', image: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=600&q=80' },
            { id: 4, name: 'Medical First Aid Kits', donor: 'City Hospital', category: 'Medical', qty: 20, condition: 'New', location: 'Downtown', status: 'Verified', image: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=600&q=80' }
        ];
        localStorage.setItem('shakesphere_donations', JSON.stringify(initialDonations));
    }

    // Registration: save a new demo user in LocalStorage.
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', (event) => {
            event.preventDefault();
            const name = document.getElementById('regName').value.trim();
            const email = document.getElementById('regEmail').value.trim().toLowerCase();
            const password = document.getElementById('regPassword').value;
            const role = document.getElementById('regRole').value;
            const message = document.getElementById('registerMessage');
            const currentUsers = JSON.parse(localStorage.getItem('shakesphere_users') || '[]');

            if (password.length < 6) {
                showAuthMessage(message, 'Password must contain at least 6 characters.', 'danger');
                return;
            }
            if (currentUsers.some(user => user.email.toLowerCase() === email)) {
                showAuthMessage(message, 'An account with this email already exists. Please log in.', 'warning');
                return;
            }

            const newUser = { name, email, password, role };
            currentUsers.push(newUser);
            localStorage.setItem('shakesphere_users', JSON.stringify(currentUsers));
            localStorage.setItem('shakesphere_current_user', JSON.stringify({ name, email, role }));
            showAuthMessage(message, 'Account created successfully! Opening your dashboard…', 'success');
            setTimeout(() => { window.location.href = 'dashboard.html'; }, 700);
        });
    }

    // Login: validate credentials against accounts created on this browser.
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', (event) => {
            event.preventDefault();
            const email = document.getElementById('loginEmail').value.trim().toLowerCase();
            const password = document.getElementById('loginPassword').value;
            const message = document.getElementById('loginMessage');
            const currentUsers = JSON.parse(localStorage.getItem('shakesphere_users') || '[]');
            const matchedUser = currentUsers.find(user => user.email.toLowerCase() === email && user.password === password);

            if (!matchedUser) {
                showAuthMessage(message, 'Email or password is incorrect. Please try again or register for a new account.', 'danger');
                return;
            }

            localStorage.setItem('shakesphere_current_user', JSON.stringify({
                name: matchedUser.name,
                email: matchedUser.email,
                role: matchedUser.role
            }));
            showAuthMessage(message, 'Login successful! Redirecting to your dashboard…', 'success');
            setTimeout(() => { window.location.href = 'dashboard.html'; }, 500);
        });
    }

    // Show the signed-in user's name on the user dashboard.
    const userNameDisplay = document.getElementById('userNameDisplay');
    if (userNameDisplay) {
        const currentUser = JSON.parse(localStorage.getItem('shakesphere_current_user') || 'null');
        if (currentUser && currentUser.name) userNameDisplay.textContent = currentUser.name;
    }

    // Clear the demo session when the user opens the logout page.
    if (window.location.pathname.toLowerCase().endsWith('/logout.html') || window.location.pathname.toLowerCase().endsWith('logout.html')) {
        localStorage.removeItem('shakesphere_current_user');
    }

    // Render Donations on donations.html.
    const donationsGrid = document.getElementById('donationsGrid');
    if (donationsGrid) {
        renderDonations();
        const searchInput = document.getElementById('searchInput');
        const categoryFilter = document.getElementById('categoryFilter');
        const conditionFilter = document.getElementById('conditionFilter');
        const resetFilters = document.getElementById('resetFilters');
        if (searchInput) searchInput.addEventListener('input', renderDonations);
        if (categoryFilter) categoryFilter.addEventListener('change', renderDonations);
        if (conditionFilter) conditionFilter.addEventListener('change', renderDonations);
        if (resetFilters) resetFilters.addEventListener('click', () => {
            searchInput.value = '';
            categoryFilter.value = '';
            conditionFilter.value = '';
            renderDonations();
        });
    }

    // Handle Donation Form Submission.
    const donationForm = document.getElementById('donationForm');
    if (donationForm) {
        const categorySelect = document.getElementById('itemCategory');
        const foodContainer = document.getElementById('foodFieldsContainer');
        if (categorySelect && foodContainer) {
            categorySelect.addEventListener('change', (event) => {
                foodContainer.classList.toggle('d-none', event.target.value !== 'Food');
            });
        }
        donationForm.addEventListener('submit', (event) => {
            event.preventDefault();
            const donations = JSON.parse(localStorage.getItem('shakesphere_donations')) || [];
            const newDonation = {
                id: Date.now(),
                name: document.getElementById('itemDescription').value.substring(0, 30),
                donor: document.getElementById('donorName').value,
                category: document.getElementById('itemCategory').value,
                qty: parseInt(document.getElementById('itemQty').value, 10),
                condition: document.getElementById('itemCondition').value,
                location: document.getElementById('itemLocation').value,
                status: 'Pending',
                image: document.getElementById('itemImage').value || 'https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=600&q=80'
            };
            donations.unshift(newDonation);
            localStorage.setItem('shakesphere_donations', JSON.stringify(donations));
            alert('Donation submitted successfully! Pending admin verification.');
            window.location.href = 'donations.html';
        });
    }

    // Handle Request Form Submission.
    const requestForm = document.getElementById('requestForm');
    if (requestForm) {
        requestForm.addEventListener('submit', (event) => {
            event.preventDefault();
            alert('Request submitted successfully! Our matching team will review your need.');
            window.location.href = 'dashboard.html';
        });
    }
});

function showAuthMessage(element, message, type) {
    if (!element) {
        alert(message);
        return;
    }
    element.className = `alert alert-${type} py-2 small`;
    element.textContent = message;
    element.classList.remove('d-none');
}

function renderDonations() {
    const grid = document.getElementById('donationsGrid');
    if (!grid) return;
    const searchInput = document.getElementById('searchInput');
    const categoryFilter = document.getElementById('categoryFilter');
    const conditionFilter = document.getElementById('conditionFilter');
    const search = searchInput ? searchInput.value.toLowerCase() : '';
    const cat = categoryFilter ? categoryFilter.value : '';
    const cond = conditionFilter ? conditionFilter.value : '';
    const donations = JSON.parse(localStorage.getItem('shakesphere_donations')) || [];
    const filtered = donations.filter(d => {
        const matchesSearch = d.name.toLowerCase().includes(search) || d.donor.toLowerCase().includes(search);
        return matchesSearch && (!cat || d.category === cat) && (!cond || d.condition === cond);
    });

    if (filtered.length === 0) {
        grid.innerHTML = '<div class="col-12 text-center py-5"><h5 class="text-muted">No donations found matching criteria.</h5></div>';
        return;
    }

    grid.innerHTML = filtered.map(d => `
        <div class="col-md-4">
            <div class="card border-0 shadow-sm rounded-4 h-100 overflow-hidden hover-up">
                <img src="${d.image}" class="card-img-top object-fit-cover" style="height: 200px;" alt="${d.name}">
                <div class="card-body p-4 d-flex flex-column">
                    <div class="d-flex justify-content-between align-items-center mb-2">
                        <span class="badge bg-primary-subtle text-primary">${d.category}</span>
                        <span class="badge bg-success-subtle text-success">${d.condition}</span>
                    </div>
                    <h5 class="fw-bold mb-2">${d.name}</h5>
                    <p class="text-muted small mb-2"><i class="bi bi-geo-alt me-1"></i> ${d.location} | Qty: ${d.qty}</p>
                    <p class="text-muted small mb-3">Donor: <strong>${d.donor}</strong></p>
                    <button class="mt-auto btn btn-outline-primary rounded-pill w-100" onclick="alert('Request initiated for ${String(d.name).replace(/'/g, "\\'")}')">Request Item</button>
                </div>
            </div>
        </div>
    `).join('');
}

// 🌍 DEPLOYMENT INSTRUCTION: 
// Replace localhost link with your real live Web Service URL from Render after setting it up.
const BASE_URL = 'http://localhost:5000/api'; 
// Example: const BASE_URL = 'https://my-catalog-api.onrender.com/api';

let adminToken = localStorage.getItem('adminToken') || null;

// Node Selectors (Gracefully missing elements depending on which page is active)
const catalogContainer = document.getElementById('catalogContainer');
const loadCatalogBtn = document.getElementById('loadCatalogBtn');
const loginSection = document.getElementById('loginSection');
const adminDashboard = document.getElementById('adminDashboard');
const loginBtn = document.getElementById('loginBtn');
const logoutBtn = document.getElementById('logoutBtn');
const addItemBtn = document.getElementById('addItemBtn');

const usernameInput = document.getElementById('usernameInput');
const passwordInput = document.getElementById('passwordInput');
const loginError = document.getElementById('loginError');
const adminActionMessage = document.getElementById('adminActionMessage');

// Toggles visible panel controls dynamically inside admin.html
const runAuthViewCheck = () => {
    if (!loginSection || !adminDashboard) return; // Skip if on index.html
    
    if (adminToken) {
        loginSection.classList.add('hidden');
        adminDashboard.classList.remove('hidden');
    } else {
        loginSection.classList.remove('hidden');
        adminDashboard.classList.add('hidden');
    }
};

// Formats catalog data arrays out to UI HTML rows
const renderCatalogUI = (items) => {
    if (!catalogContainer) return;
    catalogContainer.innerHTML = '';
    
    if (items.length === 0) {
        catalogContainer.innerHTML = '<p style="color:#999; text-align:center;">Catalog inventory is empty.</p>';
        return;
    }
    
    items.forEach(item => {
        const row = document.createElement('div');
        row.className = 'item-row';
        row.innerHTML = `<strong>${item.name}</strong> <span>₹${item.price}</span>`;
        catalogContainer.appendChild(row);
    });
};

// 1. GET Request
const fetchCatalogData = async () => {
    try {
        const response = await fetch(`${BASE_URL}/catalog`);
        const data = await response.json();
        renderCatalogUI(data);
    } catch (err) {
        console.error("Network issue connecting to server:", err);
    }
};

// 2. Auth Login Request
if (loginBtn) {
    loginBtn.addEventListener('click', async () => {
        loginError.textContent = '';
        try {
            const response = await fetch(`${BASE_URL}/admin/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    username: usernameInput.value,
                    password: passwordInput.value
                })
            });
            const data = await response.json();

            if (response.ok && data.success) {
                adminToken = data.token;
                localStorage.setItem('adminToken', adminToken);
                runAuthViewCheck();
            } else {
                loginError.textContent = data.error || "Bad credentials.";
            }
        } catch (err) {
            loginError.textContent = "Server down or unreachable.";
        }
    });
}

// 3. POST Request (Admin Protected)
if (addItemBtn) {
    addItemBtn.addEventListener('click', async () => {
        adminActionMessage.className = '';
        adminActionMessage.textContent = '';

        const name = document.getElementById('prodName').value;
        const price = document.getElementById('prodPrice').value;

        try {
            const response = await fetch(`${BASE_URL}/catalog`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': adminToken
                },
                body: JSON.stringify({ name, price })
            });
            const data = await response.json();

            if (response.ok && data.success) {
                adminActionMessage.className = 'success';
                adminActionMessage.textContent = "Item pushed successfully!";
                document.getElementById('prodName').value = '';
                document.getElementById('prodPrice').value = '';
            } else {
                adminActionMessage.className = 'error';
                adminActionMessage.textContent = data.error || "Unauthorized action attempted.";
            }
        } catch (err) {
            adminActionMessage.className = 'error';
            adminActionMessage.textContent = "Error saving product information.";
        }
    });
}

// 4. Reset Session Action
if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
        adminToken = null;
        localStorage.removeItem('adminToken');
        runAuthViewCheck();
    });
}

// Active startup hooks
if (loadCatalogBtn) loadCatalogBtn.addEventListener('click', fetchCatalogData);
window.addEventListener('DOMContentLoaded', () => {
    fetchCatalogData();
    runAuthViewCheck();
});
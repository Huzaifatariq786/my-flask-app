document.addEventListener('DOMContentLoaded', () => {
    initUI();
    initTheme();
    setupNavigation();
});

function initUI() {
    document.getElementById('current-date').textContent = new Date().toLocaleDateString();
    
    // Global Search
    const searchInput = document.getElementById('global-search');
    searchInput.addEventListener('input', debounce(() => {
        state.search = searchInput.value;
        state.page = 1;
        loadProducts();
    }, 500));

    // Page Size
    document.getElementById('page-size-select').addEventListener('change', (e) => {
        state.limit = parseInt(e.target.value);
        state.page = 1;
        loadProducts();
    });

    // Modals
    const modal = document.getElementById('product-modal');
    document.querySelectorAll('.close-btn').forEach(btn => {
        btn.onclick = () => modal.style.display = 'none';
    });
    window.onclick = (event) => {
        if (event.target == modal) modal.style.display = 'none';
    };

    // Image Upload trigger
    const previewDiv = document.getElementById('image-preview');
    const imageInput = document.getElementById('product_image');
    if (previewDiv && imageInput) {
        previewDiv.onclick = () => imageInput.click();
    }
}

function setupNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('.content-section');

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const target = link.getAttribute('data-target');

            if (target === 'add-product') {
                showAddProductModal();
                return;
            }

            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');

            sections.forEach(s => s.classList.remove('active'));
            document.getElementById(target).classList.add('active');

            if (target === 'dashboard') loadStats();
            if (target === 'products') loadProducts();
        });
    });
}

function initTheme() {
    const themeToggle = document.getElementById('theme-toggle');
    const icon = themeToggle.querySelector('i');
    const savedTheme = localStorage.getItem('theme') || 'light';

    applyTheme(savedTheme);

    themeToggle.onclick = () => {
        const currentTheme = document.body.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        applyTheme(currentTheme);
        localStorage.setItem('theme', currentTheme);
    };

    function applyTheme(theme) {
        document.body.setAttribute('data-theme', theme);
        icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
    }
}

function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i>
        <span>${message}</span>
    `;
    container.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 500);
    }, 3000);
}

function showLoader(show) {
    document.getElementById('loader').style.display = show ? 'flex' : 'none';
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

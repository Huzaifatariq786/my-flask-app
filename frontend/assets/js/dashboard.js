async function loadStats() {
    try {
        const stats = await api.getStats();
        document.getElementById('stat-total-products').textContent = stats.totalProducts || 0;
        document.getElementById('stat-total-cost').textContent = formatCurrency(stats.totalCost || 0);
        document.getElementById('stat-total-revenue').textContent = formatCurrency(stats.totalRevenue || 0);
        document.getElementById('stat-total-profit').textContent = formatCurrency(stats.totalProfit || 0);
    } catch (err) {
        console.error('Failed to load stats:', err);
    }
}

function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

// Load stats on initial load
document.addEventListener('DOMContentLoaded', loadStats);

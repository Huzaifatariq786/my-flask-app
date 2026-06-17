const API_URL = 'http://localhost:5000/api';

async function fetchData(endpoint, options = {}) {
    const response = await fetch(`${API_URL}${endpoint}`, options);
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Something went wrong');
    }
    return response.json();
}

const api = {
    getProducts: (params) => {
        const query = new URLSearchParams(params).toString();
        return fetchData(`/products?${query}`);
    },
    getProduct: (id) => fetchData(`/products/${id}`),
    createProduct: (formData) => fetchData('/products', {
        method: 'POST',
        body: formData
    }),
    updateProduct: (id, formData) => fetchData(`/products/${id}`, {
        method: 'PUT',
        body: formData
    }),
    deleteProduct: (id) => fetchData(`/products/${id}`, {
        method: 'DELETE'
    }),
    getStats: () => fetchData('/products/stats'),
    exportExcel: () => window.open(`${API_URL}/products/export`, '_blank'),
    importExcel: (formData) => fetchData('/products/import', {
        method: 'POST',
        body: formData
    })
};

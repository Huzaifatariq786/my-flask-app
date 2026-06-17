let state = {
    page: 1,
    limit: 10,
    search: '',
    sortBy: 'created_at',
    order: 'DESC',
    editingId: null
};

async function loadProducts() {
    showLoader(true);
    try {
        const { products, total } = await api.getProducts(state);
        renderProducts(products);
        renderPagination(total);
    } catch (err) {
        showToast(err.message, 'error');
    } finally {
        showLoader(false);
    }
}

function renderProducts(products) {
    const tbody = document.getElementById('products-tbody');
    tbody.innerHTML = '';

    products.forEach(p => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><img src="${p.product_image || 'assets/img/placeholder.png'}" class="product-thumb" onerror="this.src='https://via.placeholder.com/50'"></td>
            <td>${p.item_id}</td>
            <td>${p.item_name}</td>
            <td>${formatCurrency(p.sell_price)}</td>
            <td>${formatCurrency(p.costing_price)}</td>
            <td class="${p.profit >= 0 ? 'text-success' : 'text-danger'}">${formatCurrency(p.profit)}</td>
            <td>
                <button class="btn-icon" onclick="editProduct('${p.item_id}')"><i class="fas fa-edit"></i></button>
                <button class="btn-icon text-danger" onclick="deleteProduct('${p.item_id}')"><i class="fas fa-trash"></i></button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function renderPagination(total) {
    const totalPages = Math.ceil(total / state.limit);
    const container = document.getElementById('pagination-controls');
    container.innerHTML = '';

    document.getElementById('pagination-info').textContent = 
        `Showing ${(state.page - 1) * state.limit + 1} to ${Math.min(state.page * state.limit, total)} of ${total} entries`;

    for (let i = 1; i <= totalPages; i++) {
        const btn = document.createElement('button');
        btn.textContent = i;
        btn.className = i === state.page ? 'active' : '';
        btn.onclick = () => {
            state.page = i;
            loadProducts();
        };
        container.appendChild(btn);
    }
}

function showAddProductModal() {
    state.editingId = null;
    document.getElementById('modal-title').textContent = 'Add New Product';
    document.getElementById('product-form').reset();
    document.getElementById('item_id').disabled = false;
    document.getElementById('image-preview').innerHTML = '<i class="fas fa-cloud-upload-alt"></i><p>Click to upload image</p>';
    document.getElementById('product-modal').style.display = 'block';
}

async function editProduct(id) {
    try {
        const p = await api.getProduct(id);
        state.editingId = id;
        document.getElementById('modal-title').textContent = 'Edit Product';
        document.getElementById('item_id').value = p.item_id;
        document.getElementById('item_id').disabled = true;
        document.getElementById('item_name').value = p.item_name;
        document.getElementById('sell_price').value = p.sell_price;
        document.getElementById('costing_price').value = p.costing_price;
        document.getElementById('commission').value = p.commission;
        document.getElementById('packaging_price').value = p.packaging_price;
        document.getElementById('other_expenses').value = p.other_expenses;
        
        if (p.product_image) {
            document.getElementById('image-preview').innerHTML = `<img src="${p.product_image}">`;
        }

        document.getElementById('product-modal').style.display = 'block';
    } catch (err) {
        showToast(err.message, 'error');
    }
}

document.getElementById('product-form').onsubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    showLoader(true);
    try {
        if (state.editingId) {
            await api.updateProduct(state.editingId, formData);
            showToast('Product updated successfully');
        } else {
            await api.createProduct(formData);
            showToast('Product added successfully');
        }
        document.getElementById('product-modal').style.display = 'none';
        loadProducts();
        loadStats();
    } catch (err) {
        showToast(err.message, 'error');
    } finally {
        showLoader(false);
    }
};

async function deleteProduct(id) {
    if (confirm('Are you sure you want to delete this product?')) {
        try {
            await api.deleteProduct(id);
            showToast('Product deleted');
            loadProducts();
            loadStats();
        } catch (err) {
            showToast(err.message, 'error');
        }
    }
}

function previewImage(input) {
    const preview = document.getElementById('image-preview');
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        reader.onload = (e) => {
            preview.innerHTML = `<img src="${e.target.result}">`;
        };
        reader.readAsDataURL(input.files[0]);
    }
}

function sortProducts(field) {
    if (state.sortBy === field) {
        state.order = state.order === 'ASC' ? 'DESC' : 'ASC';
    } else {
        state.sortBy = field;
        state.order = 'ASC';
    }
    loadProducts();
}

function exportToExcel() {
    api.exportExcel();
}

async function importFromExcel(input) {
    if (input.files && input.files[0]) {
        const formData = new FormData();
        formData.append('excel_file', input.files[0]);
        showLoader(true);
        try {
            await api.importExcel(formData);
            showToast('Import completed');
            loadProducts();
            loadStats();
        } catch (err) {
            showToast(err.message, 'error');
        } finally {
            showLoader(false);
            input.value = '';
        }
    }
}

// --- Global Helper Functions (Hoisted) ---
async function fetchProducts() {
    const productTableBody = document.getElementById('productTableBody');
    if (!productTableBody) return;
    const res = await fetch('/products');
    const products = await res.json();
    productTableBody.innerHTML = products.map(p => `
        <tr data-id="${p.product_id}">
            <td>${p.product_id}</td>
            <td>${p.product_name}</td>
            <td>${parseFloat(p.price || 0).toFixed(2)}</td>
            <td>${p.image_path ? `<img src="/uploads/${p.image_path}" width="50" alt="Product Image">` : 'No Image'}</td>
            <td>
                <button onclick="editProduct('${p.product_id}', '${p.product_name}', ${p.price})" class="btn btn-link text-warning p-1">Edit</button>
                <button onclick="deleteProduct('${p.product_id}')" class="btn btn-link text-danger p-1">Delete</button>
            </td>
        </tr>
    `).join('');
}
window.fetchProducts = fetchProducts;

function renderBill() {
    const billTableBody = document.getElementById('billTableBody');
    if (!billTableBody) return;
    let billItems = JSON.parse(localStorage.getItem('billItems')) || [];
    
    if (billItems.length === 0) {
        billTableBody.innerHTML = `<tr><td colspan="7" class="text-center text-muted">No items added to bill yet.</td></tr>`;
        calculateTotal();
        return;
    }

    billTableBody.innerHTML = billItems.map((item, index) => `
        <tr>
            <td><img src="/uploads/${item.image_path || ''}" width="40" onerror="this.src='https://via.placeholder.com/40'" class="img-thumbnail"></td>
            <td>${item.product_id}</td>
            <td>${item.product_name}</td>
            <td>${parseFloat(item.price || 0).toFixed(2)}</td>
            <td><input type="number" value="${item.quantity}" min="1" onchange="updateQuantity(${index}, this.value)" class="form-control form-control-sm" style="width: 70px;"></td>
            <td>${(parseFloat(item.price || 0) * item.quantity).toFixed(2)}</td>
            <td><button onclick="removeFromBill(${index})" class="btn btn-danger btn-sm">Remove</button></td>
        </tr>
    `).join('');
    calculateTotal();
}
window.renderBill = renderBill;

function updateQuantity(index, qty) {
    let billItems = JSON.parse(localStorage.getItem('billItems')) || [];
    const parsedQty = parseInt(qty);
    billItems[index].quantity = parsedQty > 0 ? parsedQty : 1;
    localStorage.setItem('billItems', JSON.stringify(billItems));
    renderBill();
}
window.updateQuantity = updateQuantity;

function removeFromBill(index) {
    let billItems = JSON.parse(localStorage.getItem('billItems')) || [];
    billItems.splice(index, 1);
    localStorage.setItem('billItems', JSON.stringify(billItems));
    renderBill();
}
window.removeFromBill = removeFromBill;

function calculateTotal() {
    const subTotalElem = document.getElementById('subTotal');
    const grandTotalElem = document.getElementById('grandTotal');
    const discountInput = document.getElementById('discountInput');
    if (!subTotalElem || !grandTotalElem) return;

    let billItems = JSON.parse(localStorage.getItem('billItems')) || [];
    const subtotal = billItems.reduce((sum, item) => sum + (parseFloat(item.price || 0) * item.quantity), 0);
    const discount = discountInput ? (parseFloat(discountInput.value) || 0) : 0;
    
    subTotalElem.textContent = subtotal.toFixed(2);
    grandTotalElem.textContent = Math.max(0, subtotal - discount).toFixed(2);
}
window.calculateTotal = calculateTotal;

// --- DOM Loaded Setup ---
document.addEventListener('DOMContentLoaded', () => {
    
    // --- 1. Manage Products Section Logic ---
    const productForm = document.getElementById('productForm');
    const productTableBody = document.getElementById('productTableBody');

    if (productTableBody) fetchProducts();

    if (productForm) {
        productForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData();
            formData.append('product_id', document.getElementById('productId').value);
            formData.append('product_name', document.getElementById('productName').value);
            formData.append('price', document.getElementById('productPrice').value);
            formData.append('image', document.getElementById('productImage').files[0]);
            
            const res = await fetch('/products', { method: 'POST', body: formData });
            if (res.ok) {
                alert("Product added successfully!");
                productForm.reset();
                fetchProducts();
            } else {
                alert("Error saving to database.");
            }
        });
    }

    const importForm = document.getElementById('importForm');
    if (importForm) {
        importForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const fileInput = document.getElementById('importFile');
            if (!fileInput.files[0]) {
                alert("Please select a file first.");
                return;
            }
            const formData = new FormData();
            formData.append('file', fileInput.files[0]);
            try {
                const res = await fetch('/import', { method: 'POST', body: formData });
                const result = await res.json();
                if (res.ok) {
                    alert(result.message);
                    importForm.reset();
                    if (typeof fetchProducts === 'function' && productTableBody) fetchProducts();
                } else {
                    alert("Import failed: " + result.error);
                }
            } catch (err) {
                alert("Error during import: " + err.message);
            }
        });
    }

    // --- 2. Billing System Logic ---
    const addToBillBtn = document.getElementById('addToBillBtn');
    const billSearch = document.getElementById('billSearch');
    const billTableBody = document.getElementById('billTableBody');

    if (billTableBody) renderBill();

    if (addToBillBtn) {
        addToBillBtn.addEventListener('click', async () => {
            const productId = billSearch ? billSearch.value.trim() : "";
            
            if (!productId) {
                alert("Please enter a Product ID");
                return;
            }

            try {
                const res = await fetch('/products');
                const products = await res.json();
                
                const product = products.find(p => String(p.product_id) === String(productId));

                if (product) {
                    let billItems = JSON.parse(localStorage.getItem('billItems')) || [];
                    const existingItem = billItems.find(item => String(item.product_id) === String(productId));
                    
                    if (existingItem) {
                        existingItem.quantity += 1;
                    } else {
                        billItems.push({...product, quantity: 1});
                    }
                    localStorage.setItem('billItems', JSON.stringify(billItems));
                    if (billSearch) billSearch.value = '';
                    renderBill();
                } else {
                    alert("Product not found in Database!");
                }
            } catch (err) {
                console.error("Error:", err);
                alert("Error fetching products.");
            }
        });
    }

    // --- Inline Product Edit, Update & Delete ---
    window.editProduct = (id, name, price) => {
        const row = document.querySelector(`tr[data-id="${id}"]`);
        if (!row) return;
        row.innerHTML = `
            <td>${id}</td>
            <td><input type="text" id="editName_${id}" value="${name}" class="form-control form-control-sm"></td>
            <td><input type="number" id="editPrice_${id}" value="${price}" class="form-control form-control-sm"></td>
            <td><input type="file" id="editImage_${id}" class="form-control-file"></td>
            <td>
                <button onclick="saveProduct('${id}')" class="btn btn-success btn-sm">Save</button>
                <button onclick="fetchProducts()" class="btn btn-secondary btn-sm">Cancel</button>
            </td>
        `;
    };

    window.saveProduct = async (id) => {
        const formData = new FormData();
        formData.append('product_name', document.getElementById(`editName_${id}`).value);
        formData.append('price', document.getElementById(`editPrice_${id}`).value);
        const imageFile = document.getElementById(`editImage_${id}`).files[0];
        if (imageFile) formData.append('image', imageFile);
        
        const res = await fetch(`/products/${id}`, { method: 'PUT', body: formData });
        if (res.ok) {
            fetchProducts();
        } else {
            alert("Update failed!");
        }
    };

    window.deleteProduct = async (id) => {
        if (confirm("Are you sure you want to delete this product?")) {
            const res = await fetch(`/products/${id}`, { method: 'DELETE' });
            if (res.ok) {
                fetchProducts();
            } else {
                alert("Delete failed!");
            }
        }
    };
});

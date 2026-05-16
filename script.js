document.addEventListener('DOMContentLoaded', () => {


    const darkModeBtn = document.getElementById('darkModeToggle');
    darkModeBtn.addEventListener('click', () => {
        document.body.classList.toggle('dark-mode');
        if (document.body.classList.contains('dark-mode')) {
            darkModeBtn.innerHTML = '<i class="fas fa-sun"></i> Light Mode';
        } else {
            darkModeBtn.innerHTML = '<i class="fas fa-moon"></i> Dark Mode';
        }
    });
    const customerFields = ['custName', 'custAddress', 'custContact'];

    function validateField(inputElement) {
        if (inputElement.value.trim() === '') {
            inputElement.classList.remove('is-valid');
            inputElement.classList.add('is-invalid');
            return false;
        } else {
            inputElement.classList.remove('is-invalid');
            inputElement.classList.add('is-valid');
            return true;
        }
    }

    customerFields.forEach(id => {
        document.getElementById(id).addEventListener('input', function() {
            validateField(this);
        });
    });


    const itemsBody = document.getElementById('itemsBody');

    document.getElementById('addItemBtn').addEventListener('click', () => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><input type="text" class="form-control item-name"></td>
            <td><input type="number" class="form-control item-qty" value="1" min="1"></td>
            <td><input type="number" class="form-control item-price" value="0.00" step="0.01"></td>
            <td><input type="number" class="form-control item-tax" value="0.00" step="0.01"></td>
            <td><button class="btn btn-danger btn-sm delete-row"><i class="fas fa-trash"></i></button></td>
        `;
        itemsBody.appendChild(row);
    });

    itemsBody.addEventListener('click', (e) => {
        const deleteBtn = e.target.closest('.delete-row');
        if (deleteBtn) {
            const rows = itemsBody.querySelectorAll('tr');
            if (rows.length > 1) {
                deleteBtn.closest('tr').remove();
            } else {
                alert("At least one item is required.");
            }
        }
    });


    document.getElementById('calculateBtn').addEventListener('click', () => {
        let isFormValid = true;
        customerFields.forEach(id => {
            if (!validateField(document.getElementById(id))) isFormValid = false;
        });

        if (!isFormValid) {
            alert("Please fill in all customer details.");
            return;
        }

        const name = document.getElementById('custName').value;
        const address = document.getElementById('custAddress').value;
        const contact = document.getElementById('custContact').value;

        let subtotal = 0;
        let totalTax = 0;
        let itemsHtml = '';

        const rows = document.querySelectorAll('#itemsBody tr');
        rows.forEach(row => {
            const itemName = row.querySelector('.item-name').value || "Unnamed Item";
            const qty = parseFloat(row.querySelector('.item-qty').value) || 0;
            const price = parseFloat(row.querySelector('.item-price').value) || 0;
            const taxRate = parseFloat(row.querySelector('.item-tax').value) || 0;

            const itemSubtotal = qty * price;
            const itemTax = itemSubtotal * (taxRate / 100);
            const lineTotal = itemSubtotal + itemTax;

            subtotal += itemSubtotal;
            totalTax += itemTax;

            itemsHtml += `
                <tr>
                    <td>${itemName}</td>
                    <td>${qty}</td>
                    <td>$${price.toFixed(2)}</td>
                    <td>$${itemSubtotal.toFixed(2)}</td>
                    <td>$${itemTax.toFixed(2)}</td>
                    <td class="fw-bold">$${lineTotal.toFixed(2)}</td>
                </tr>
            `;
        });

        const discountType = document.getElementById('discountType').value;
        const discountValue = parseFloat(document.getElementById('discountValue').value) || 0;
        let discountAmount = 0;

        if (discountType === 'Percentage (%)') {
            discountAmount = (subtotal + totalTax) * (discountValue / 100);
        } else {
            discountAmount = discountValue;
        }

        const grandTotal = (subtotal + totalTax) - discountAmount;

        const previewContainer = document.getElementById('invoicePreviewContainer');
        previewContainer.innerHTML = `
            <div class="p-2">
                <div class="row mb-4">
                    <div class="col-6">
                        <h5 class="text-uppercase text-muted">Customer</h5>
                        <p class="mb-0"><strong>${name}</strong></p>
                        <p class="mb-0 small">${address}</p>
                        <p class="mb-0 small">${contact}</p>
                    </div>
                    <div class="col-6 text-end">
                        <h5 class="text-uppercase text-muted">Date</h5>
                        <p>${new Date().toLocaleDateString()}</p>
                    </div>
                </div>
                
                <div class="table-responsive">
                    <table class="table table-sm">
                        <thead class="table-light">
                            <tr>
                                <th>Item</th>
                                <th>Qty</th>
                                <th>Price</th>
                                <th>Subtotal</th>
                                <th>Tax</th>
                                <th>Total</th>
                            </tr>
                        </thead>
                        <tbody>${itemsHtml}</tbody>
                    </table>
                </div>
                
                <div class="d-flex flex-column align-items-end mt-3">
                    <div style="width: 200px;">
                        <div class="d-flex justify-content-between"><span>Subtotal:</span> <span>$${subtotal.toFixed(2)}</span></div>
                        <div class="d-flex justify-content-between"><span>Total Tax:</span> <span>$${totalTax.toFixed(2)}</span></div>
                        <div class="d-flex justify-content-between text-danger"><span>Discount:</span> <span>-$${discountAmount.toFixed(2)}</span></div>
                        <hr>
                        <div class="d-flex justify-content-between fw-bold h5"><span>Grand Total:</span> <span>$${grandTotal.toFixed(2)}</span></div>
                    </div>
                </div>
            </div>
        `;
    });


    async function loadApiData() {
        const container = document.getElementById('apiDataContainer');
        container.innerHTML = '<div class="text-center"><div class="spinner-border text-warning" role="status"></div></div>';

        try {
            const response = await fetch('https://freetestapi.com/api/v1/products');
            if (!response.ok) throw new Error('API error');
            const data = await response.json();

            if (data && data.length > 0) {
                let html = '<div class="row row-cols-1 row-cols-md-3 g-3">';
                data.slice(0, 6).forEach(product => {
                    html += `
                    <div class="col">
                        <div class="card h-100 shadow-sm border-0 bg-light-custom">
                            <div class="card-body p-3">
                                <h6 class="card-title text-truncate mb-1">${product.name}</h6>
                                <p class="card-text small text-muted mb-2">${product.description.substring(0, 40)}...</p>
                                <div class="d-flex justify-content-between align-items-center">
                                    <span class="fw-bold text-success">$${product.price}</span>
                                    <button class="btn btn-sm btn-outline-warning py-0" onclick="alert('Product info: ${product.name}')">Info</button>
                                </div>
                            </div>
                        </div>
                    </div>`;
                });
                html += '</div>';
                container.innerHTML = html;
            }
        } catch (error) {
            container.innerHTML = '<p class="text-danger m-0">Could not load market data.</p>';
        }
    }

    document.getElementById('refreshApiBtn').addEventListener('click', loadApiData);
    document.getElementById('refreshDataBtnTop').addEventListener('click', loadApiData);
    loadApiData();

    document.getElementById('submitBtn').addEventListener('click', () => {
        if (confirm("Confirm invoice submission?")) {
            customerFields.forEach(id => {
                const el = document.getElementById(id);
                el.value = '';
                el.classList.remove('is-valid', 'is-invalid');
            });
            itemsBody.innerHTML = `
                <tr>
                    <td><input type="text" class="form-control item-name"></td>
                    <td><input type="number" class="form-control item-qty" value="1" min="1"></td>
                    <td><input type="number" class="form-control item-price" value="0.00" step="0.01"></td>
                    <td><input type="number" class="form-control item-tax" value="0.00" step="0.01"></td>
                    <td><button class="btn btn-danger btn-sm delete-row"><i class="fas fa-trash"></i></button></td>
                </tr>`;
            document.getElementById('discountValue').value = '0';
            document.getElementById('invoicePreviewContainer').innerHTML = '<p class="text-muted text-center mt-5">Enter details and click calculate to see preview.</p>';
            alert('Invoice processed successfully!');
        }
    });
});
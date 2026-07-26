// ============================================================
//  Admin Dashboard Logic — Fetch Orders from Google Sheets
// ============================================================

// Replace this with your Google Apps Script Web App URL
const FETCH_URL = 'https://script.google.com/macros/s/AKfycbxkyIf2qicvX7iWTdj8SWS_Pq_90yK8YBIJT52qRCRyIanutsfSi82uyLR0L9insgYX/exec';

const tbody = document.getElementById('orders-tbody');
const refreshBtn = document.getElementById('refresh-btn');
const loginOverlay = document.getElementById('login-overlay');
const loginError = document.getElementById('login-error');
const passInput = document.getElementById('admin-pass');

function getAuthPwd() {
  return sessionStorage.getItem('adminPwd') || '';
}

window.logout = function() {
  sessionStorage.removeItem('adminPwd');
  document.querySelector('.admin-container').style.display = 'none';
  loginOverlay.style.display = 'flex';
  passInput.value = '';
  loginError.style.display = 'none';
  tbody.innerHTML = '';
};

window.checkAuth = async function() {
  const pwd = passInput.value.trim();
  if (!pwd) return;
  
  const loginBtn = document.querySelector('.login-btn');
  const originalBtnText = loginBtn.innerHTML;
  loginBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Verifying...';
  loginBtn.disabled = true;
  loginError.style.display = 'none';
  
  sessionStorage.setItem('adminPwd', pwd);
  const success = await fetchOrders();
  
  loginBtn.innerHTML = originalBtnText;
  loginBtn.disabled = false;
  
  if (success) {
    loginOverlay.style.display = 'none';
    document.querySelector('.admin-container').style.display = 'block';
  } else {
    sessionStorage.removeItem('adminPwd');
    loginError.style.display = 'block';
  }
};

passInput.addEventListener('keypress', function (e) {
  if (e.key === 'Enter') {
    window.checkAuth();
  }
});

function makeSelect(options, selectedValue, orderId, fieldName) {
  let html = `<select class="status-dropdown" onchange="updateStatus('${orderId}', '${fieldName}', this.value, this)">`;
  options.forEach(opt => {
    const isSelected = (opt === selectedValue) ? 'selected' : '';
    html += `<option value="${opt}" ${isSelected}>${opt}</option>`;
  });
  html += `</select>`;
  return html;
}

window.updateStatus = async function(orderId, field, value, selectEl) {
  if (FETCH_URL === 'YOUR_GOOGLE_SCRIPT_URL_HERE') {
    alert("Please configure the Google Script URL first.");
    return;
  }
  
  const originalColor = selectEl.style.backgroundColor;
  selectEl.style.backgroundColor = '#fef08a'; // yellow loading indicator
  selectEl.disabled = true;

  const formData = new FormData();
  formData.append('action', 'update');
  formData.append('Order ID', orderId);
  formData.append('field', field);
  formData.append('value', value);
  formData.append('password', getAuthPwd());

  try {
    const response = await fetch(FETCH_URL, {
      method: 'POST',
      mode: 'no-cors',
      body: formData
    });
    // Assuming success since no-cors doesn't give a reliable status
    selectEl.style.backgroundColor = '#dcfce7'; // green success
  } catch (err) {
    console.error('Update failed', err);
    alert('Failed to update status.');
    selectEl.style.backgroundColor = '#fecaca'; // red error
  } finally {
    selectEl.disabled = false;
    setTimeout(() => {
      selectEl.style.backgroundColor = originalColor;
    }, 2000);
  }
};

window.printBill = function(orderStr) {
  const order = JSON.parse(decodeURIComponent(orderStr));
  
  const printWindow = window.open('', '_blank');
  printWindow.document.write(`
    <html>
      <head>
        <title>Bill - ${order['Order ID']}</title>
        <style>
          body { font-family: sans-serif; padding: 40px; color: #111; max-width: 600px; margin: 0 auto; }
          .header { text-align: center; border-bottom: 2px solid #ccc; padding-bottom: 20px; margin-bottom: 20px; }
          .header h1 { margin: 0; color: #dc2626; font-size: 24px; }
          .header p { margin: 5px 0; color: #555; }
          .details { margin-bottom: 30px; line-height: 1.6; }
          .items { margin-bottom: 30px; padding: 15px; background: #f9f9f9; border-radius: 8px; border: 1px solid #eee; }
          .total { font-size: 20px; font-weight: bold; text-align: right; color: #dc2626; border-top: 2px solid #ccc; padding-top: 15px; }
          .footer { text-align: center; color: #777; font-size: 12px; margin-top: 50px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Siddho's Biryani House</h1>
          <p>Park Street Area, Kolkata | Phone: 8900415759</p>
          <h2 style="margin-top:20px;">TAX INVOICE</h2>
        </div>
        
        <div class="details">
          <strong>Order ID:</strong> ${order['Order ID']}<br>
          <strong>Date:</strong> ${order.Timestamp}<br><br>
          <strong>Customer:</strong> ${order.Name}<br>
          <strong>Phone:</strong> ${order.Phone}<br>
          <strong>Address:</strong> ${order.Address}<br>
          <strong>Payment:</strong> ${order['Payment Status']} (${order['Payment Method']})
        </div>
        
        <div class="items">
          <strong>Items Ordered:</strong><br><br>
          ${order['Order Details'].split(' | ').join('<br><br>')}
        </div>
        
        ${order['Other Notes'] ? `
        <div class="details" style="background:#fff7ed; padding:15px; border-left:4px solid #f97316;">
          <strong>Additional Notes / Partial Payment:</strong><br>
          ${order['Other Notes']}
        </div>
        ` : ''}
        
        <div class="total">
          Total Payable: ${order['Total Amount']}
        </div>
        
        <div class="footer">
          Thank you for ordering with Siddho's Biryani House!<br>
          This is a computer generated invoice.
        </div>
        <script>
          window.onload = function() { window.print(); }
        </script>
      </body>
    </html>
  `);
  printWindow.document.close();
};

function generateSalesReport(data) {
  const dashboardStats = document.getElementById('dashboard-stats');
  if (!data || data.length === 0) {
    dashboardStats.style.display = 'none';
    return;
  }
  
  const todayStr = new Date().toLocaleDateString();
  let todayOrdersCount = 0;
  let todayRevenue = 0;
  let pendingPayments = 0;

  data.forEach(order => {
    // order.Timestamp looks like "7/26/2026, 1:04:37 PM"
    const orderDateStr = order.Timestamp ? order.Timestamp.split(',')[0] : '';
    const amountStr = order['Total Amount'] || '0';
    const amount = parseInt(amountStr.replace(/[^0-9]/g, ''), 10) || 0;
    
    if (orderDateStr === todayStr) {
      todayOrdersCount++;
      todayRevenue += amount;
    }
    
    if (order['Payment Status'] !== 'Received') {
      pendingPayments += amount;
    }
  });

  document.getElementById('stat-orders').innerText = todayOrdersCount;
  document.getElementById('stat-revenue').innerText = '₹' + todayRevenue;
  document.getElementById('stat-pending').innerText = '₹' + pendingPayments;
  dashboardStats.style.display = 'flex';
}

async function fetchOrders() {
  const pwd = getAuthPwd();
  if (!pwd) return false;

  refreshBtn.classList.add('loading');
  tbody.innerHTML = `
    <tr>
      <td colspan="10">
        <div class="status-msg">
          <i class="fa-solid fa-spinner fa-spin" style="color: var(--red);"></i>
          Loading orders from Google Sheets...
        </div>
      </td>
    </tr>
  `;

  if (FETCH_URL === 'YOUR_GOOGLE_SCRIPT_URL_HERE') {
    // Simulate delay and show empty/placeholder state if URL is not set
    setTimeout(() => {
      refreshBtn.classList.remove('loading');
      tbody.innerHTML = `
        <tr>
          <td colspan="10">
            <div class="status-msg">
              <i class="fa-solid fa-triangle-exclamation" style="color: var(--gold-vivid);"></i>
              Please configure your Google Script URL in admin.js to view real orders.
            </div>
          </td>
        </tr>
      `;
    }, 1500);
    return true; // allow bypass for demo
  }

  try {
    const authUrl = FETCH_URL + '?password=' + encodeURIComponent(pwd);
    const response = await fetch(authUrl);
    if (!response.ok) throw new Error('Network response was not ok');
    
    const data = await response.json();
    
    if (data && data.error === "Unauthorized") {
      return false; // Wrong password
    }
    
    if (!data || data.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="10">
            <div class="status-msg">
              <i class="fa-solid fa-box-open" style="color: #cbd5e1;"></i>
              No orders found yet.
            </div>
          </td>
        </tr>
      `;
      return true;
    }

    // Generate End of Day Sales Report
    generateSalesReport(data);

    // Reverse the data to show newest orders first
    const rowsHtml = data.reverse().map(order => {
      const orderId = order['Order ID'] || '-';
      
      const paymentStatusHtml = makeSelect(['Pending', 'Received'], order['Payment Status'] || 'Pending', orderId, 'Payment Status');
      const paymentMethodHtml = makeSelect(['Cash', 'Online', 'Partial'], order['Payment Method'] || 'Cash', orderId, 'Payment Method');
      const packingStatusHtml = makeSelect(['Not Started', 'Packing', 'Packed'], order['Packing Status'] || 'Not Started', orderId, 'Packing Status');
      const deliveryStatusHtml = makeSelect(['Pending', 'Out for Delivery', 'Delivered'], order['Delivery Status'] || 'Pending', orderId, 'Delivery Status');
      
      const orderJsonStr = encodeURIComponent(JSON.stringify(order));
      const otherNotes = order['Other Notes'] || '';

      return `
        <tr>
          <td><strong style="color: var(--red-dk);">${orderId}</strong></td>
          <td style="white-space: nowrap; color: var(--text-muted); font-size: 0.85rem;">
            ${order.Timestamp || '-'}
          </td>
          <td>
            <strong>${order.Name || '-'}</strong><br>
            <a href="tel:${order.Phone}" style="color: var(--red); text-decoration: none; font-size: 0.85rem;">${order.Phone || '-'}</a><br>
            <small style="color: var(--text-muted);">${order.Address || '-'}</small>
          </td>
          <td class="col-details">${order['Order Details'] || '-'}</td>
          <td><span class="badge-price">${order['Total Amount'] || '-'}</span></td>
          <td>${paymentStatusHtml}</td>
          <td>${paymentMethodHtml}</td>
          <td>${packingStatusHtml}</td>
          <td>${deliveryStatusHtml}</td>
          <td>
            <input type="text" class="note-input" value="${otherNotes}" placeholder="Notes..." onblur="updateStatus('${orderId}', 'Other Notes', this.value, this)">
          </td>
          <td>
            <button class="btn-bill" onclick="printBill('${orderJsonStr}')"><i class="fa-solid fa-file-pdf"></i> Bill</button>
          </td>
        </tr>
      `;
    }).join('');

    tbody.innerHTML = rowsHtml;
    return true;

  } catch (error) {
    console.error('Error fetching orders:', error);
    tbody.innerHTML = `
      <tr>
        <td colspan="11">
          <div class="status-msg">
            <i class="fa-solid fa-circle-xmark" style="color: var(--red);"></i>
            Failed to load orders. Make sure the Google Script URL is correct and allows public access.
          </div>
        </td>
      </tr>
    `;
    return true; // It's an error but not necessarily unauthorized, so keep overlay hidden
  } finally {
    refreshBtn.classList.remove('loading');
  }
}

refreshBtn.addEventListener('click', fetchOrders);

// Initial fetch on load
window.addEventListener('DOMContentLoaded', async () => {
  if (getAuthPwd()) {
    const success = await fetchOrders();
    if (success) {
      loginOverlay.style.display = 'none';
      document.querySelector('.admin-container').style.display = 'block';
    }
  }
});

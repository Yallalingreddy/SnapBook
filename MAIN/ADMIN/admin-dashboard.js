const API_URL = 'http://localhost:8080/api';

if (localStorage.getItem('adminLoggedIn') !== 'true') {
  window.location.href = 'admin-login.html';
}

let allBookings = [];
let bookingsChartInstance = null;
let revenueChartInstance = null;

const CHART_COLORS = [
  '#0d7377', '#e76f51', '#2a9d8f', '#e9c46a', '#6366f1', '#ec4899', '#14b8a6'
];

function showBanner(msg, type = 'success') {
  const el = document.getElementById('adminBanner');
  el.textContent = msg;
  el.className = `admin-banner ${type}`;
  el.style.display = 'block';
  setTimeout(() => { el.style.display = 'none'; }, 4000);
}

// Sidebar Navigation
const sectionTitles = {
  overview: 'Overview & Analytics',
  bookings: 'Appointment Bookings',
  users: 'Registered Users',
  services: 'Photography Services'
};

document.querySelectorAll('.nav-item').forEach(btn => {
  btn.addEventListener('click', () => {
    const target = btn.getAttribute('data-section');
    document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    document.querySelectorAll('.dash-section').forEach(s => s.classList.remove('active'));
    document.getElementById(`section-${target}`).classList.add('active');
    document.getElementById('pageHeading').textContent = sectionTitles[target];
  });
});

// Load All Data from Backend
async function loadDashboard() {
  await Promise.all([loadStats(), loadBookings(), loadUsers(), loadServices()]);
}

async function loadStats() {
  try {
    const res = await fetch(`${API_URL}/bookings/stats`);
    if (!res.ok) throw new Error();
    const stats = await res.json();

    document.getElementById('totalBookings').textContent = stats.totalBookings ?? 0;
    document.getElementById('pendingSubtext').textContent = `${stats.pendingBookings ?? 0} pending · ${stats.acceptedBookings ?? 0} accepted`;
    document.getElementById('totalRevenue').textContent = `₹${Number(stats.totalRevenue || 0).toLocaleString('en-IN')}`;
    document.getElementById('avgBookingValue').textContent = `₹${Number(stats.avgBookingValue || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
    document.getElementById('totalUsers').textContent = stats.totalUsers ?? 0;

    renderDoughnutChart('bookingsChart', stats.bookingsByService || {}, 'Bookings', 'bookings');
    renderDoughnutChart('revenueChart', stats.revenueByService || {}, 'Revenue (₹)', 'revenue');
  } catch {
    showBanner('Could not reach backend API on http://localhost:8080. Start Spring Boot first.', 'error');
  }
}

function renderDoughnutChart(canvasId, dataMap, label, type) {
  const ctx = document.getElementById(canvasId).getContext('2d');
  const labels = Object.keys(dataMap);
  const values = Object.values(dataMap);

  if (type === 'bookings' && bookingsChartInstance) bookingsChartInstance.destroy();
  if (type === 'revenue' && revenueChartInstance) revenueChartInstance.destroy();

  const chart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: labels.length ? labels : ['No Data Yet'],
      datasets: [{
        label,
        data: values.length ? values : [1],
        backgroundColor: labels.length ? labels.map((_, i) => CHART_COLORS[i % CHART_COLORS.length]) : ['#e4e4e7'],
        borderColor: '#ffffff',
        borderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '62%',
      plugins: {
        legend: { position: 'right' }
      }
    }
  });

  if (type === 'bookings') bookingsChartInstance = chart;
  else revenueChartInstance = chart;
}

async function loadBookings() {
  const tbody = document.getElementById('adminBookingsTableBody');
  try {
    const res = await fetch(`${API_URL}/bookings`);
    if (!res.ok) throw new Error();
    allBookings = await res.json();
    renderBookingsTable();
  } catch {
    tbody.innerHTML = `<tr><td colspan="8" class="empty-cell">Error loading bookings. Is the Spring Boot backend running?</td></tr>`;
  }
}

function renderBookingsTable() {
  const tbody = document.getElementById('adminBookingsTableBody');
  const query = document.getElementById('bookingSearch').value.trim().toLowerCase();
  const statusFilter = document.getElementById('statusFilter').value;

  const filtered = allBookings.filter(b => {
    const status = b.status || 'Pending';
    const matchesStatus = statusFilter === 'ALL' || status === statusFilter;
    const matchesSearch = !query ||
      (b.userName || '').toLowerCase().includes(query) ||
      (b.userEmail || '').toLowerCase().includes(query) ||
      (b.service || '').toLowerCase().includes(query);
    return matchesStatus && matchesSearch;
  });

  if (!filtered.length) {
    tbody.innerHTML = `<tr><td colspan="8" class="empty-cell">No bookings match the current filter.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map(b => {
    const status = b.status || 'Pending';
    const timeStr = b.time ? String(b.time).substring(0, 5) : '-';
    let actions = '';
    if (status === 'Pending') {
      actions = `
        <button class="btn-sm accept" data-action="accept" data-id="${b.id}">Accept</button>
        <button class="btn-sm warn" data-action="cancel" data-id="${b.id}">Cancel</button>
      `;
    } else if (status === 'Accepted') {
      actions = `
        <button class="btn-sm warn" data-action="cancel" data-id="${b.id}">Cancel</button>
        <button class="btn-sm danger" data-action="delete" data-id="${b.id}">Delete</button>
      `;
    } else {
      actions = `<button class="btn-sm danger" data-action="delete" data-id="${b.id}">Delete</button>`;
    }

    return `
      <tr>
        <td>#${b.id}</td>
        <td><strong>${b.userName || 'N/A'}</strong><br><small class="muted">${b.userEmail || ''}</small></td>
        <td>${b.service}</td>
        <td>${b.date}</td>
        <td>${timeStr}</td>
        <td>₹${Number(b.amount || 0).toLocaleString('en-IN')}</td>
        <td><span class="badge badge-${status.toLowerCase()}">${status}</span></td>
        <td class="action-cell">${actions}</td>
      </tr>
    `;
  }).join('');
}

async function handleBookingAction(id, action) {
  if (action === 'delete' && !confirm(`Permanently delete booking #${id}?`)) return;
  if (action === 'cancel' && !confirm(`Cancel booking #${id} and free its time slot?`)) return;

  const url = action === 'delete'
    ? `${API_URL}/bookings/${id}`
    : `${API_URL}/bookings/${id}/${action}`;
  const method = action === 'delete' ? 'DELETE' : 'POST';

  try {
    const res = await fetch(url, { method });
    if (!res.ok) throw new Error(await res.text());
    showBanner(`Booking #${id} updated (${action}).`, 'success');
    await loadDashboard();
  } catch (err) {
    showBanner(err.message || 'Action failed.', 'error');
  }
}

document.getElementById('adminBookingsTableBody').addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;
  handleBookingAction(btn.getAttribute('data-id'), btn.getAttribute('data-action'));
});

document.getElementById('bookingSearch').addEventListener('input', renderBookingsTable);
document.getElementById('statusFilter').addEventListener('change', renderBookingsTable);

// Registered Users
async function loadUsers() {
  const tbody = document.getElementById('adminUsersTableBody');
  try {
    const res = await fetch(`${API_URL}/users`);
    if (!res.ok) throw new Error();
    const users = await res.json();
    if (!users.length) {
      tbody.innerHTML = `<tr><td colspan="4" class="empty-cell">No users registered yet.</td></tr>`;
      return;
    }
    tbody.innerHTML = users.map(u => `
      <tr>
        <td>#${u.id}</td>
        <td><strong>${u.name}</strong></td>
        <td>${u.email}</td>
        <td>${u.phone || '—'}</td>
      </tr>
    `).join('');
  } catch {
    tbody.innerHTML = `<tr><td colspan="4" class="empty-cell">Could not load users.</td></tr>`;
  }
}

// Services Catalog Management
async function loadServices() {
  const tbody = document.getElementById('adminServicesTableBody');
  try {
    const res = await fetch(`${API_URL}/services?includeInactive=true`);
    if (!res.ok) throw new Error();
    const services = await res.json();
    tbody.innerHTML = services.map(s => `
      <tr>
        <td>#${s.id}</td>
        <td>${s.icon || '📷'} <strong>${s.name}</strong></td>
        <td>${s.description || ''}</td>
        <td>₹${Number(s.price).toLocaleString('en-IN')}</td>
        <td><button class="btn-sm danger" data-delete-svc="${s.id}">Delete</button></td>
      </tr>
    `).join('');
  } catch {
    tbody.innerHTML = `<tr><td colspan="5" class="empty-cell">Could not load services.</td></tr>`;
  }
}

document.getElementById('addServiceForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const payload = {
    name: document.getElementById('svcName').value.trim(),
    price: Number(document.getElementById('svcPrice').value),
    icon: document.getElementById('svcIcon').value.trim() || '📸',
    description: document.getElementById('svcDesc').value.trim()
  };
  try {
    const res = await fetch(`${API_URL}/services`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error(await res.text());
    e.target.reset();
    showBanner('New photography service added.', 'success');
    loadServices();
  } catch (err) {
    showBanner(err.message || 'Could not add service.', 'error');
  }
});

document.getElementById('adminServicesTableBody').addEventListener('click', async (e) => {
  const btn = e.target.closest('button[data-delete-svc]');
  if (!btn) return;
  const id = btn.getAttribute('data-delete-svc');
  if (!confirm('Delete this service?')) return;
  try {
    const res = await fetch(`${API_URL}/services/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error();
    showBanner('Service removed.', 'success');
    loadServices();
  } catch {
    showBanner('Could not delete service.', 'error');
  }
});

document.getElementById('refreshAllBtn').addEventListener('click', loadDashboard);
document.getElementById('logoutBtn').addEventListener('click', () => {
  localStorage.removeItem('adminLoggedIn');
  window.location.href = 'admin-login.html';
});

loadDashboard();
const API_URL = 'http://localhost:8080/api';

const DEFAULT_SLOTS = [
  '09:00', '10:30', '12:00', '13:30', '15:00', '16:30', '18:00'
];

const FALLBACK_SERVICES = [
  { name: 'Wedding Photography', description: 'Capture every precious moment of your special day.', price: 25000, icon: '💑' },
  { name: 'Portrait Sessions', description: 'Professional headshots and personal portraits.', price: 5000, icon: '👤' },
  { name: 'Event Photography', description: 'Corporate events, parties, and celebrations.', price: 8000, icon: '🎉' },
  { name: 'Commercial Shoots', description: 'Product photography and brand marketing materials.', price: 12000, icon: '🏢' },
  { name: 'Maternity & Newborn', description: 'Tender moments of expecting mothers and newborns.', price: 7000, icon: '👶' },
  { name: 'Fashion Photography', description: 'Editorial shoots for models, designers, and brands.', price: 15000, icon: '🎭' }
];

let servicesCatalog = [];
let isLogin = true;

// DOM Elements
const authForm = document.getElementById('authForm');
const authTitle = document.getElementById('auth-title');
const nameGroup = document.getElementById('name-group');
const phoneGroup = document.getElementById('phone-group');
const toggleText = document.getElementById('toggle-text');
const profileSection = document.getElementById('profile');
const profileLink = document.getElementById('profileLink');
const authLink = document.getElementById('authLink');
const logoutBtn = document.getElementById('logoutBtn');
const authSection = document.getElementById('auth');
const profileForm = document.getElementById('profileForm');
const bookingForm = document.getElementById('bookingForm');
const serviceSelect = document.getElementById('service');
const dateInput = document.getElementById('date');
const timeInput = document.getElementById('time');
const slotsGrid = document.getElementById('timeSlotsGrid');
const slotHint = document.getElementById('slotHint');
const priceDisplay = document.getElementById('selectedPriceDisplay');

// Helper: Parse error from JSON or plain text response
async function extractErrorMessage(response, fallback) {
  const text = await response.text();
  try {
    const json = JSON.parse(text);
    return json.message || json.error || fallback;
  } catch {
    return text || fallback;
  }
}

function showFeedback(elementId, message, type) {
  const el = document.getElementById(elementId);
  if (!el) return;
  el.textContent = message;
  el.className = `feedback-banner ${type}`;
  el.style.display = 'block';
}

function hideFeedback(elementId) {
  const el = document.getElementById(elementId);
  if (el) el.style.display = 'none';
}

// Mobile nav toggle
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');
if (menuToggle && navLinks) {
  menuToggle.addEventListener('click', () => navLinks.classList.toggle('open'));
  navLinks.querySelectorAll('a').forEach(a =>
    a.addEventListener('click', () => navLinks.classList.remove('open'))
  );
}

// FIX: Event delegation on #toggle-text so toggle never breaks after innerHTML updates
function updateAuthModeUI() {
  hideFeedback('authFeedback');
  if (isLogin) {
    authTitle.innerText = 'Login to Your Account';
    document.getElementById('auth-btn').innerText = 'Log In';
    toggleText.innerHTML = `Don't have an account? <a href="#" id="toggle-auth">Sign Up</a>`;
    nameGroup.style.display = 'none';
    phoneGroup.style.display = 'none';
  } else {
    authTitle.innerText = 'Create a New Account';
    document.getElementById('auth-btn').innerText = 'Sign Up';
    toggleText.innerHTML = `Already have an account? <a href="#" id="toggle-auth">Log In</a>`;
    nameGroup.style.display = 'block';
    phoneGroup.style.display = 'block';
  }
}

toggleText.addEventListener('click', (e) => {
  if (e.target && e.target.id === 'toggle-auth') {
    e.preventDefault();
    isLogin = !isLogin;
    updateAuthModeUI();
  }
});

// Login & Signup
authForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  hideFeedback('authFeedback');

  const email = document.getElementById('auth-email').value.trim();
  const password = document.getElementById('auth-password').value.trim();

  try {
    if (isLogin) {
      const response = await fetch(`${API_URL}/users/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      if (!response.ok) {
        throw new Error(await extractErrorMessage(response, 'Invalid email or password.'));
      }
      const user = await response.json();
      localStorage.setItem('currentUser', JSON.stringify(user));
      authForm.reset();
      showProfile();
      window.location.hash = '#profile';
    } else {
      const name = document.getElementById('auth-name').value.trim();
      const phone = document.getElementById('auth-phone').value.trim();
      if (!name) {
        showFeedback('authFeedback', 'Please enter your full name.', 'error');
        return;
      }
      const response = await fetch(`${API_URL}/users/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, phone })
      });
      if (!response.ok) {
        throw new Error(await extractErrorMessage(response, 'Could not create account.'));
      }
      authForm.reset();
      isLogin = true;
      updateAuthModeUI();
      showFeedback('authFeedback', 'Account created successfully! Please log in to continue.', 'success');
    }
  } catch (error) {
    showFeedback('authFeedback', error.message || 'Could not connect to backend server.', 'error');
  }
});

// Profile Display
function showProfile() {
  const userString = localStorage.getItem('currentUser');
  if (!userString) return;
  const user = JSON.parse(userString);

  profileSection.style.display = 'block';
  authLink.style.display = 'none';
  profileLink.style.display = 'inline-block';
  authSection.style.display = 'none';

  document.getElementById('profile-name').innerText = user.name || 'User';
  document.getElementById('profile-email').innerText = user.email || '';
  document.getElementById('edit-name').value = user.name || '';
  document.getElementById('edit-phone').value = user.phone || '';
  document.getElementById('edit-profile-pic').value = user.profilePicUrl || '';

  const profilePic = document.getElementById('profile-pic');
  const initialsEl = document.getElementById('profile-initials');
  const initials = (user.name || 'U').split(' ').map(s => s[0]).join('').substring(0, 2).toUpperCase();
  initialsEl.textContent = initials;

  if (user.profilePicUrl) {
    profilePic.src = user.profilePicUrl;
    profilePic.style.display = 'block';
    initialsEl.style.display = 'none';
    profilePic.onerror = () => {
      profilePic.style.display = 'none';
      initialsEl.style.display = 'flex';
    };
  } else {
    profilePic.style.display = 'none';
    initialsEl.style.display = 'flex';
  }

  fetchUserBookings(user.id);
}

logoutBtn.addEventListener('click', () => {
  localStorage.removeItem('currentUser');
  profileSection.style.display = 'none';
  authLink.style.display = 'inline-block';
  profileLink.style.display = 'none';
  authSection.style.display = 'block';
  window.location.hash = '#home';
});

// FIX: Persist profile updates to MySQL via PUT /api/users/{id}
profileForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  hideFeedback('profileFeedback');
  const userString = localStorage.getItem('currentUser');
  if (!userString) return;
  const user = JSON.parse(userString);

  const payload = {
    name: document.getElementById('edit-name').value.trim(),
    phone: document.getElementById('edit-phone').value.trim(),
    profilePicUrl: document.getElementById('edit-profile-pic').value.trim()
  };

  try {
    const response = await fetch(`${API_URL}/users/${user.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!response.ok) {
      throw new Error(await extractErrorMessage(response, 'Failed to update profile.'));
    }
    const updatedUser = await response.json();
    localStorage.setItem('currentUser', JSON.stringify(updatedUser));
    showProfile();
    showFeedback('profileFeedback', 'Profile updated and saved to database!', 'success');
  } catch (error) {
    showFeedback('profileFeedback', error.message, 'error');
  }
});

// Tabs
function showTab(tabName) {
  document.querySelectorAll('.tab-content').forEach(tc => tc.classList.remove('active'));
  const target = document.getElementById(tabName);
  if (target) target.classList.add('active');
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-tab') === tabName);
  });
}

// Services Catalog (from MySQL backend)
async function loadServices() {
  try {
    const res = await fetch(`${API_URL}/services`);
    if (!res.ok) throw new Error('Failed to fetch services');
    const data = await res.json();
    servicesCatalog = data.length ? data : FALLBACK_SERVICES;
  } catch {
    servicesCatalog = FALLBACK_SERVICES;
  }
  renderServices();
}

function renderServices() {
  const grid = document.getElementById('servicesGrid');
  grid.innerHTML = '';
  serviceSelect.innerHTML = '<option value="">-- Choose Service --</option>';

  servicesCatalog.forEach(svc => {
    const card = document.createElement('div');
    card.className = 'service-card';
    card.innerHTML = `
      <div class="service-icon">${svc.icon || '📷'}</div>
      <h3>${svc.name}</h3>
      <p>${svc.description || ''}</p>
      <div class="price">₹${Number(svc.price).toLocaleString('en-IN')}</div>
      <button type="button" class="book-service-btn" data-service="${svc.name}">Book This Service</button>
    `;
    grid.appendChild(card);

    const opt = document.createElement('option');
    opt.value = svc.name;
    opt.textContent = `${svc.name} — ₹${Number(svc.price).toLocaleString('en-IN')}`;
    serviceSelect.appendChild(opt);
  });

  grid.querySelectorAll('.book-service-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      serviceSelect.value = btn.getAttribute('data-service');
      updatePricePreview();
      document.getElementById('booking').scrollIntoView({ behavior: 'smooth' });
    });
  });
}

function getSelectedServicePrice() {
  const selected = servicesCatalog.find(s => s.name === serviceSelect.value);
  return selected ? Number(selected.price) : 0;
}

function updatePricePreview() {
  const price = getSelectedServicePrice();
  priceDisplay.textContent = price > 0 ? `₹${price.toLocaleString('en-IN')}` : '₹0';
}

serviceSelect.addEventListener('change', updatePricePreview);

// Live Appointment Slot Picker
function formatSlotLabel(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${period}`;
}

async function loadSlotsForDate(dateStr) {
  timeInput.value = '';
  if (!dateStr) {
    renderSlotButtons([]);
    slotHint.textContent = '(Choose a date to check live availability)';
    return;
  }

  slotHint.textContent = '(Checking availability...)';
  try {
    const res = await fetch(`${API_URL}/bookings/booked-slots?date=${encodeURIComponent(dateStr)}`);
    if (!res.ok) throw new Error('Could not check slot availability');
    const bookedSlots = await res.json();
    renderSlotButtons(bookedSlots, dateStr);
    const availableCount = DEFAULT_SLOTS.filter(s => !bookedSlots.includes(s)).length;
    slotHint.textContent = `(${availableCount} of ${DEFAULT_SLOTS.length} slots open)`;
  } catch {
    renderSlotButtons([], dateStr);
    slotHint.textContent = '(Could not verify live slots — ensure backend is running)';
  }
}

function renderSlotButtons(bookedSlots, dateStr = '') {
  slotsGrid.innerHTML = '';
  const todayStr = new Date().toISOString().split('T')[0];
  const nowMinutes = new Date().getHours() * 60 + new Date().getMinutes();

  DEFAULT_SLOTS.forEach(slot => {
    const [h, m] = slot.split(':').map(Number);
    const isPastToday = dateStr === todayStr && (h * 60 + m) <= nowMinutes;
    const isBooked = bookedSlots.includes(slot);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'slot-btn';
    btn.textContent = isBooked ? `${formatSlotLabel(slot)} (Booked)` : formatSlotLabel(slot);
    btn.disabled = isBooked || isPastToday || !dateStr;

    btn.addEventListener('click', () => {
      slotsGrid.querySelectorAll('.slot-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      timeInput.value = slot;
    });
    slotsGrid.appendChild(btn);
  });
}

dateInput.addEventListener('change', () => loadSlotsForDate(dateInput.value));

// Submit Booking
bookingForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  hideFeedback('bookingFeedback');

  const userString = localStorage.getItem('currentUser');
  if (!userString) {
    showFeedback('bookingFeedback', 'Please log in first to confirm your booking.', 'error');
    window.location.hash = '#auth';
    return;
  }

  if (!timeInput.value) {
    showFeedback('bookingFeedback', 'Please select an available time slot.', 'error');
    return;
  }

  const user = JSON.parse(userString);
  const bookingRequest = {
    service: serviceSelect.value,
    date: dateInput.value,
    time: timeInput.value,
    tickets: 1,
    amount: getSelectedServicePrice(),
    paymentMethod: document.getElementById('payment-method').value,
    userId: user.id
  };

  const submitBtn = document.getElementById('bookingSubmitBtn');
  submitBtn.disabled = true;
  submitBtn.textContent = 'Confirming...';

  try {
    const response = await fetch(`${API_URL}/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(bookingRequest)
    });
    if (!response.ok) {
      throw new Error(await extractErrorMessage(response, 'Booking failed. Please try again.'));
    }
    const saved = await response.json();
    showFeedback(
      'bookingFeedback',
      `Booking #${saved.id} confirmed for ${saved.service} on ${saved.date} at ${formatSlotLabel(saved.time)} (₹${Number(saved.amount).toLocaleString('en-IN')}). Status: ${saved.status}.`,
      'success'
    );
    const bookedDate = dateInput.value;
    bookingForm.reset();
    timeInput.value = '';
    updatePricePreview();
    dateInput.value = bookedDate;
    await loadSlotsForDate(bookedDate);
    await fetchUserBookings(user.id);
    showTab('bookings');
  } catch (error) {
    showFeedback('bookingFeedback', error.message, 'error');
    if (dateInput.value) loadSlotsForDate(dateInput.value);
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Confirm Booking';
  }
});

// User Bookings History
async function fetchUserBookings(userId) {
  const bookingsList = document.getElementById('bookings-list');
  try {
    const res = await fetch(`${API_URL}/bookings/user/${userId}`);
    if (!res.ok) throw new Error('Failed to load bookings');
    const bookings = await res.json();
    displayBookings(bookings);
  } catch {
    bookingsList.innerHTML = `<p class="empty-message">Could not load bookings. Ensure Spring Boot backend is running on port 8080.</p>`;
  }
}

function displayBookings(bookings) {
  const bookingsList = document.getElementById('bookings-list');
  bookingsList.innerHTML = '';
  if (!bookings.length) {
    bookingsList.innerHTML = '<p class="empty-message">You have no bookings yet.</p>';
    return;
  }

  bookings.forEach(b => {
    const status = b.status || 'Pending';
    const statusClass = `status-${status.toLowerCase()}`;
    const div = document.createElement('div');
    div.className = 'booking-card';
    div.innerHTML = `
      <div class="booking-card-top">
        <h4>${b.service}</h4>
        <span class="status-badge ${statusClass}">${status}</span>
      </div>
      <p><strong>Booking ID:</strong> #${b.id}</p>
      <p><strong>Date & Slot:</strong> ${b.date} at ${formatSlotLabel(String(b.time).substring(0, 5))}</p>
      <p><strong>Amount:</strong> ₹${Number(b.amount || 0).toLocaleString('en-IN')}</p>
      <p><strong>Payment:</strong> ${b.paymentMethod}</p>
    `;
    bookingsList.appendChild(div);
  });
}

document.getElementById('refreshMyBookings').addEventListener('click', () => {
  const userString = localStorage.getItem('currentUser');
  if (userString) fetchUserBookings(JSON.parse(userString).id);
});

// Page Initialization
window.addEventListener('DOMContentLoaded', () => {
  const today = new Date().toISOString().split('T')[0];
  dateInput.min = today;
  dateInput.value = today;
  loadServices();
  loadSlotsForDate(today);
  if (localStorage.getItem('currentUser')) {
    showProfile();
  }
});
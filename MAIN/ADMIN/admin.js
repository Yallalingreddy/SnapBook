document.getElementById('adminLoginForm').addEventListener('submit', function (e) {
  e.preventDefault();
  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value;

  if (username === 'admin' && password === 'admin123') {
    localStorage.setItem('adminLoggedIn', 'true');
    window.location.href = 'admin-dashboard.html';
  } else {
    document.getElementById('loginError').innerText = 'Invalid admin username or password.';
  }
});
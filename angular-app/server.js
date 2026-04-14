/**
 * Placeholder server for the Angular app testbed.
 * Serves /login and /dashboard pages with the data-testid attributes
 * expected by Playwright tests, and exposes minimal /api/* endpoints.
 *
 * TODO: Replace this entire file with the real Angular app once built.
 * The data-testid values below must match the selectors in:
 *   playwright/pages/login.page.ts
 *   playwright/pages/dashboard.page.ts
 */

const express = require('express');
const app = express();
app.use(express.json());

// ---------- In-memory state (dev only) ----------
const VALID_USER = { email: 'testuser@example.com', password: 'TestPass123!', role: 'admin' };
let users = [
  { id: 1, email: 'testuser@example.com', name: 'Test User', role: 'admin', createdAt: '2024-01-01T00:00:00Z' },
  { id: 2, email: 'jane.doe@example.com', name: 'Jane Doe', role: 'user', createdAt: '2024-01-02T00:00:00Z' },
  { id: 3, email: 'bob.smith@example.com', name: 'Bob Smith', role: 'user', createdAt: '2024-01-03T00:00:00Z' },
];
let nextId = 4;

// ---------- API routes ----------
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!email) return res.status(400).json({ errors: [{ field: 'email', message: 'required' }, { field: 'password', message: 'required' }] });
  if (email === VALID_USER.email && password === VALID_USER.password) {
    res.cookie('auth_token', 'mock-jwt-dev', { maxAge: 7 * 24 * 60 * 60 * 1000 });
    return res.json({ token: 'mock-jwt-dev', expiresIn: 3600, user: { email: VALID_USER.email, role: VALID_USER.role } });
  }
  return res.status(401).json({ message: 'Invalid credentials' });
});

app.post('/api/auth/refresh', (req, res) => {
  res.json({ token: 'mock-jwt-refreshed-' + Date.now() });
});

app.get('/api/users', (req, res) => {
  let result = [...users];
  const { page = 1, limit, sort, order = 'asc', search } = req.query;
  if (search) result = result.filter(u => u.name.toLowerCase().includes(search.toLowerCase()) || u.email.includes(search));
  if (sort) result.sort((a, b) => order === 'asc' ? a[sort]?.localeCompare(b[sort]) : b[sort]?.localeCompare(a[sort]));
  if (limit) result = result.slice((page - 1) * +limit, page * +limit);
  res.json(result);
});

app.get('/api/users/:id', (req, res) => {
  const user = users.find(u => u.id === +req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json(user);
});

app.post('/api/users', (req, res) => {
  const { email, name, password, role } = req.body || {};
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRe.test(email)) return res.status(400).json({ message: 'Invalid email' });
  const user = { id: nextId++, email, name, role: role || 'user', createdAt: new Date().toISOString() };
  users.push(user);
  res.status(201).json(user);
});

app.patch('/api/users/:id', (req, res) => {
  const idx = users.findIndex(u => u.id === +req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'User not found' });
  users[idx] = { ...users[idx], ...req.body, updatedAt: new Date().toISOString() };
  res.json(users[idx]);
});

app.delete('/api/users/:id', (req, res) => {
  const idx = users.findIndex(u => u.id === +req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'User not found' });
  users.splice(idx, 1);
  res.status(204).send();
});

app.get('/api/search', (req, res) => {
  const { q = '' } = req.query;
  res.json(users.filter(u => u.name.toLowerCase().includes(q.toLowerCase())));
});

// ---------- UI pages ----------
const loginPage = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Login — Testbed</title>
  <style>
    body { font-family: sans-serif; display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; background: #f0f2f5; }
    .card { background: white; padding: 2rem; border-radius: 8px; width: 360px; box-shadow: 0 2px 8px rgba(0,0,0,.15); }
    input, button { width: 100%; box-sizing: border-box; padding: .6rem; margin-bottom: .8rem; border-radius: 4px; border: 1px solid #ccc; font-size: 1rem; }
    button { background: #1976d2; color: white; border: none; cursor: pointer; }
    .error { color: red; font-size: .9rem; display: none; }
    label { display: flex; align-items: center; gap: .4rem; margin-bottom: .8rem; }
    label input[type=checkbox] { width: auto; }
  </style>
</head>
<body>
  <div class="card">
    <h2>Sign In</h2>
    <input data-testid="username" type="email" placeholder="Email" class="ng-untouched" />
    <input data-testid="password" type="password" placeholder="Password" class="ng-untouched" />
    <label>
      <input data-testid="remember-me" type="checkbox" />
      Remember me
    </label>
    <button data-testid="login-btn">Sign In</button>
    <div data-testid="error-message" class="error"></div>
  </div>
  <script>
    const emailInput = document.querySelector('[data-testid="username"]');
    const passInput  = document.querySelector('[data-testid="password"]');
    const btn        = document.querySelector('[data-testid="login-btn"]');
    const errDiv     = document.querySelector('[data-testid="error-message"]');
    const remember   = document.querySelector('[data-testid="remember-me"]');

    btn.addEventListener('click', async () => {
      // Mark fields as touched for ng-invalid simulation
      [emailInput, passInput].forEach(el => {
        el.classList.remove('ng-untouched');
        el.classList.add('ng-touched');
        if (!el.value) el.classList.add('ng-invalid');
        else el.classList.remove('ng-invalid');
      });

      if (!emailInput.value || !passInput.value) return;

      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailInput.value, password: passInput.value })
      });

      if (res.ok) {
        const data = await res.json();
        const opts = remember.checked ? '; max-age=604800' : '';
        document.cookie = 'auth_token=' + data.token + opts;
        localStorage.setItem('auth_token', data.token);
        window.location.href = '/dashboard';
      } else {
        errDiv.textContent = 'Invalid credentials';
        errDiv.style.display = 'block';
      }
    });
  </script>
</body>
</html>`;

const dashboardPage = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Dashboard — Testbed</title>
  <style>
    body { font-family: sans-serif; margin: 0; background: #f0f2f5; }
    .topbar { background: #1976d2; color: white; padding: .8rem 1.2rem; display: flex; justify-content: space-between; align-items: center; }
    .hamburger { display: none; cursor: pointer; font-size: 1.4rem; }
    @media (max-width: 600px) { .hamburger { display: block; } #sidebar { display: none; } }
    #sidebar { width: 200px; background: white; min-height: calc(100vh - 44px); padding: 1rem; box-shadow: 2px 0 4px rgba(0,0,0,.1); position: fixed; top: 44px; }
    .main { margin-left: 220px; padding: 1.5rem; }
    @media (max-width: 600px) { .main { margin-left: 0; } }
    .stats { display: flex; gap: 1rem; flex-wrap: wrap; margin-bottom: 1.5rem; }
    .stats-card { background: white; border-radius: 8px; padding: 1rem 1.5rem; flex: 1; min-width: 120px; box-shadow: 0 1px 4px rgba(0,0,0,.1); }
    table { width: 100%; border-collapse: collapse; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 1px 4px rgba(0,0,0,.1); }
    th, td { padding: .7rem 1rem; text-align: left; border-bottom: 1px solid #eee; }
    th { background: #f5f5f5; }
    input[type=search] { padding: .5rem; border: 1px solid #ccc; border-radius: 4px; margin-bottom: 1rem; width: 260px; }
    .user-menu { cursor: pointer; }
    #logout-menu { display: none; position: absolute; right: 1rem; top: 44px; background: white; border-radius: 4px; box-shadow: 0 2px 8px rgba(0,0,0,.2); }
    #logout-menu button { display: block; width: 100%; padding: .6rem 1rem; border: none; background: none; cursor: pointer; text-align: left; }
    #logout-menu button:hover { background: #f5f5f5; }
  </style>
</head>
<body>
  <div class="topbar">
    <span data-testid="mobile-menu" class="hamburger">&#9776;</span>
    <span data-testid="welcome-msg">Welcome, Test User</span>
    <div style="position:relative">
      <span data-testid="user-menu" class="user-menu">&#128100; Account &#9660;</span>
      <div id="logout-menu">
        <button data-testid="logout-btn">Logout</button>
      </div>
    </div>
  </div>
  <nav data-testid="sidebar" id="sidebar">
    <p><strong>Navigation</strong></p>
    <p>Dashboard</p>
    <p>Users</p>
    <p>Settings</p>
  </nav>
  <div class="main">
    <div class="stats">
      <div data-testid="stats-card" class="stats-card"><div>Total Users</div><strong id="total">—</strong></div>
      <div data-testid="stats-card" class="stats-card"><div>Active</div><strong>2</strong></div>
      <div data-testid="stats-card" class="stats-card"><div>Admins</div><strong>1</strong></div>
    </div>
    <input data-testid="search-input" type="search" placeholder="Search users…" />
    <table data-testid="data-table">
      <thead><tr><th>Name</th><th>Email</th><th>Role</th></tr></thead>
      <tbody id="tbody"></tbody>
    </table>
  </div>
  <div id="logout-overlay" style="display:none; position:fixed; inset:0;" ></div>

  <script>
    // Redirect to login if not authenticated
    if (!localStorage.getItem('auth_token') && !document.cookie.includes('auth_token')) {
      window.location.href = '/login';
    }

    const searchInput = document.querySelector('[data-testid="search-input"]');
    const tbody = document.getElementById('tbody');
    const totalEl = document.getElementById('total');
    const userMenu = document.querySelector('[data-testid="user-menu"]');
    const logoutMenu = document.getElementById('logout-menu');
    const logoutBtn = document.querySelector('[data-testid="logout-btn"]');
    const hamburger = document.querySelector('[data-testid="mobile-menu"]');
    const sidebar = document.querySelector('[data-testid="sidebar"]');

    async function loadUsers(q) {
      const url = q ? '/api/search?q=' + encodeURIComponent(q) : '/api/users';
      const res = await fetch(url, { headers: { Authorization: 'Bearer ' + localStorage.getItem('auth_token') } });
      const users = await res.json();
      totalEl.textContent = users.length;
      tbody.innerHTML = users.map(u =>
        '<tr><td>' + u.name + '</td><td>' + u.email + '</td><td>' + u.role + '</td></tr>'
      ).join('');
    }

    loadUsers();

    let debounce;
    searchInput.addEventListener('input', () => {
      clearTimeout(debounce);
      debounce = setTimeout(() => loadUsers(searchInput.value), 300);
    });

    userMenu.addEventListener('click', () => {
      logoutMenu.style.display = logoutMenu.style.display === 'block' ? 'none' : 'block';
    });

    logoutBtn.addEventListener('click', () => {
      localStorage.removeItem('auth_token');
      document.cookie = 'auth_token=; max-age=0';
      window.location.href = '/login';
    });

    hamburger.addEventListener('click', () => {
      sidebar.style.display = sidebar.style.display === 'block' ? 'none' : 'block';
    });
  </script>
</body>
</html>`;

app.get('/login', (_, res) => res.send(loginPage));
app.get('/dashboard', (_, res) => res.send(dashboardPage));
app.get('/', (_, res) => res.redirect('/login'));

const PORT = process.env.PORT || 4200;
app.listen(PORT, () => console.log('Testbed app listening on http://localhost:' + PORT));

const express = require('express');
const fs = require('fs');

const app = express();
app.use(express.json());

// Load seed data once; mutations are in-memory only
const seed = JSON.parse(fs.readFileSync('/data/db.json', 'utf8'));
let users = seed.users.map(u => ({ ...u }));
let nextId = Math.max(...users.map(u => u.id)) + 1;

const VALID_EMAIL = 'testuser@example.com';
const VALID_PASS  = 'TestPass123!';
const BASE_TOKEN  = 'mock-jwt-token-dev-abc123';

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email));
}

// ── Auth ────────────────────────────────────────────────────────────────────

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body || {};
  const errors = [];
  if (!email)    errors.push({ field: 'email',    message: 'Email is required' });
  if (!password) errors.push({ field: 'password', message: 'Password is required' });
  if (errors.length) return res.status(400).json({ errors });

  if (email !== VALID_EMAIL || password !== VALID_PASS)
    return res.status(401).json({ message: 'Invalid credentials' });

  res.status(200).json({
    token: BASE_TOKEN,
    expiresIn: 3600,
    user: { email: VALID_EMAIL, role: 'admin' }
  });
});

app.post('/api/auth/refresh', (req, res) => {
  const auth = req.headers['authorization'];
  if (!auth || !auth.startsWith('Bearer '))
    return res.status(401).json({ message: 'No token provided' });

  res.status(200).json({ token: 'mock-jwt-token-refreshed-' + Date.now() });
});

// ── Users ───────────────────────────────────────────────────────────────────

app.get('/api/users', (req, res) => {
  let result = [...users];

  const { sort, order, page, limit } = req.query;

  if (sort) {
    result.sort((a, b) => {
      const cmp = String(a[sort] || '').localeCompare(String(b[sort] || ''));
      return order === 'desc' ? -cmp : cmp;
    });
  }

  if (page && limit) {
    const p = parseInt(page, 10);
    const l = parseInt(limit, 10);
    result = result.slice((p - 1) * l, p * l);
  }

  res.status(200).json(result);
});

app.get('/api/users/:id', (req, res) => {
  const user = users.find(u => u.id === parseInt(req.params.id, 10));
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.status(200).json(user);
});

app.post('/api/users', (req, res) => {
  const { email, name, password } = req.body || {};
  if (!email || !isValidEmail(email))
    return res.status(400).json({ message: 'Invalid email format' });

  const user = {
    id: nextId++,
    email,
    name: name || '',
    role: 'user',
    createdAt: new Date().toISOString()
  };
  users.push(user);
  res.status(201).json(user);
});

app.patch('/api/users/:id', (req, res) => {
  const idx = users.findIndex(u => u.id === parseInt(req.params.id, 10));
  if (idx === -1) return res.status(404).json({ message: 'User not found' });

  users[idx] = { ...users[idx], ...req.body, updatedAt: new Date().toISOString() };
  res.status(200).json(users[idx]);
});

app.delete('/api/users/:id', (req, res) => {
  const idx = users.findIndex(u => u.id === parseInt(req.params.id, 10));
  if (idx === -1) return res.status(404).json({ message: 'User not found' });

  users.splice(idx, 1);
  res.status(204).send();
});

// ── Start ───────────────────────────────────────────────────────────────────

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => console.log(`Mock API running on :${PORT}`));

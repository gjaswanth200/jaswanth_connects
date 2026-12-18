const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const CONTENT = path.join(__dirname, 'data', 'content.json');
const MESSAGES = path.join(__dirname, 'data', 'messages.json');
const ADMIN_KEY = process.env.ADMIN_KEY || 'change-me';

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const read = (file, fallback) => {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); }
  catch { return fallback; }
};

const auth = (req, res, next) =>
  req.get('x-admin-key') === ADMIN_KEY
    ? next()
    : res.status(401).json({ error: 'Wrong admin key' });

// Public: the website reads its content from here
app.get('/api/content', (req, res) => res.json(read(CONTENT, {})));

// Admin: update the website content
app.put('/api/content', auth, (req, res) => {
  fs.writeFileSync(CONTENT, JSON.stringify(req.body, null, 2));
  res.json({ ok: true });
});

// Public: contact form
app.post('/api/contact', (req, res) => {
  const { name, email, message } = req.body || {};
  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Fill in name, email and message' });
  }
  const list = read(MESSAGES, []);
  list.push({ name, email, message, at: new Date().toISOString() });
  fs.writeFileSync(MESSAGES, JSON.stringify(list, null, 2));
  res.json({ ok: true });
});

// Admin: read received messages
app.get('/api/messages', auth, (req, res) => res.json(read(MESSAGES, [])));

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Running at http://localhost:${port}`));

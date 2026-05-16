const express = require('express');
const router = express.Router();
const User = require('../models/User');

// GET login
router.get('/login', (req, res) => {
  if (req.session.user) return res.redirect('/');
  res.render('auth/login', { title: 'Login' });
});

// POST login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ username: username.toLowerCase() });

    if (!user || !(await user.comparePassword(password))) {
      req.flash('error', 'Invalid username or password');
      return res.redirect('/auth/login');
    }

    req.session.user = { id: user._id, username: user.username, displayName: user.displayName || user.username, role: user.role };
    req.flash('success', `Welcome back, ${user.displayName || user.username}!`);
    res.redirect('/');
  } catch (err) {
    req.flash('error', 'Login failed. Please try again.');
    res.redirect('/auth/login');
  }
});

// GET register (first-time setup only)
router.get('/register', async (req, res) => {
  const userCount = await User.countDocuments();
  if (userCount > 0 && !req.session.user) {
    req.flash('error', 'Registration is closed');
    return res.redirect('/auth/login');
  }
  res.render('auth/register', { title: 'Register' });
});

// POST register
router.post('/register', async (req, res) => {
  try {
    const { username, password, displayName } = req.body;
    const existing = await User.findOne({ username: username.toLowerCase() });
    if (existing) {
      req.flash('error', 'Username already taken');
      return res.redirect('/auth/register');
    }
    const user = new User({ username, password, displayName, role: 'admin' });
    await user.save();
    req.session.user = { id: user._id, username: user.username, displayName: user.displayName, role: user.role };
    req.flash('success', 'Account created! Welcome!');
    res.redirect('/');
  } catch (err) {
    req.flash('error', err.message);
    res.redirect('/auth/register');
  }
});

// GET logout
router.get('/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/auth/login');
});

module.exports = router;

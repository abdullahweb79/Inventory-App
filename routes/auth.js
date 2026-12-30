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
    const usernameInput = typeof req.body.username === 'string' ? req.body.username.trim().toLowerCase() : '';
    const password = typeof req.body.password === 'string' ? req.body.password : '';
    if (!usernameInput || !password) {
      req.flash('error', 'Please enter your username and password');
      return res.redirect('/auth/login');
    }
    const user = await User.findOne({ username: usernameInput });

    if (!user || !(await user.comparePassword(password))) {
      req.flash('error', 'Invalid username or password');
      return res.redirect('/auth/login');
    }

    req.session.regenerate((sessionError) => {
      if (sessionError) {
        req.flash('error', 'Login failed. Please try again.');
        return res.redirect('/auth/login');
      }
      req.session.user = { id: user._id, username: user.username, displayName: user.displayName || user.username, role: user.role };
      req.session.save((saveError) => {
        if (saveError) {
          req.flash('error', 'Login failed. Please try again.');
          return res.redirect('/auth/login');
        }
        req.flash('success', `Welcome back, ${user.displayName || user.username}!`);
        res.redirect('/');
      });
    });
  } catch (err) {
    req.flash('error', 'Login failed. Please try again.');
    res.redirect('/auth/login');
  }
});

// GET register (first-time setup only)
router.get('/register', async (req, res) => {
  const userCount = await User.countDocuments();
  if (userCount > 0) {
    req.flash('error', 'Registration is closed');
    return res.redirect('/auth/login');
  }
  res.render('auth/register', { title: 'Register' });
});

// POST register
router.post('/register', async (req, res) => {
  try {
    const userCount = await User.countDocuments();
    if (userCount > 0) {
      req.flash('error', 'Registration is closed');
      return res.redirect('/auth/login');
    }
    const usernameInput = typeof req.body.username === 'string' ? req.body.username.trim().toLowerCase() : '';
    const password = typeof req.body.password === 'string' ? req.body.password : '';
    const displayName = typeof req.body.displayName === 'string' ? req.body.displayName.trim() : '';
    if (!/^[a-z0-9_]{3,30}$/.test(usernameInput) || password.length < 10) {
      req.flash('error', 'Use a 3–30 character username (letters, numbers, underscores) and a password of at least 10 characters.');
      return res.redirect('/auth/register');
    }
    const existing = await User.findOne({ username: usernameInput });
    if (existing) {
      req.flash('error', 'Username already taken');
      return res.redirect('/auth/register');
    }
    const user = new User({ username: usernameInput, password, displayName, role: 'admin' });
    await user.save();
    req.session.regenerate((sessionError) => {
      if (sessionError) return res.redirect('/auth/login');
      req.session.user = { id: user._id, username: user.username, displayName: user.displayName, role: user.role };
      req.session.save((saveError) => {
        if (saveError) return res.redirect('/auth/login');
        req.flash('success', 'Account created! Welcome!');
        res.redirect('/');
      });
    });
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

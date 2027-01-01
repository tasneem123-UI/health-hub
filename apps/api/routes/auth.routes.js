const router = require('express').Router();
const authService = require('../services/auth.service');
const auth = require('../middlewares/auth');
const User = require('../models/User');
const OrganizationMember = require('../models/OrganizationMember');

router.get('/me', auth, async (req, res) => {
  const user = await User.findById(req.user.id).select('-password');
  if (!user) return res.status(401).json({ message: 'User no longer exists' });
  const memberships = await OrganizationMember.find({ userId: req.user.id }).populate(
    'organizationId',
  );
  res.json({ user, memberships });
});

router.post('/register', async (req, res) => {
  try {
    res.status(201).json(await authService.register(req.body));
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    res.json(await authService.login(req.body));
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

module.exports = router;

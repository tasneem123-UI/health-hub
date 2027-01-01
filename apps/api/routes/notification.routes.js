const router = require('express').Router();
const auth = require('../middlewares/auth');
const Notification = require('../models/Notification');

router.get('/my', auth, async (req, res) => {
  const list = await Notification.find({ userId: req.user.id }).sort({ createdAt: -1 });
  res.json(list);
});

module.exports = router;

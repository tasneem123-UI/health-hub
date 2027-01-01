const router = require('express').Router();
const auth = require('../middlewares/auth');
const requireOrgRole = require('../middlewares/requireOrgRole');
const Doctor = require('../models/Doctor');

router.post('/:organizationId/doctors', auth, requireOrgRole('ADMIN'), async (req, res) => {
  try {
    const d = await Doctor.create({ ...req.body, organizationId: req.params.organizationId });
    res.status(201).json(d);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

router.get('/:organizationId/doctors', auth, requireOrgRole(), async (req, res) => {
  const list = await Doctor.find({ organizationId: req.params.organizationId });
  res.json(list);
});

// routes/doctor.routes.js — ضيفي
router.get('/', auth, async (req, res) => {
  try {
    const { specialty, name } = req.query;
    const filter = {};
    if (specialty) filter.specialty = { $regex: specialty, $options: 'i' };
    if (name) filter.name = { $regex: name, $options: 'i' };

    const list = await Doctor.find(filter).sort({ createdAt: -1 });
    res.json(list);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});
module.exports = router;

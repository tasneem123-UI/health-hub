const router = require('express').Router();
const auth = require('../middlewares/auth');
const requireOrgRole = require('../middlewares/requireOrgRole');
const Specialty = require('../models/Specialty');
const Doctor = require('../models/Doctor');

router.get('/:organizationId/specialties', auth, requireOrgRole(), async (req, res) => {
  res.json(await Specialty.find({ organizationId: req.params.organizationId }).sort({ name: 1 }));
});

// POST /api/organizations/:organizationId/specialties (Admin)
router.post('/:organizationId/specialties', auth, requireOrgRole('ADMIN'), async (req, res) => {
  try {
    const s = await Specialty.create({
      ...req.body,
      organizationId: req.params.organizationId,
    });
    res.status(201).json(s);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

// GET /api/specialties (أي مستخدم مسجل)
router.get('/', auth, async (req, res) => {
  try {
    const specialties = await Specialty.distinct('name');
    res.json(specialties);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

module.exports = router;

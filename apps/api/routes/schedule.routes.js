const router = require('express').Router();
const auth = require('../middlewares/auth');
const requireOrgRole = require('../middlewares/requireOrgRole');
const Schedule = require('../models/Schedule');
const Doctor = require('../models/Doctor');

async function validateSlots(req, res, next) {
  const doctor = await Doctor.findOne({
    _id: req.body.doctorId,
    organizationId: req.params.organizationId,
  });
  if (!doctor)
    return res.status(400).json({ message: 'Doctor does not belong to this organization' });
  const slots = req.body.slots || [req.body];
  if (
    !Array.isArray(slots) ||
    !slots.length ||
    slots.length > 100 ||
    slots.some(
      (s) => !(new Date(s.startAt) > new Date()) || !(new Date(s.endAt) > new Date(s.startAt)),
    )
  ) {
    return res.status(400).json({ message: 'Provide 1–100 future slots with endAt after startAt' });
  }
  next();
}

// 1) إضافة Slot واحد
router.post(
  '/:organizationId/schedules',
  auth,
  requireOrgRole('ADMIN', 'DOCTOR'),
  validateSlots,
  async (req, res) => {
    try {
      const s = await Schedule.create({
        doctorId: req.body.doctorId,
        startAt: req.body.startAt,
        endAt: req.body.endAt,
        organizationId: req.params.organizationId,
      });
      res.status(201).json(s);
    } catch (e) {
      res.status(400).json({ message: e.message });
    }
  },
);

// 2) إضافة Slots كثيرة
router.post(
  '/:organizationId/schedules/bulk',
  auth,
  requireOrgRole('ADMIN', 'DOCTOR'),
  validateSlots,
  async (req, res) => {
    try {
      const { doctorId, slots } = req.body;
      if (!doctorId || !Array.isArray(slots) || slots.length === 0)
        return res.status(400).json({ message: 'doctorId and slots[] required' });

      const docs = slots.map((s) => ({
        doctorId,
        organizationId: req.params.organizationId,
        startAt: new Date(s.startAt),
        endAt: new Date(s.endAt),
      }));

      const created = await Schedule.insertMany(docs);
      res.status(201).json(created);
    } catch (e) {
      res.status(400).json({ message: e.message });
    }
  },
);

// 3) الفترات المتاحة (Patient)
router.get('/:organizationId/doctors/:doctorId/available', auth, async (req, res) => {
  const slots = await Schedule.find({
    doctorId: req.params.doctorId,
    organizationId: req.params.organizationId,
    isBooked: false,
    startAt: { $gte: new Date() },
  }).sort({ startAt: 1 });
  res.json(slots);
});

// 4) كل الجدول (Admin/Doctor)
router.get(
  '/:organizationId/doctors/:doctorId/schedules',
  auth,
  requireOrgRole('ADMIN', 'DOCTOR'),
  async (req, res) => {
    const list = await Schedule.find({
      doctorId: req.params.doctorId,
      organizationId: req.params.organizationId,
    }).sort({ startAt: 1 });
    res.json(list);
  },
);

module.exports = router;

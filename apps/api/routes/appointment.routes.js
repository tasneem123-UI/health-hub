const router = require('express').Router();
const auth = require('../middlewares/auth');
const requireOrgRole = require('../middlewares/requireOrgRole');
const apptService = require('../services/appointment.service');
const Appointment = require('../models/Appointment');
const Patient = require('../models/Patient');

router.post('/', auth, async (req, res) => {
  try {
    res.status(201).json(await apptService.bookAppointment(req.user.id, req.body));
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

router.get('/my', auth, async (req, res) => {
  if (req.user.accountType !== 'PATIENT') return res.status(403).json({ message: 'Only patients' });
  const patient = await Patient.findOne({ userId: req.user.id });
  if (!patient) return res.status(404).json({ message: 'Patient not found' });
  const list = await Appointment.find({ patientId: patient._id })
    .populate('doctorId')
    .populate('scheduleId')
    .populate('organizationId')
    .sort({ createdAt: -1 });
  res.json(list);
});

router.get(
  '/organization/:organizationId',
  auth,
  requireOrgRole('ADMIN', 'DOCTOR', 'RECEPTIONIST'),
  async (req, res) => {
    const list = await Appointment.find({ organizationId: req.params.organizationId })
      .populate('doctorId')
      .populate('scheduleId')
      .populate('organizationId')
      .populate({
        path: 'patientId',
        select: 'userId',
        populate: { path: 'userId', select: 'name' },
      })
      .sort({ createdAt: -1 });
    res.json(list);
  },
);

router.patch('/:id/cancel', auth, async (req, res) => {
  try {
    res.json(await apptService.cancelAppointment(req.params.id, req.user.id));
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

router.patch(
  '/:organizationId/:id/status',
  auth,
  requireOrgRole('ADMIN', 'DOCTOR', 'RECEPTIONIST'),
  async (req, res) => {
    try {
      const appt = await apptService.updateStatus(
        req.params.id,
        req.params.organizationId,
        req.body.status,
      );
      res.json(appt);
    } catch (e) {
      res.status(400).json({ message: e.message });
    }
  },
);

module.exports = router;

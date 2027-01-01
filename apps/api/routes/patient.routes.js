const router = require('express').Router();
const auth = require('../middlewares/auth');
const Patient = require('../models/Patient');
const User = require('../models/User');

// GET /api/patients/me
router.get('/me', auth, async (req, res) => {
  try {
    if (req.user.accountType !== 'PATIENT')
      return res.status(403).json({ message: 'Only patients' });

    const patient = await Patient.findOne({ userId: req.user.id }).populate(
      'userId',
      'name email phone accountType',
    );

    if (!patient) return res.status(404).json({ message: 'Patient not found' });

    res.json(patient);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

// PATCH /api/patients/me
router.patch('/me', auth, async (req, res) => {
  try {
    if (req.user.accountType !== 'PATIENT')
      return res.status(403).json({ message: 'Only patients' });

    const { dateOfBirth, gender, address, bloodType } = req.body;

    const patient = await Patient.findOneAndUpdate(
      { userId: req.user.id },
      {
        $set: {
          ...(dateOfBirth !== undefined && { dateOfBirth: dateOfBirth || null }),
          ...(gender !== undefined && { gender: gender || null }),
          ...(address !== undefined && { address }),
          ...(bloodType !== undefined && { bloodType }),
        },
      },
      { returnDocument: 'after', runValidators: true },
    ).populate('userId', 'name email phone accountType');

    if (!patient) return res.status(404).json({ message: 'Patient not found' });

    res.json(patient);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

module.exports = router;

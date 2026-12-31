const router = require("express").Router();
const auth = require("../middlewares/auth");
const requireOrgRole = require("../middlewares/requireOrgRole");
const Schedule = require("../models/Schedule");

// 1) إضافة Slot واحد
router.post(
  "/:organizationId/schedules",
  auth,
  requireOrgRole("ADMIN", "DOCTOR"),
  async (req, res) => {
    try {
      const s = await Schedule.create({
        ...req.body,
        organizationId: req.params.organizationId,
      });
      res.status(201).json(s);
    } catch (e) {
      res.status(400).json({ message: e.message });
    }
  }
);

// 2) إضافة Slots كثيرة
router.post(
  "/:organizationId/schedules/bulk",
  auth,
  requireOrgRole("ADMIN", "DOCTOR"),
  async (req, res) => {
    try {
      const { doctorId, slots } = req.body;
      if (!doctorId || !Array.isArray(slots) || slots.length === 0)
        return res
          .status(400)
          .json({ message: "doctorId and slots[] required" });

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
  }
);

// 3) الفترات المتاحة (Patient)
router.get(
  "/:organizationId/doctors/:doctorId/available",
  auth,
  async (req, res) => {
    const slots = await Schedule.find({
      doctorId: req.params.doctorId,
      organizationId: req.params.organizationId,
      isBooked: false,
      startAt: { $gte: new Date() },
    }).sort({ startAt: 1 });
    res.json(slots);
  }
);

// 4) كل الجدول (Admin/Doctor)
router.get(
  "/:organizationId/doctors/:doctorId/schedules",
  auth,
  requireOrgRole("ADMIN", "DOCTOR"),
  async (req, res) => {
    const list = await Schedule.find({
      doctorId: req.params.doctorId,
      organizationId: req.params.organizationId,
    }).sort({ startAt: 1 });
    res.json(list);
  }
);

module.exports = router;
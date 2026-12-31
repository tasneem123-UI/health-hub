const router = require("express").Router();
const auth = require("../middlewares/auth");
const requireOrgRole = require("../middlewares/requireOrgRole");
const apptService = require("../services/appointment.service");
const Appointment = require("../models/Appointment");
const Patient = require("../models/Patient");

router.post("/", auth, async (req, res) => {
  try { res.status(201).json(await apptService.bookAppointment(req.user.id, req.body)); }
  catch (e) { res.status(400).json({ message: e.message }); }
});

router.get("/my", auth, async (req, res) => {
  const patient = await Patient.findOne({ userId: req.user.id });
  const list = await Appointment.find({ patientId: patient._id }).sort({ createdAt: -1 });
  res.json(list);
});

router.patch("/:id/cancel", auth, async (req, res) => {
  try { res.json(await apptService.cancelAppointment(req.params.id, req.user.id)); }
  catch (e) { res.status(400).json({ message: e.message }); }
});

router.patch("/:organizationId/:id/status", auth,
  requireOrgRole("ADMIN","DOCTOR","RECEPTIONIST"), async (req, res) => {
    const appt = await apptService.updateStatus(req.params.id, req.params.organizationId, req.body.status);
    res.json(appt);
  });


  
module.exports = router;
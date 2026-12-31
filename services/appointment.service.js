const Schedule = require("../models/Schedule");
const Appointment = require("../models/Appointment");
const Patient = require("../models/Patient");
const Notification = require("../models/Notification");

async function bookAppointment(userId, { scheduleId }) {
  const patient = await Patient.findOne({ userId });
  if (!patient) throw new Error("Patient profile not found");

  const schedule = await Schedule.findById(scheduleId);
  if (!schedule) throw new Error("Schedule not found");

  // atomic: يمنع اتنين يحجزوا نفس الفترة
  const updated = await Schedule.findOneAndUpdate(
    { _id: scheduleId, isBooked: false },
    { $set: { isBooked: true } },
    { new: true }
  );
  if (!updated) throw new Error("Slot already booked");

  const appt = await Appointment.create({
    patientId: patient._id,
    doctorId: updated.doctorId,
    scheduleId: updated._id,
    organizationId: updated.organizationId,
    status: "REQUESTED",
  });

  // الإشعار ما يلغيش الحجز لو فشل
  try {
    await Notification.create({
      userId, title: "Appointment requested",
      body: "Your appointment request was received",
    });
  } catch (e) { console.error("Notify failed:", e.message); }

  return appt;
}

async function cancelAppointment(apptId, userId) {
  const patient = await Patient.findOne({ userId });
  const appt = await Appointment.findOne({ _id: apptId, patientId: patient._id });
  if (!appt) throw new Error("Appointment not found");
  if (["COMPLETED","CANCELLED"].includes(appt.status)) throw new Error("Cannot cancel");

  appt.status = "CANCELLED";
  await appt.save();
  await Schedule.findByIdAndUpdate(appt.scheduleId, { $set: { isBooked: false } });
  return appt;
}

async function updateStatus(apptId, organizationId, status) {
  return Appointment.findOneAndUpdate(
    { _id: apptId, organizationId },
    { $set: { status } },
    { new: true }
  );
}

module.exports = { bookAppointment, cancelAppointment, updateStatus };
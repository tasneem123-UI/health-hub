const Schedule = require('../models/Schedule');
const Appointment = require('../models/Appointment');
const Patient = require('../models/Patient');
const Notification = require('../models/Notification');
const transitions = {
  REQUESTED: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['COMPLETED', 'CANCELLED', 'NO_SHOW'],
};

async function bookAppointment(userId, { scheduleId }) {
  const patient = await Patient.findOne({ userId });
  if (!patient) throw new Error('Patient profile not found');
  const slot = await Schedule.findOneAndUpdate(
    { _id: scheduleId, isBooked: false, startAt: { $gt: new Date() } },
    { $set: { isBooked: true } },
    { returnDocument: 'after' },
  );
  if (!slot) throw new Error('Slot unavailable or already booked');
  let appointment;
  try {
    appointment = await Appointment.create({
      patientId: patient._id,
      doctorId: slot.doctorId,
      scheduleId: slot._id,
      organizationId: slot.organizationId,
      status: 'REQUESTED',
    });
  } catch (error) {
    // A failed insert releases the claim; duplicate active appointments keep it.
    if (error.code !== 11000)
      await Schedule.findByIdAndUpdate(slot._id, { $set: { isBooked: false } });
    throw error;
  }
  try {
    await Notification.create({
      userId,
      title: 'Appointment requested',
      body: 'Your appointment request was received',
    });
  } catch (error) {
    console.error('Notify failed:', error.message);
  }
  return appointment;
}

async function changeStatus(filter, status) {
  const appointment = await Appointment.findOne(filter);
  if (!appointment) throw new Error('Appointment not found');
  if (!transitions[appointment.status]?.includes(status))
    throw new Error('Invalid appointment status transition');
  const updated = await Appointment.findOneAndUpdate(
    { ...filter, status: appointment.status },
    { $set: { status } },
    { returnDocument: 'after', runValidators: true },
  );
  if (!updated) throw new Error('Appointment changed; refresh and try again');
  if (status === 'CANCELLED')
    await Schedule.findByIdAndUpdate(updated.scheduleId, { $set: { isBooked: false } });
  return updated;
}
async function cancelAppointment(apptId, userId) {
  const patient = await Patient.findOne({ userId });
  if (!patient) throw new Error('Patient profile not found');
  return changeStatus({ _id: apptId, patientId: patient._id }, 'CANCELLED');
}
async function updateStatus(apptId, organizationId, status) {
  return changeStatus({ _id: apptId, organizationId }, status);
}
module.exports = { bookAppointment, cancelAppointment, updateStatus };

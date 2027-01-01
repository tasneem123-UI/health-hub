const mongoose = require('mongoose');
const appointmentSchema = new mongoose.Schema(
  {
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Patient',
      required: true,
      index: true,
    },
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true, index: true },
    scheduleId: { type: mongoose.Schema.Types.ObjectId, ref: 'Schedule', required: true },
    organizationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['REQUESTED', 'CONFIRMED', 'COMPLETED', 'CANCELLED', 'RESCHEDULED', 'NO_SHOW'],
      default: 'REQUESTED',
    },
  },
  { timestamps: true },
);

// حماية الحجز المزدوج (partial unique index)
appointmentSchema.index(
  { scheduleId: 1 },
  { unique: true, partialFilterExpression: { status: { $in: ['REQUESTED', 'CONFIRMED'] } } },
);
module.exports = mongoose.model('Appointment', appointmentSchema);

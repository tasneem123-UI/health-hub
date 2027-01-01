const mongoose = require('mongoose');
const scheduleSchema = new mongoose.Schema(
  {
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true, index: true },
    organizationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
      index: true,
    },
    startAt: { type: Date, required: true },
    endAt: {
      type: Date,
      required: true,
      validate: {
        validator(value) {
          return this.startAt && value > this.startAt;
        },
        message: 'End time must be after start time',
      },
    },
    isBooked: { type: Boolean, default: false },
  },
  { timestamps: true },
);
scheduleSchema.index({ doctorId: 1, startAt: 1 });
module.exports = mongoose.model('Schedule', scheduleSchema);

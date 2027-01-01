const mongoose = require('mongoose');

const patientSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    dateOfBirth: { type: Date },
    gender: { type: String, enum: ['MALE', 'FEMALE'] },
    address: { type: String },
    bloodType: { type: String },
  },
  { timestamps: true },
);

module.exports = mongoose.model('Patient', patientSchema);

const mongoose = require('mongoose');
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    phone: String,
    password: { type: String, required: true },
    accountType: { type: String, enum: ['PATIENT', 'PROVIDER'], default: 'PATIENT' },
  },
  { timestamps: true },
);
module.exports = mongoose.model('User', userSchema);

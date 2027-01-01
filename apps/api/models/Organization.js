const mongoose = require('mongoose');
const orgSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    type: { type: String, enum: ['CLINIC', 'HOSPITAL'], required: true },
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true },
);
module.exports = mongoose.model('Organization', orgSchema);

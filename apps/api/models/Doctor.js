const mongoose = require('mongoose');
const doctorSchema = new mongoose.Schema(
  {
    organizationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
      index: true,
    },
    name: { type: String, required: true },
    specialty: { type: String, required: true },
  },
  { timestamps: true },
);
module.exports = mongoose.model('Doctor', doctorSchema);

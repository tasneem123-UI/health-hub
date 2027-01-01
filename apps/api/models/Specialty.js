const mongoose = require('mongoose');

const specialtySchema = new mongoose.Schema(
  {
    organizationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
      index: true,
    },
    name: { type: String, required: true },
  },
  { timestamps: true },
);

specialtySchema.index({ organizationId: 1, name: 1 }, { unique: true });

module.exports = mongoose.model('Specialty', specialtySchema);

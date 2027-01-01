const mongoose = require('mongoose');
const notifSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: String,
    body: String,
    read: { type: Boolean, default: false },
  },
  { timestamps: true },
);
module.exports = mongoose.model('Notification', notifSchema);

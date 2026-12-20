const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String },
  approvers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
  // approvers array defines the fixed sequence
  // index 0 = first approver, index 1 = second, and so on
}, { timestamps: true });

module.exports = mongoose.model('Service', serviceSchema);
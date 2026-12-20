const mongoose = require('mongoose');

const remarkSchema = new mongoose.Schema({
  approver: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  message: { type: String, required: true },
  date: { type: Date, default: Date.now }
});

const applicationSchema = new mongoose.Schema({
  applicant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true },
  documentName: { type: String, required: true },  // filename of PDF in /documents
  documentOriginalName: { type: String },           // display name
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'verified'],
    default: 'pending'
  },
  currentStep: { type: Number, default: 0 },        // index into service.approvers
  remarks: [remarkSchema]
}, { timestamps: true });

module.exports = mongoose.model('Application', applicationSchema);
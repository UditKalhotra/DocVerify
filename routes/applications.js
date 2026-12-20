const express = require('express');
const router = express.Router();
const Application = require('../models/Application');
const Service = require('../models/Service');
const { isLoggedIn, isUser, isApprover } = require('../middleware/auth');

// POST /api/applications/create — user creates application
router.post('/create', isLoggedIn, isUser, async (req, res) => {
  try {
    const { serviceId, documentName, documentOriginalName } = req.body;

    const service = await Service.findById(serviceId);
    if (!service) return res.status(404).json({ message: 'Service not found' });
    if (!service.approvers.length) return res.status(400).json({ message: 'Service has no approvers' });

    const application = new Application({
      applicant: req.session.user._id,
      service: serviceId,
      documentName,
      documentOriginalName: documentOriginalName || documentName,
      status: 'pending',
      currentStep: 0
    });

    await application.save();
    res.json({ message: 'Application submitted successfully', application });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/applications/my — user sees their own applications
router.get('/my', isLoggedIn, isUser, async (req, res) => {
  try {
    const applications = await Application.find({ applicant: req.session.user._id })
      .populate('service', 'name')
      .sort({ createdAt: -1 });
    res.json(applications);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/applications/assigned — approver sees applications assigned to them
router.get('/assigned', isLoggedIn, isApprover, async (req, res) => {
  try {
    const approverId = req.session.user._id;

    // Find services where this approver is listed
    const services = await Service.find({ approvers: approverId });
    const serviceIds = services.map(s => s._id);

    // Find pending applications for those services
    const applications = await Application.find({
      service: { $in: serviceIds },
      status: 'pending'
    })
      .populate('service', 'name approvers')
      .populate('applicant', 'name email')
      .sort({ createdAt: -1 });

    // Filter: only show if it's currently this approver's turn
    const filtered = applications.filter(app => {
      const approverList = app.service.approvers.map(a => a.toString());
      const currentApproverId = approverList[app.currentStep];
      return currentApproverId === approverId.toString();
    });

    res.json(filtered);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/applications/:id — get single application details
router.get('/:id', isLoggedIn, async (req, res) => {
  try {
    const application = await Application.findById(req.params.id)
      .populate('service', 'name approvers')
      .populate('applicant', 'name email')
      .populate('remarks.approver', 'name');
    if (!application) return res.status(404).json({ message: 'Application not found' });
    res.json(application);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/applications/:id/approve — approver approves
router.post('/:id/approve', isLoggedIn, isApprover, async (req, res) => {
  try {
    const application = await Application.findById(req.params.id)
      .populate('service');

    if (!application) return res.status(404).json({ message: 'Application not found' });
    if (application.status !== 'pending') return res.status(400).json({ message: 'Application is not pending' });

    const approverList = application.service.approvers.map(a => a.toString());
    const currentApproverId = approverList[application.currentStep];

    if (currentApproverId !== req.session.user._id.toString()) {
      return res.status(403).json({ message: 'Not your turn to approve' });
    }

    // Move to next step
    application.currentStep += 1;

    // If all approvers done → verified
    if (application.currentStep >= approverList.length) {
      application.status = 'verified';
    }

    await application.save();
    res.json({ message: application.status === 'verified' ? 'Application verified!' : 'Approved, moved to next approver', application });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/applications/:id/remark — approver rejects with remark
router.post('/:id/remark', isLoggedIn, isApprover, async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) return res.status(400).json({ message: 'Remark message is required' });

    const application = await Application.findById(req.params.id)
      .populate('service');

    if (!application) return res.status(404).json({ message: 'Application not found' });
    if (application.status !== 'pending') return res.status(400).json({ message: 'Application is not pending' });

    const approverList = application.service.approvers.map(a => a.toString());
    const currentApproverId = approverList[application.currentStep];

    if (currentApproverId !== req.session.user._id.toString()) {
      return res.status(403).json({ message: 'Not your turn to act' });
    }

    // Add remark and reject
    application.remarks.push({
      approver: req.session.user._id,
      message
    });
    application.status = 'rejected';

    await application.save();
    res.json({ message: 'Application rejected with remark', application });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
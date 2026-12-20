const express = require('express');
const router = express.Router();
const Service = require('../models/Service');
const { isLoggedIn } = require('../middleware/auth');

// GET /api/services — get all services (for dropdown in create application)
router.get('/', isLoggedIn, async (req, res) => {
  try {
    const services = await Service.find().populate('approvers', 'name email');
    res.json(services);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
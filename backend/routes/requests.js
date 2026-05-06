const express = require('express');
const router  = express.Router();
const Request = require('../models/request');
const Person  = require('../models/person');
require('dotenv').config();

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'facetrace@admin123';

// ── Middleware: verify admin password ─────────────────────────────────────────
function verifyAdmin(req, res, next) {
  const password = req.headers['x-admin-password'] || req.body.admin_password;
  if (!password) {
    return res.status(401).json({ error: 'Admin password required' });
  }
  if (password !== ADMIN_PASSWORD) {
    return res.status(403).json({ error: 'Incorrect admin password' });
  }
  next();
}

// ─────────────────────────────────────────────────────────────────────────────
// PUBLIC ROUTES (no password needed)
// ─────────────────────────────────────────────────────────────────────────────

// POST /api/requests/submit
// Public user submits a request to change case status
router.post('/submit', async (req, res) => {
  try {
    const {
      adhaar_number,
      person_name,
      requested_status,
      requester_name,
      requester_phone,
      requester_relation,
      requester_note
    } = req.body;

    // Validate required fields
    if (!adhaar_number || !person_name || !requested_status ||
        !requester_name || !requester_phone || !requester_relation) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Check person exists
    const person = await Person.findOne({ adhaar_number });
    if (!person) {
      return res.status(404).json({ error: 'No case found with this Aadhaar number' });
    }

    // Check if person is already in requested status
    if (person.status === requested_status) {
      return res.status(400).json({
        error: `This case is already marked as ${requested_status}`
      });
    }

    // Check for existing PENDING request for same person + same status
    const existing = await Request.findOne({
      adhaar_number,
      requested_status,
      status: 'PENDING'
    });
    if (existing) {
      return res.status(409).json({
        error: 'A pending request already exists for this case. Please wait for admin review.'
      });
    }

    // Save request
    const newRequest = new Request({
      adhaar_number,
      person_name,
      requested_status,
      requester_name,
      requester_phone,
      requester_relation,
      requester_note: requester_note || ''
    });

    await newRequest.save();

    res.status(201).json({
      message: 'Request submitted successfully. Admin will review and update the case status.',
      request_id: newRequest._id
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// ADMIN ROUTES (password protected)
// ─────────────────────────────────────────────────────────────────────────────

// POST /api/requests/admin/login
// Verify admin password
router.post('/admin/login', (req, res) => {
  const { password } = req.body;
  if (!password) {
    return res.status(400).json({ error: 'Password required' });
  }
  if (password !== ADMIN_PASSWORD) {
    return res.status(403).json({ error: 'Incorrect password' });
  }
  res.json({ success: true, message: 'Admin verified' });
});

// GET /api/requests/admin/all
// Get all requests (admin only)
router.get('/admin/all', verifyAdmin, async (req, res) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;

    const requests = await Request.find(filter).sort({ created_at: -1 });
    res.json(requests);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/requests/admin/approve/:id
// Admin approves a request → updates case status
router.put('/admin/approve/:id', verifyAdmin, async (req, res) => {
  try {
    const { admin_note } = req.body;

    // Find the request
    const request = await Request.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ error: 'Request not found' });
    }
    if (request.status !== 'PENDING') {
      return res.status(400).json({ error: `Request is already ${request.status}` });
    }

    // Update person status
    const person = await Person.findOneAndUpdate(
      { adhaar_number: request.adhaar_number },
      { status: request.requested_status, status_updated: new Date() },
      { new: true }
    );

    if (!person) {
      return res.status(404).json({ error: 'Person not found in database' });
    }

    // Mark request as approved
    request.status      = 'APPROVED';
    request.admin_note  = admin_note || '';
    request.reviewed_at = new Date();
    await request.save();

    res.json({
      message: `Request approved. ${person.name} is now marked as ${request.requested_status}.`,
      person
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/requests/admin/reject/:id
// Admin rejects a request
router.put('/admin/reject/:id', verifyAdmin, async (req, res) => {
  try {
    const { admin_note } = req.body;

    const request = await Request.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ error: 'Request not found' });
    }
    if (request.status !== 'PENDING') {
      return res.status(400).json({ error: `Request is already ${request.status}` });
    }

    request.status      = 'REJECTED';
    request.admin_note  = admin_note || '';
    request.reviewed_at = new Date();
    await request.save();

    res.json({ message: 'Request rejected successfully' });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/requests/admin/delete-case/:aadhaar
// Admin only — hard delete a case with password
router.delete('/admin/delete-case/:aadhaar', verifyAdmin, async (req, res) => {
  try {
    const Location = require('../models/location');

    const person = await Person.findOneAndDelete({ adhaar_number: req.params.aadhaar });
    if (!person) {
      return res.status(404).json({ error: 'Person not found' });
    }

    // Cascade delete
    await Location.deleteMany({ adhaar_number: req.params.aadhaar });
    await Request.deleteMany({ adhaar_number: req.params.aadhaar });

    res.json({
      message: `${person.name}'s case and all related data deleted successfully`
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

const mongoose = require('mongoose');

// ─────────────────────────────────────────────────────────────────────────────
// FaceTrace v2.0 — Case Modification Request Schema
//
// When a public user wants to change a case status (FOUND/CLOSED),
// they submit a REQUEST instead of directly modifying it.
// Admin reviews and APPROVES or REJECTS the request.
// ─────────────────────────────────────────────────────────────────────────────

const requestSchema = new mongoose.Schema({

  // ── Which case this request is for ─────────────────────────────────────────
  adhaar_number:    { type: String, required: true },
  person_name:      { type: String, required: true },

  // ── What change is being requested ─────────────────────────────────────────
  requested_status: {
    type:     String,
    enum:     ['FOUND', 'CLOSED'],
    required: true
  },

  // ── Who is making the request (public user) ─────────────────────────────────
  requester_name:   { type: String, required: true },
  requester_phone:  { type: String, required: true },
  requester_relation: {
    type: String,
    enum: ['Family Member', 'Friend', 'Neighbour', 'Police', 'Social Worker', 'Other'],
    required: true
  },
  requester_note:   { type: String, default: '' },

  // ── Request status ──────────────────────────────────────────────────────────
  status: {
    type:    String,
    enum:    ['PENDING', 'APPROVED', 'REJECTED'],
    default: 'PENDING'
  },

  // ── Admin action details ────────────────────────────────────────────────────
  admin_note:       { type: String, default: '' },
  reviewed_at:      { type: Date },

  // ── Timestamps ──────────────────────────────────────────────────────────────
  created_at: { type: Date, default: Date.now }

});

module.exports = mongoose.model('Request', requestSchema);

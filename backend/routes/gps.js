const express = require('express');
const router = express.Router();

let latestLocation = {
  latitude: null,
  longitude: null
};

// Save GPS
router.post('/update', (req, res) => {
  latestLocation = req.body;
  console.log("📍 Live GPS updated:", latestLocation);
  res.json({ success: true });
});

// Get GPS
router.get('/latest', (req, res) => {
  res.json(latestLocation);
});

module.exports = router;
const express  = require('express');
const router   = express.Router();
const Location = require('../models/location');
let latestLocation = {
  latitude: null,
  longitude: null
};

router.post('/update', (req, res) => {
  latestLocation = req.body;
  console.log("📍 Live GPS updated:", latestLocation);
  res.json({ success: true });
});

router.get('/latest', (req, res) => {
  res.json(latestLocation);
});


// ── ROUTE 1: Add Detection Location ──────────────────────────────────────────
// POST /api/foundlocation/addlocation
// Called by Python AI engine when a face is detected
router.post('/addlocation', async (req, res) => {
    try {
        const { name, adhaar, locationval } = req.body;

        if (!name || !adhaar) {
            return res.status(400).json({ error: 'Name and Aadhaar are required' });
        }

        const newLocation = new Location({
            name,
            adhaar_number: adhaar,
            location: locationval
        });

        const saved = await newLocation.save();
        console.log(`📍 Detection logged: ${name} (${adhaar}) at ${locationval?.city || 'Unknown city'}`);

        res.status(201).json({ success: true, data: saved });

    } catch (error) {
        console.error('Add location error:', error.message);
        res.status(500).json({ error: 'Server error: ' + error.message });
    }
});


// ── ROUTE 2: Get All Locations ────────────────────────────────────────────────
// GET /api/foundlocation/getalllocations
router.get('/getalllocations', async (req, res) => {
    try {
        const locations = await Location.find().sort({ date: -1 });
        res.status(200).json(locations);

    } catch (error) {
        console.error('Get locations error:', error.message);
        res.status(500).json({ error: 'Server error: ' + error.message });
    }
});


// ── ROUTE 3: Get Locations by Aadhaar (NEW in v2.0) ───────────────────────────
// GET /api/foundlocation/getalllocations/:aadhaar
router.get('/getalllocations/:aadhaar', async (req, res) => {
    try {
        const locations = await Location.find({
            adhaar_number: req.params.aadhaar
        }).sort({ date: -1 });

        res.status(200).json(locations);

    } catch (error) {
        console.error('Get locations by aadhaar error:', error.message);
        res.status(500).json({ error: 'Server error: ' + error.message });
    }
});


module.exports = router;

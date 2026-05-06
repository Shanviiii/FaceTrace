const express  = require('express');
const router   = express.Router();
const multer   = require('multer');
const Person   = require('../models/person');
const Location = require('../models/location');
const { validateAadhaar } = require('../utils/aadhaarValidator');

// ── Multer config ─────────────────────────────────────────────────────────────
const storage = multer.memoryStorage();
const upload  = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'image/jpeg' || file.mimetype === 'image/png') {
      cb(null, true);
    } else {
      cb(new Error('Only JPG and PNG images are allowed'), false);
    }
  }
});

// ── POST /addperson ───────────────────────────────────────────────────────────
router.post('/addperson', upload.single('image'), async (req, res) => {
  try {
    const {
      name, email, Gender, identification,
      nationality, height, datemissing,
      address, adhaar_number, phonenumber
    } = req.body;

    // ── Validate required fields ──────────────────────────────────────────────
    if (!name || !adhaar_number || !phonenumber) {
      return res.status(400).json({ error: 'Name, Aadhaar number and phone number are required' });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'Photo is required' });
    }

    // ── Aadhaar Verhoeff Validation ───────────────────────────────────────────
    const aadhaarCheck = validateAadhaar(adhaar_number);
    if (!aadhaarCheck.valid) {
      return res.status(400).json({
        error:   `Invalid Aadhaar: ${aadhaarCheck.message}`,
        code:    aadhaarCheck.code,
        details: 'Aadhaar validation uses the Verhoeff checksum algorithm used by UIDAI'
      });
    }

    // ── Check for duplicate Aadhaar ───────────────────────────────────────────
    const existing = await Person.findOne({ adhaar_number });
    if (existing) {
      return res.status(409).json({
        error: `A case with Aadhaar ${adhaar_number.slice(0,4)} XXXX ${adhaar_number.slice(8)} is already registered`
      });
    }

    // ── Save to MongoDB ───────────────────────────────────────────────────────
    const newPerson = new Person({
      name,
      email,
      Gender,
      identification,
      nationality,
      height:          height ? parseFloat(height) : undefined,
      Date_missing:    datemissing || undefined,
      address,
      adhaar_number,
      phonenumber,
      date_registered: new Date(),
      status:          'MISSING',
      image: {
        data:        req.file.buffer,
        contentType: req.file.mimetype
      }
    });

    await newPerson.save();

    res.status(201).json({
      message:        `${name} registered successfully`,
      adhaar_number:  `${adhaar_number.slice(0,4)} XXXX ${adhaar_number.slice(8)}`,
      aadhaar_status: aadhaarCheck.message
    });

  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: 'This Aadhaar number is already registered' });
    }
    res.status(500).json({ error: err.message });
  }
});

// ── GET /getallpersons ────────────────────────────────────────────────────────
router.get('/getallpersons', async (req, res) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    const persons = await Person.find(filter).sort({ date_registered: -1 });
    res.json(persons);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET /getallpersons/:aadhaar ───────────────────────────────────────────────
router.get('/getallpersons/:aadhaar', async (req, res) => {
  try {
    const persons = await Person.find({ adhaar_number: req.params.aadhaar });
    res.json(persons);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── PUT /updatestatus/:aadhaar ────────────────────────────────────────────────
router.put('/updatestatus/:aadhaar', async (req, res) => {
  try {
    const { status } = req.body;
    if (!['MISSING', 'FOUND', 'CLOSED'].includes(status)) {
      return res.status(400).json({ error: 'Status must be MISSING, FOUND, or CLOSED' });
    }
    const person = await Person.findOneAndUpdate(
      { adhaar_number: req.params.aadhaar },
      { status, status_updated: new Date() },
      { new: true }
    );
    if (!person) return res.status(404).json({ error: 'Person not found' });
    res.json({ message: `Status updated to ${status}`, person });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── DELETE /deleteperson/:aadhaar ─────────────────────────────────────────────
router.delete('/deleteperson/:aadhaar', async (req, res) => {
  try {
    const person = await Person.findOneAndDelete({ adhaar_number: req.params.aadhaar });
    if (!person) return res.status(404).json({ error: 'Person not found' });
    await Location.deleteMany({ adhaar_number: req.params.aadhaar });
    res.json({ message: `${person.name} deleted along with all location history` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET /stats ────────────────────────────────────────────────────────────────
router.get('/stats', async (req, res) => {
  try {
    const [totalCases, totalMissing, totalFound, totalClosed, totalDetections] = await Promise.all([
      Person.countDocuments(),
      Person.countDocuments({ status: 'MISSING' }),
      Person.countDocuments({ status: 'FOUND' }),
      Person.countDocuments({ status: 'CLOSED' }),
      Location.countDocuments(),
    ]);

    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const recentDetections = await Location.countDocuments({ date: { $gte: yesterday } });

    const byRegion = await Location.aggregate([
      { $group: { _id: '$location.region', count: { $sum: 1 } } },
      { $sort:  { count: -1 } },
      { $limit: 5 },
      { $project: { region: '$_id', count: 1, _id: 0 } }
    ]);

    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const detectionsByDay = await Location.aggregate([
      { $match: { date: { $gte: sevenDaysAgo } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } }, count: { $sum: 1 } } },
      { $sort:  { _id: 1 } },
      { $project: { date: '$_id', count: 1, _id: 0 } }
    ]);

    const recentCases = await Person.find()
      .sort({ date_registered: -1 })
      .limit(5)
      .select('name adhaar_number Gender date_registered status');

    res.json({
      success: true,
      data: {
        totalCases, totalMissing, totalFound, totalClosed,
        totalDetections, recentDetections,
        byRegion, detectionsByDay, recentCases
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

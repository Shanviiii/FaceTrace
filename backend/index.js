// ============================================================
// FaceTrace v2.0 — Backend Server
// ============================================================
require('dotenv').config(); // Load .env variables first

const express    = require('express');
const cors       = require('cors');
const path       = require('path');
const connectToMongo = require('./db');
const requestRoutes = require('./routes/requests');


const app  = express();
const PORT = process.env.PORT || 5000;

// ── Connect to MongoDB ────────────────────────────────────────
connectToMongo();

// ── Middleware ────────────────────────────────────────────────
app.use(cors({
  origin: 'http://localhost:3000',
  allowedHeaders: ['Content-Type', 'x-admin-password'],
  methods: ['GET', 'POST', 'PUT', 'DELETE']
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));


// Serve uploaded images statically (optional)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ── Routes ────────────────────────────────────────────────────
app.use('/api/missingpeople',  require('./routes/missing'));
app.use('/api/foundlocation',  require('./routes/location'));
app.use('/api/requests',       require('./routes/requests'));
app.use('/api/location', require('./routes/gps'));

// ── Health Check ──────────────────────────────────────────────
app.get('/', (req, res) => {
    res.json({
        message: '🚀 FaceTrace v2.0 Backend is running',
        version: '2.0.0',
        status: 'healthy',
        endpoints: {
            missingPeople: '/api/missingpeople',
            foundLocations: '/api/foundlocation'
        }
    });
});

// ── API Reference ─────────────────────────────────────────────
app.get('/api', (req, res) => {
    res.json({
        version: '2.0.0',
        routes: {
            'POST   /api/missingpeople/addperson':           'Register new missing person',
            'GET    /api/missingpeople/getallpersons':       'Get all persons (optional ?status=MISSING)',
            'GET    /api/missingpeople/getallpersons/:aadh': 'Get person by Aadhaar',
            'DELETE /api/missingpeople/deleteperson/:aadh':  'Delete person + location history',
            'PUT    /api/missingpeople/updatestatus/:aadh':  'Update case status (MISSING/FOUND/CLOSED)',
            'GET    /api/missingpeople/stats':               'Dashboard statistics',
            'POST   /api/foundlocation/addlocation':         'Log a detection event',
            'GET    /api/foundlocation/getalllocations':     'Get all detection events',
            'GET    /api/foundlocation/getalllocations/:id': 'Get detections by Aadhaar',
        }
    });
});

// ── 404 Handler ───────────────────────────────────────────────
app.use((req, res) => {
    res.status(404).json({ error: `Route ${req.method} ${req.url} not found` });
});

// ── Global Error Handler ──────────────────────────────────────
app.use((err, req, res, next) => {
    console.error('Unhandled error:', err.message);
    res.status(500).json({ error: 'Internal server error' });
});

// ── Start Server ──────────────────────────────────────────────
app.listen(PORT, () => {
    console.log('');
    console.log('╔══════════════════════════════════════╗');
    console.log('║     FaceTrace v2.0 Backend           ║');
    console.log('╠══════════════════════════════════════╣');
    console.log(`║  Server  : http://localhost:${PORT}     ║`);
    console.log(`║  API Ref : http://localhost:${PORT}/api ║`);
    console.log('╚══════════════════════════════════════╝');
    console.log('');
});

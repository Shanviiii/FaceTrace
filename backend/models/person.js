const mongoose = require('mongoose');

const personSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Name is required'],
        trim: true
    },
    email: {
        type: String,
        trim: true,
        lowercase: true
    },
    Gender: {
        type: String,
        enum: ['Male', 'Female', 'Other'],
    },
    identification: {
        type: String,  // Identifying marks, features
        trim: true
    },
    nationality: {
        type: String,
        trim: true
    },
    height: {
        type: mongoose.Schema.Types.Decimal128
    },
    Date_missing: {
        type: Date
    },
    address: {
        type: String,
        trim: true
    },
    adhaar_number: {
        type: String,
        unique: true,
        required: [true, 'Aadhaar number is required'],
        trim: true
    },
    phonenumber: {
        type: String,
        required: [true, 'Phone number is required for WhatsApp alerts']
    },
    image: {
        data: Buffer,
        contentType: String
    },

    // ── NEW in v2.0 ──────────────────────────────
    status: {
        type: String,
        enum: ['MISSING', 'FOUND', 'CLOSED'],
        default: 'MISSING'
    },
    status_updated: {
        type: Date,
        default: Date.now
    },
    // ─────────────────────────────────────────────

    date_registered: {
        type: Date,
        default: Date.now
    }
});

const Person = mongoose.model('Person', personSchema);
Person.createIndexes();
module.exports = Person;

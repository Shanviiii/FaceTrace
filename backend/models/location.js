const mongoose = require('mongoose');

const locationSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    adhaar_number: {
        type: String,
        required: true,
        trim: true
    },
    date: {
        type: Date,
        default: Date.now
    },
    location: {
        continent_code: { type: String },
        region:         { type: String },
        latitude:       { type: String },
        longitude:      { type: String },
        ip:             { type: String },
        city:           { type: String },
        timezone:       { type: String },
        organization:   { type: String },
        country:        { type: String },
        country_code:   { type: String },
        accuracy:       { type: Number }
    }
});

const Location = mongoose.model('Location', locationSchema);
Location.createIndexes();
module.exports = Location;

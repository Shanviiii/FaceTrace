// ─────────────────────────────────────────────────────────────────────────────
// FaceTrace v2.0 — Aadhaar Verhoeff Validator (Node.js)
// Used in backend routes/missing.js before saving a person
//
// The Verhoeff algorithm is used by UIDAI for Aadhaar number checksums.
// ─────────────────────────────────────────────────────────────────────────────

// Verhoeff Tables
const D5 = [
  [0,1,2,3,4,5,6,7,8,9],
  [1,2,3,4,0,6,7,8,9,5],
  [2,3,4,0,1,7,8,9,5,6],
  [3,4,0,1,2,8,9,5,6,7],
  [4,0,1,2,3,9,5,6,7,8],
  [5,9,8,7,6,0,4,3,2,1],
  [6,5,9,8,7,1,0,4,3,2],
  [7,6,5,9,8,2,1,0,4,3],
  [8,7,6,5,9,3,2,1,0,4],
  [9,8,7,6,5,4,3,2,1,0],
];

const P8 = [
  [0,1,2,3,4,5,6,7,8,9],
  [1,5,7,6,2,8,3,0,9,4],
  [5,8,0,3,7,9,6,1,4,2],
  [8,9,1,6,0,4,3,5,2,7],
  [9,4,5,3,1,2,6,8,7,0],
  [4,2,8,6,5,7,3,9,0,1],
  [2,7,9,3,8,0,6,4,1,5],
  [7,0,4,6,9,1,3,2,5,8],
];

const INV = [0,4,3,2,1,5,6,7,8,9];

// Verhoeff checksum check
function verhoeffChecksum(number) {
  let c = 0;
  const reversed = number.split('').reverse();
  for (let i = 0; i < reversed.length; i++) {
    c = D5[c][P8[i % 8][parseInt(reversed[i])]];
  }
  return c === 0;
}

// Main validator function
function validateAadhaar(aadhaar) {
  // Check 1: Empty
  if (!aadhaar || !aadhaar.trim()) {
    return { valid: false, message: 'Aadhaar number cannot be empty', code: 'EMPTY' };
  }

  aadhaar = aadhaar.trim();

  // Check 2: Exactly 12 digits
  if (aadhaar.length !== 12) {
    return { valid: false, message: `Aadhaar must be exactly 12 digits (got ${aadhaar.length})`, code: 'INVALID_LENGTH' };
  }

  // Check 3: Numeric only
  if (!/^\d{12}$/.test(aadhaar)) {
    return { valid: false, message: 'Aadhaar must contain digits only', code: 'NOT_NUMERIC' };
  }

  // Check 4: Cannot start with 0 or 1
  if (aadhaar[0] === '0' || aadhaar[0] === '1') {
    return { valid: false, message: 'Aadhaar number cannot start with 0 or 1', code: 'INVALID_START' };
  }

  // Check 5: Not all same digits
  if (new Set(aadhaar.split('')).size === 1) {
    return { valid: false, message: 'Aadhaar number cannot be all same digits', code: 'REPEATED_DIGITS' };
  }

  // Check 6: Verhoeff checksum
  if (!verhoeffChecksum(aadhaar)) {
    return { valid: false, message: 'Invalid Aadhaar — checksum verification failed', code: 'INVALID_CHECKSUM' };
  }

  return {
    valid:   true,
    message: `Aadhaar ${aadhaar.slice(0,4)} XXXX ${aadhaar.slice(8)} is valid`,
    code:    'SUCCESS'
  };
}

module.exports = { validateAadhaar };

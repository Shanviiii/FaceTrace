import { useState } from 'react';
import { validateAadhaar } from '../../utils/aadhaarValidator';

import './MissingForm.css';

const API = 'http://localhost:5000';
const INIT = { name:'', email:'', Gender:'', identification:'', nationality:'', height:'', datemissing:'', address:'', adhaar_number:'', phonenumber:'' };

export default function MissingForm() {
  const [form,    setForm]    = useState(INIT);
  const [image,   setImage]   = useState(null);
  const [preview, setPreview] = useState('');
  const [loading, setLoading] = useState(false);
  const [toast,   setToast]   = useState(null);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleImage = e => {
    const file = e.target.files[0];
    if (!file) return;
    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async e => {
    e.preventDefault();
    if (!image)                         return showToast('Photo is required', 'error');
    if (!form.name || !form.adhaar_number || !form.phonenumber)
                                        return showToast('Name, Aadhaar and Phone are required', 'error');
    const aadhaarCheck = validateAadhaar(form.adhaar_number);
if (!aadhaarCheck.valid) return showToast(aadhaarCheck.message, 'error');
    try {
      setLoading(true);
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      fd.append('image', image);
      const res  = await fetch(`${API}/api/missingpeople/addperson`, { method: 'POST', body: fd });
      const data = await res.json();
      if (res.ok) {
        showToast(`${form.name} registered successfully`);
        setForm(INIT); setImage(null); setPreview('');
      } else { showToast(data.error || 'Registration failed', 'error'); }
    } catch { showToast('Cannot connect to backend', 'error'); }
    finally { setLoading(false); }
  };

  return (
    <div className="mform fade-in">
      <div className="container">
        <div className="mform__header">
          <span className="tag">NEW CASE</span>
          <h1 className="section-title" style={{ marginTop: 10 }}>REGISTER MISSING PERSON</h1>
          <p className="section-subtitle">All registered faces are loaded into the AI surveillance system automatically</p>
        </div>

        <div className="mform__layout">

          {/* Photo Upload Panel */}
          <div className="mform__photo-panel card">
            <div className="mform__photo-title">FACE PHOTO</div>
            <label className="mform__photo-upload">
              <input type="file" accept="image/jpeg,image/png" onChange={handleImage} style={{ display: 'none' }} />
              {preview ? (
                <div className="mform__preview">
                  <img src={preview} alt="Preview" />
                  <div className="mform__preview-overlay">
                    <span>CHANGE PHOTO</span>
                  </div>
                  <div className="mform__preview-scan" />
                </div>
              ) : (
                <div className="mform__upload-placeholder">
                  <div className="mform__upload-icon">◈</div>
                  <div className="mform__upload-text">UPLOAD PHOTO</div>
                  <div className="mform__upload-hint">JPG or PNG • Max 5MB</div>
                  <div className="mform__upload-hint">Use a clear front-facing image</div>
                </div>
              )}
            </label>
            {image && <div className="mform__photo-name mono">{image.name}</div>}

            <div className="mform__info-box">
              <div className="mform__info-title">◈ HOW IT WORKS</div>
              <div className="mform__info-text">The uploaded photo is encoded into a 128-dimensional face embedding by dlib ResNet. On each surveillance session, the AI loads all MISSING persons and scans the webcam feed for matches.</div>
            </div>
          </div>

          {/* Form Fields */}
          <div className="mform__fields card">
            <form onSubmit={handleSubmit}>
              <div className="mform__grid">

                <div className="form-group mform__full">
                  <label className="form-label">Full Name *</label>
                  <input className="form-input" name="name" value={form.name} onChange={handleChange} placeholder="e.g. Rahul Sharma" required />
                </div>

                <div className="form-group">
                  <label className="form-label">Aadhaar Number * (12 digits)</label>
                  <input className="form-input" name="adhaar_number" value={form.adhaar_number} onChange={handleChange} placeholder="123456789012" maxLength={12} required />
                </div>

                <div className="form-group">
                  <label className="form-label">Phone Number * (WhatsApp)</label>
                  <input className="form-input" name="phonenumber" value={form.phonenumber} onChange={handleChange} placeholder="9876543210" type="tel" required />
                </div>

                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input className="form-input" name="email" value={form.email} onChange={handleChange} placeholder="email@example.com" type="email" />
                </div>

                <div className="form-group">
                  <label className="form-label">Gender</label>
                  <select className="form-input" name="Gender" value={form.Gender} onChange={handleChange}>
                    <option value="">Select gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Date Missing</label>
                  <input className="form-input" name="datemissing" value={form.datemissing} onChange={handleChange} type="date" max={new Date().toISOString().split('T')[0]} />
                </div>

                <div className="form-group">
                  <label className="form-label">Height (cm)</label>
                  <input className="form-input" name="height" value={form.height} onChange={handleChange} placeholder="e.g. 165" type="number" />
                </div>

                <div className="form-group">
                  <label className="form-label">Nationality</label>
                  <input className="form-input" name="nationality" value={form.nationality} onChange={handleChange} placeholder="e.g. Indian" />
                </div>

                <div className="form-group mform__full">
                  <label className="form-label">Last Known Address</label>
                  <input className="form-input" name="address" value={form.address} onChange={handleChange} placeholder="Street, City, State" />
                </div>

                <div className="form-group mform__full">
                  <label className="form-label">Identifying Marks</label>
                  <textarea className="form-input mform__textarea" name="identification" value={form.identification} onChange={handleChange} placeholder="Birthmarks, scars, glasses, tattoos..." />
                </div>
              </div>

              <div className="mform__footer">
                <div className="mform__footer-note mono">
                  ◈ Aadhaar is used as unique case ID by the surveillance system
                </div>
                <button className="btn btn-primary mform__submit" type="submit" disabled={loading}>
                  {loading ? <><span className="mform__spinner" /> REGISTERING...</> : '＋ REGISTER CASE'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {toast && <div className={`toast toast-${toast.type}`}>{toast.msg}</div>}
    </div>
  );
}

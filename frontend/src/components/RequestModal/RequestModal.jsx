import { useState } from 'react';
import './RequestModal.css';
import { createPortal } from 'react-dom';

const API = 'http://localhost:5000';

export default function RequestModal({ person, requestedStatus, onClose, onSuccess }) {
  const [form, setForm] = useState({
    requester_name:     '',
    requester_phone:    '',
    requester_relation: '',
    requester_note:     ''
  });
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');

  const handleChange = e =>
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');

    if (!form.requester_name || !form.requester_phone || !form.requester_relation) {
      return setError('Please fill all required fields');
    }
    if (form.requester_phone.length < 10) {
      return setError('Please enter a valid phone number');
    }

    try {
      setLoading(true);
      const res  = await fetch(`${API}/api/requests/submit`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          adhaar_number:      person.adhaar_number,
          person_name:        person.name,
          requested_status:   requestedStatus,
          requester_name:     form.requester_name,
          requester_phone:    form.requester_phone,
          requester_relation: form.requester_relation,
          requester_note:     form.requester_note
        })
      });
      const data = await res.json();

      if (res.ok) {
        onSuccess(data.message);
        onClose();
      } else {
        setError(data.error || 'Submission failed');
      }
    } catch {
      setError('Cannot connect to backend');
    } finally {
      setLoading(false);
    }
  };

  const statusColor = requestedStatus === 'FOUND' ? 'var(--green, #22c55e)' : 'var(--slate-500, #64748b)';

return createPortal (
    
    <div className="rmodal__overlay" onClick={onClose}>
      <div className="rmodal__box" onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div className="rmodal__header">
          <div className="rmodal__header-left">
            <div className="rmodal__icon">📋</div>
            <div>
              <h2 className="rmodal__title">Submit Request</h2>
              <p className="rmodal__subtitle">Request to mark <strong>{person.name}</strong> as <span style={{ color: statusColor, fontWeight: 700 }}>{requestedStatus}</span></p>
            </div>
          </div>
          <button className="rmodal__close" onClick={onClose}>✕</button>
        </div>

        {/* Info box */}
        <div className="rmodal__info">
          ℹ️ Your request will be reviewed by the admin before the case status is updated. This ensures only verified information changes case records.
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="rmodal__form">

          <div className="rmodal__grid">
            <div className="form-group">
              <label className="form-label">Your Full Name *</label>
              <input className="form-input" name="requester_name" value={form.requester_name}
                onChange={handleChange} placeholder="e.g. Anjali Sharma" required />
            </div>

            <div className="form-group">
              <label className="form-label">Your Phone Number *</label>
              <input className="form-input" name="requester_phone" value={form.requester_phone}
                onChange={handleChange} placeholder="9876543210" type="tel" required />
            </div>

            <div className="form-group rmodal__full">
              <label className="form-label">Your Relationship with the Person *</label>
              <select className="form-input" name="requester_relation"
                value={form.requester_relation} onChange={handleChange} required>
                <option value="">Select relationship</option>
                <option value="Family Member">Family Member</option>
                <option value="Friend">Friend</option>
                <option value="Neighbour">Neighbour</option>
                <option value="Police">Police</option>
                <option value="Social Worker">Social Worker</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="form-group rmodal__full">
              <label className="form-label">Additional Notes (optional)</label>
              <textarea className="form-input rmodal__textarea" name="requester_note"
                value={form.requester_note} onChange={handleChange}
                placeholder="Provide any additional details that support this request..." />
            </div>
          </div>

          {error && <div className="rmodal__error">⚠️ {error}</div>}

          <div className="rmodal__footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Submitting...' : `Submit ${requestedStatus} Request`}
            </button>
          </div>
        </form>
      </div>
    </div>,
document.body
);
}

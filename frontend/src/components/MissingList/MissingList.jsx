import { useState, useEffect, useCallback } from 'react';
import RequestModal from '../RequestModal/RequestModal';
import './MissingList.css';

const API = 'http://localhost:5000';

function b64(buf) {
  let bin = ''; const bytes = new Uint8Array(buf);
  bytes.forEach(b => (bin += String.fromCharCode(b)));
  return window.btoa(bin);
}

function PersonCard({ person, onToast }) {
  const [expanded,     setExpanded]     = useState(false);
  const [requestModal, setRequestModal] = useState(null);
  // requestModal = { status: 'FOUND' | 'CLOSED' }

  const imgSrc = person.image?.data?.data
    ? `data:image/png;base64,${b64(person.image.data.data)}` : null;

  const badgeCls = {
    MISSING: 'badge badge-missing',
    FOUND:   'badge badge-found',
    CLOSED:  'badge badge-closed',
  };

  return (
    <div className="pcard card">
      <div className="pcard__main">

        {/* Photo */}
        <div className="pcard__photo">
          {imgSrc
            ? <img src={imgSrc} alt={person.name} />
            : <div className="pcard__no-photo">👤</div>
          }
        </div>

        {/* Info */}
        <div className="pcard__info">
          <div className="pcard__name-row">
            <h3 className="pcard__name">{person.name}</h3>
            <span className={badgeCls[person.status] || 'badge'}>
              {person.status}
            </span>
          </div>

          <div className="pcard__meta">
            {[
              { label: 'Aadhaar',       value: person.adhaar_number, mono: true },
              { label: 'Gender',        value: person.Gender || '—' },
              { label: 'Missing Since', value: person.Date_missing ? new Date(person.Date_missing).toLocaleDateString('en-IN') : '—' },
              { label: 'Height',        value: person.height?.$numberDecimal ? `${person.height.$numberDecimal} cm` : '—' },
            ].map(({ label, value, mono }) => (
              <div key={label} className="pcard__meta-item">
                <span className="pcard__meta-label">{label}</span>
                <span className={`pcard__meta-value ${mono ? 'mono' : ''}`}>{value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="pcard__actions">
          {/* Public users can only SUBMIT REQUESTS */}
          {person.status === 'MISSING' && (
            <div className="pcard__request-btns">
              <button
                className="btn btn-success pcard__req-btn"
                onClick={() => setRequestModal({ status: 'FOUND' })}
              >
                ✓ Report as Found
              </button>
              <button
                className="btn pcard__req-btn pcard__req-btn--close"
                onClick={() => setRequestModal({ status: 'CLOSED' })}
              >
                Request Close
              </button>
            </div>
          )}

          {/* Request submitted info */}
          {person.status !== 'MISSING' && (
            <div className="pcard__status-info">
              Case {person.status}
              {person.status_updated && (
                <span className="pcard__status-date">
                  {new Date(person.status_updated).toLocaleDateString('en-IN')}
                </span>
              )}
            </div>
          )}

          <button className="pcard__expand-btn" onClick={() => setExpanded(e => !e)}>
            {expanded ? '▲ Less' : '▼ More Details'}
          </button>
        </div>
      </div>

      {/* Expanded */}
      {expanded && (
        <div className="pcard__expanded fade-in">
          <div className="pcard__divider" />
          <div className="pcard__expanded-grid">
            {[
              { label: 'Address',        value: person.address || '—' },
              { label: 'Email',          value: person.email || '—' },
              { label: 'Nationality',    value: person.nationality || '—' },
              { label: 'Identification', value: person.identification || '—' },
            ].map(({ label, value }) => (
              <div key={label} className="pcard__detail">
                <span className="pcard__detail-label">{label}</span>
                <span className="pcard__detail-value">{value}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Request Modal */}
      {requestModal && (
        <RequestModal
          person={person}
          requestedStatus={requestModal.status}
          onClose={() => setRequestModal(null)}
          onSuccess={(msg) => {
            onToast(msg);
            setRequestModal(null);
          }}
        />
      )}
    </div>
  );
}

export default function MissingList() {
  const [persons,  setPersons]  = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState('');
  const [filter,   setFilter]   = useState('ALL');
  const [search,   setSearch]   = useState('');
  const [toast,    setToast]    = useState(null);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 5000);
  };

  const fetchPersons = useCallback(async () => {
    try {
      setLoading(true);
      const url = filter === 'ALL'
        ? `${API}/api/missingpeople/getallpersons`
        : `${API}/api/missingpeople/getallpersons?status=${filter}`;
      const data = await fetch(url).then(r => r.json());
      setPersons(Array.isArray(data) ? data : []);
      setError('');
    } catch { setError('Cannot connect to backend at port 5000.'); }
    finally   { setLoading(false); }
  }, [filter]);

  useEffect(() => { fetchPersons(); }, [fetchPersons]);

  const filtered = persons.filter(p =>
    p.name?.toLowerCase().includes(search.toLowerCase()) ||
    p.adhaar_number?.includes(search)
  );

  return (
    <div className="mlist fade-in">
      <div className="container">

        {/* Header */}
        <div className="mlist__header">
          <div>
            <h1 className="section-title">Missing Persons</h1>
            <p className="section-subtitle">
              {persons.length} case{persons.length !== 1 ? 's' : ''} registered
            </p>
          </div>
          <button className="btn btn-secondary" onClick={fetchPersons}>↻ Refresh</button>
        </div>

        {/* Info banner */}
        <div className="mlist__info-banner">
          ℹ️ If you have information about a missing person, click <strong>"Report as Found"</strong> to submit a request. An admin will review and update the case status.
        </div>

        {/* Controls */}
        <div className="mlist__controls">
          <div className="mlist__filters">
            {['ALL', 'MISSING', 'FOUND', 'CLOSED'].map(f => (
  <button
    key={f}
    className={`mlist__filter-btn ${filter === f ? 'active' : ''}`}
    onClick={() => setFilter(f)}
  >
    {f === 'ALL' && '📋 '}
    {f === 'MISSING' && '🚨 '}
    {f === 'FOUND' && '✅ '}
    {f === 'CLOSED' && '📁 '}
    {f}
  </button>
))}
          </div>
          <input
            className="form-input mlist__search"
            placeholder="Search by name or Aadhaar..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {/* Content */}
        {loading ? (
          <div className="mlist__loading"><div className="spinner" /></div>
        ) : error ? (
          <div className="mlist__error">
            <p>⚠️ {error}</p>
            <button className="btn btn-primary" onClick={fetchPersons}>Retry</button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🔍</div>
            <div className="empty-state-title">No cases found</div>
            <div className="empty-state-text">
              {search ? 'Try a different search term' : 'No cases match the selected filter'}
            </div>
          </div>
        ) : (
          <div className="mlist__list">
            {filtered.map(p => (
              <PersonCard key={p.adhaar_number} person={p} onToast={showToast} />
            ))}
          </div>
        )}

      </div>

      {toast && <div className={`toast toast-${toast.type}`}>{toast.msg}</div>}
    </div>
  );
}

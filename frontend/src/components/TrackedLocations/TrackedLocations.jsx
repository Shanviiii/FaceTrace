import { useState, useEffect, useCallback } from 'react';
import './TrackedLocations.css';

const API = 'http://localhost:5000';

function LocationCard({ item, index }) {
  const loc  = item.location || {};
  const date = item.date ? new Date(item.date) : null;

  return (
    <div className="lcard card fade-up" style={{ animationDelay: `${index * 0.04}s` }}>
      <div className="lcard__index mono">#{String(index + 1).padStart(3, '0')}</div>

      <div className="lcard__body">
        <div className="lcard__top">
          <div>
            <div className="lcard__name">{item.name}</div>
            <div className="lcard__aadhaar mono">{item.adhaar_number}</div>
          </div>
          {date && (
            <div className="lcard__date">
              <div className="lcard__date-main">{date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</div>
              <div className="lcard__date-time mono">{date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })}</div>
            </div>
          )}
        </div>

        <div className="lcard__grid">
          {[
            { icon: '◉', label: 'CITY',        value: loc.city    || '—' },
            { icon: '◈', label: 'REGION',       value: loc.region  || '—' },
            { icon: '◇', label: 'COUNTRY',      value: loc.country || '—' },
            { icon: '⊕', label: 'COORDINATES',  value: loc.latitude && loc.longitude ? `${parseFloat(loc.latitude).toFixed(4)}, ${parseFloat(loc.longitude).toFixed(4)}` : '—', mono: true },
          ].map(({ icon, label, value, mono }) => (
            <div key={label} className="lcard__loc-item">
              <span className="lcard__loc-icon">{icon}</span>
              <div>
                <div className="lcard__loc-label">{label}</div>
                <div className={`lcard__loc-value ${mono ? 'mono' : ''}`}>{value}</div>
              </div>
            </div>
          ))}
        </div>

        {loc.latitude && loc.longitude && (
          <a className="lcard__maps-btn" href={`https://www.google.com/maps?q=${loc.latitude},${loc.longitude}`} target="_blank" rel="noreferrer">
            ⊕ OPEN IN GOOGLE MAPS →
          </a>
        )}
      </div>
    </div>
  );
}

export default function TrackedLocations() {
  const [locations, setLocations] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState('');
  const [search,    setSearch]    = useState('');
  const [inputVal,  setInputVal]  = useState('');

  const fetch_ = useCallback(async () => {
    try {
      setLoading(true);
      const url = search
        ? `${API}/api/foundlocation/getalllocations/${search}`
        : `${API}/api/foundlocation/getalllocations`;
      const data = await fetch(url).then(r => r.json());
      setLocations(Array.isArray(data) ? data : []);
      setError('');
    } catch { setError('Cannot connect to backend at port 5000.'); }
    finally  { setLoading(false); }
  }, [search]);

  useEffect(() => { fetch_(); }, [fetch_]);

  const doSearch = () => setSearch(inputVal.trim());
  const doClear  = () => { setSearch(''); setInputVal(''); };

  const uniquePersons = new Set(locations.map(l => l.adhaar_number)).size;
  const uniqueCities  = new Set(locations.map(l => l.location?.city).filter(Boolean)).size;

  return (
    <div className="tloc fade-in">
      <div className="container">

        <div className="tloc__header">
          <div>
            <span className="tag">DETECTION LOG</span>
            <h1 className="section-title" style={{ marginTop: 10 }}>TRACKED LOCATIONS</h1>
            <p className="section-subtitle">Every detection event logged by the AI surveillance system</p>
          </div>
          <button className="btn btn-outline" onClick={fetch_}>↻ REFRESH</button>
        </div>

        {/* Search */}
        <div className="tloc__search card">
          <span className="tloc__search-icon mono">⊕</span>
          <input
            className="tloc__search-input"
            placeholder="Search by Aadhaar to track a specific person..."
            value={inputVal}
            onChange={e => setInputVal(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && doSearch()}
          />
          {search && <button className="tloc__clear" onClick={doClear}>✕</button>}
          <button className="btn btn-primary tloc__search-btn" onClick={doSearch}>SEARCH</button>
        </div>

        {/* Summary */}
        {!search && locations.length > 0 && (
          <div className="tloc__summary">
            {[
              { val: locations.length, label: 'TOTAL DETECTIONS' },
              { val: uniquePersons,    label: 'UNIQUE PERSONS' },
              { val: uniqueCities,     label: 'CITIES DETECTED' },
              { val: locations[0]?.date ? new Date(locations[0].date).toLocaleDateString('en-IN', { day:'2-digit', month:'short' }) : '—', label: 'LATEST DETECTION' },
            ].map(({ val, label }) => (
              <div key={label} className="tloc__stat card">
                <div className="tloc__stat-val">{val}</div>
                <div className="tloc__stat-label">{label}</div>
              </div>
            ))}
          </div>
        )}

        {search && (
          <div className="tloc__filter-info mono">
            ⊕ FILTERING BY AADHAAR: {search} — {locations.length} RESULT{locations.length !== 1 ? 'S' : ''}
          </div>
        )}

        {/* Content */}
        {loading ? (
          <div className="tloc__loading">
            <div className="spinner" />
            <div className="mono" style={{ marginTop: 12, color: 'var(--cyan)', fontSize: 12, letterSpacing: '0.1em' }}>LOADING DETECTIONS...</div>
          </div>
        ) : error ? (
          <div className="tloc__error">
            <p>⚠ {error}</p>
            <button className="btn btn-outline" onClick={fetch_}>RETRY</button>
          </div>
        ) : locations.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">⊕</div>
            <div className="empty-title">{search ? 'NO DETECTIONS FOUND' : 'NO DETECTIONS YET'}</div>
            <div className="empty-text">{search ? 'Try a different Aadhaar number' : 'Start the surveillance app to begin logging detections'}</div>
          </div>
        ) : (
          <div className="tloc__list">
            {locations.map((item, i) => (
              <LocationCard key={`${item.adhaar_number}_${i}`} item={item} index={i} />
            ))}
          </div>
        )}

      </div>
    </div>
  );
}

import { useState, useEffect, useCallback } from 'react';
import './AdminPanel.css';

const API = 'http://localhost:5000';

export default function AdminPanel() {
  const [isLoggedIn,   setIsLoggedIn]   = useState(false);
  const [password,     setPassword]     = useState('');
  const [loginError,   setLoginError]   = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [requests,     setRequests]     = useState([]);
  const [loading,      setLoading]      = useState(false);
  const [filter,       setFilter]       = useState('PENDING');
  const [toast,        setToast]        = useState(null);
  const [rejectModal,  setRejectModal]  = useState(null);
  const [adminNote,    setAdminNote]    = useState('');
  const [deleteModal,  setDeleteModal]  = useState(null);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  // ── Login ──────────────────────────────────────────────────────────────────
  const handleLogin = async e => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);
    try {
      const res  = await fetch(`${API}/api/requests/admin/login`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ password })
      });
      const data = await res.json();
      if (res.ok) {
        setIsLoggedIn(true);
        sessionStorage.setItem('ft_admin_pwd', password);
      } else {
        setLoginError(data.error || 'Incorrect password');
      }
    } catch { setLoginError('Cannot connect to backend'); }
    finally   { setLoginLoading(false); }
  };

  // ── Fetch Requests ─────────────────────────────────────────────────────────
  const fetchRequests = useCallback(async () => {
    if (!isLoggedIn) return;
    const pwd = sessionStorage.getItem('ft_admin_pwd');
    try {
      setLoading(true);
      const url = filter === 'ALL'
        ? `${API}/api/requests/admin/all`
        : `${API}/api/requests/admin/all?status=${filter}`;
      const res  = await fetch(url, { headers: { 'x-admin-password': pwd } });
      const data = await res.json();
      if (res.ok) setRequests(Array.isArray(data) ? data : []);
      else if (res.status === 403) {
        setIsLoggedIn(false);
        sessionStorage.removeItem('ft_admin_pwd');
      }
    } catch { showToast('Failed to load requests', 'error'); }
    finally  { setLoading(false); }
  }, [isLoggedIn, filter]);

  useEffect(() => { fetchRequests(); }, [fetchRequests]);

  // ── Approve ────────────────────────────────────────────────────────────────
  const handleApprove = async (request) => {
    const pwd = sessionStorage.getItem('ft_admin_pwd');
    try {
      const res  = await fetch(`${API}/api/requests/admin/approve/${request._id}`, {
        method:  'PUT',
        headers: { 'Content-Type': 'application/json', 'x-admin-password': pwd },
        body:    JSON.stringify({ admin_note: '' })
      });
      const data = await res.json();
      if (res.ok) { showToast(data.message); fetchRequests(); }
      else          showToast(data.error, 'error');
    } catch { showToast('Action failed', 'error'); }
  };

  // ── Reject ─────────────────────────────────────────────────────────────────
  const handleReject = async () => {
    const pwd = sessionStorage.getItem('ft_admin_pwd');
    try {
      const res  = await fetch(`${API}/api/requests/admin/reject/${rejectModal._id}`, {
        method:  'PUT',
        headers: { 'Content-Type': 'application/json', 'x-admin-password': pwd },
        body:    JSON.stringify({ admin_note: adminNote })
      });
      const data = await res.json();
      if (res.ok) {
        showToast('Request rejected');
        setRejectModal(null); setAdminNote('');
        fetchRequests();
      } else showToast(data.error, 'error');
    } catch { showToast('Action failed', 'error'); }
  };

  // ── Delete Case ────────────────────────────────────────────────────────────
  const handleDeleteCase = async () => {
    const pwd = sessionStorage.getItem('ft_admin_pwd');
    try {
      const res  = await fetch(
        `${API}/api/requests/admin/delete-case/${deleteModal.adhaar_number}`,
        { method: 'DELETE', headers: { 'x-admin-password': pwd } }
      );
      const data = await res.json();
      if (res.ok) {
        showToast(data.message);
        setDeleteModal(null);
        fetchRequests();
      } else showToast(data.error, 'error');
    } catch { showToast('Delete failed', 'error'); }
  };

  const statusColors = {
    PENDING:  { bg: '#fef3c7', color: '#d97706', border: '#fde68a' },
    APPROVED: { bg: '#dcfce7', color: '#16a34a', border: '#bbf7d0' },
    REJECTED: { bg: '#fee2e2', color: '#dc2626', border: '#fecaca' },
  };

  // ── Login Screen ───────────────────────────────────────────────────────────
  if (!isLoggedIn) return (
    <div className="admin__login-wrap">
      <div className="admin__login-box">
        <div className="admin__login-icon">🔐</div>
        <h2 className="admin__login-title">Admin Panel</h2>
        <p className="admin__login-sub">Enter admin password to access case management</p>
        <form onSubmit={handleLogin} className="admin__login-form">
          <div className="form-group">
            <label className="form-label">Admin Password</label>
            <input
              className="form-input" type="password"
              value={password} onChange={e => setPassword(e.target.value)}
              placeholder="Enter admin password" required autoFocus
            />
          </div>
          {loginError && <div className="admin__login-error">⚠️ {loginError}</div>}
          <button className="btn btn-primary admin__login-btn" type="submit" disabled={loginLoading}>
            {loginLoading ? 'Verifying...' : 'Login as Admin'}
          </button>
        </form>
      </div>
    </div>
  );

  // ── Admin Dashboard ────────────────────────────────────────────────────────
  return (
    <div className="admin fade-in">
      <div className="container">

        {/* Header */}
        <div className="admin__header">
          <div>
            <span className="tag">ADMIN</span>
            <h1 className="section-title" style={{ marginTop: 10 }}>ADMIN PANEL</h1>
            <p className="section-subtitle">Review and manage case modification requests</p>
          </div>
          <div className="admin__header-right">
            <button className="btn btn-outline" onClick={fetchRequests}>↻ Refresh</button>
            <button className="btn btn-ghost" onClick={() => {
              setIsLoggedIn(false);
              sessionStorage.removeItem('ft_admin_pwd');
            }}>Logout</button>
          </div>
        </div>

        {/* Filter tabs */}
        <div className="admin__filters">
          {['PENDING', 'APPROVED', 'REJECTED', 'ALL'].map(f => (
            <button
              key={f}
              className={`admin__filter-btn ${filter === f ? 'active' : ''}`}
              onClick={() => setFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Requests list */}
        {loading ? (
          <div className="admin__loading"><div className="spinner" /></div>
        ) : requests.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📋</div>
            <div className="empty-title">No {filter !== 'ALL' ? filter.toLowerCase() : ''} requests</div>
            <div className="empty-text">
              {filter === 'PENDING' ? 'All caught up! No pending requests.' : 'No requests found.'}
            </div>
          </div>
        ) : (
          <div className="admin__list">
            {requests.map(req => (
              <div key={req._id} className="admin__card card">

                {/* Card header */}
                <div className="admin__card-header">
                  <div className="admin__card-left">
                    <h3 className="admin__person-name">{req.person_name}</h3>
                    <span className="admin__aadhaar mono">{req.adhaar_number}</span>
                  </div>
                  <div className="admin__card-badges">
                    {/* Status badge */}
                    <span className="admin__req-status" style={{
                      background: statusColors[req.status]?.bg || '#f1f5f9',
                      color:      statusColors[req.status]?.color || '#64748b',
                      border:     `1px solid ${statusColors[req.status]?.border || '#e2e8f0'}`
                    }}>
                      {req.status}
                    </span>
                    {/* Requested change badge */}
                    <span className="admin__req-type" style={{
                      background: req.requested_status === 'FOUND' ? '#dcfce7' : '#f1f5f9',
                      color:      req.requested_status === 'FOUND' ? '#16a34a' : '#64748b',
                      border:     `1px solid ${req.requested_status === 'FOUND' ? '#bbf7d0' : '#e2e8f0'}`
                    }}>
                      → Mark {req.requested_status}
                    </span>
                  </div>
                </div>

                {/* Requester info */}
                <div className="admin__requester-grid">
                  {[
                    { label: 'Requester Name', value: req.requester_name },
                    { label: 'Phone',          value: req.requester_phone },
                    { label: 'Relationship',   value: req.requester_relation },
                    { label: 'Submitted',      value: new Date(req.created_at).toLocaleString('en-IN') },
                  ].map(({ label, value }) => (
                    <div key={label} className="admin__req-info">
                      <span className="admin__req-label">{label}</span>
                      <span className="admin__req-value">{value}</span>
                    </div>
                  ))}
                </div>

                {/* Requester note */}
                {req.requester_note && (
                  <div className="admin__note">
                    <span className="admin__note-label">Note from requester:</span>
                    <span className="admin__note-text">"{req.requester_note}"</span>
                  </div>
                )}

                {/* Admin note */}
                {req.admin_note && (
                  <div className="admin__note admin__note--admin">
                    <span className="admin__note-label">Admin note:</span>
                    <span className="admin__note-text">"{req.admin_note}"</span>
                  </div>
                )}

                {/* ── Action buttons — shown on ALL cards ── */}
                <div className="admin__card-actions">

                  {/* Approve/Reject only for PENDING */}
                  {req.status === 'PENDING' && (
                    <>
                      <button className="btn btn-success admin__action-btn" onClick={() => handleApprove(req)}>
                        ✓ Approve — Mark {req.requested_status}
                      </button>
                      <button className="btn btn-danger admin__action-btn" onClick={() => { setRejectModal(req); setAdminNote(''); }}>
                        ✕ Reject Request
                      </button>
                    </>
                  )}

                  {/* Delete Case — ALWAYS visible for admin on every card */}
                  <button
                    className="btn admin__delete-case-btn"
                    onClick={() => setDeleteModal(req)}
                  >
                    🗑 Delete Case
                  </button>

                </div>

              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Reject Modal ── */}
      {rejectModal && (
        <div className="admin__modal-overlay" onClick={() => setRejectModal(null)}>
          <div className="admin__modal" onClick={e => e.stopPropagation()}>
            <h3 className="admin__modal-title">Reject Request</h3>
            <p className="admin__modal-sub">
              Rejecting request to mark <strong>{rejectModal.person_name}</strong> as {rejectModal.requested_status}
            </p>
            <div className="form-group" style={{ marginTop: 16 }}>
              <label className="form-label">Reason for rejection (optional)</label>
              <textarea
                className="form-input admin__modal-textarea"
                value={adminNote}
                onChange={e => setAdminNote(e.target.value)}
                placeholder="e.g. Insufficient evidence, unable to verify identity..."
              />
            </div>
            <div className="admin__modal-footer">
              <button className="btn btn-ghost" onClick={() => setRejectModal(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={handleReject}>Confirm Reject</button>
            </div>
          </div>
        </div>
      )}

      {/* ── Delete Case Modal ── */}
      {deleteModal && (
        <div className="admin__modal-overlay" onClick={() => setDeleteModal(null)}>
          <div className="admin__modal" onClick={e => e.stopPropagation()}>
            <div className="admin__delete-icon">⚠️</div>
            <h3 className="admin__modal-title">Delete Case Permanently</h3>
            <p className="admin__modal-sub">
              This will permanently delete <strong>{deleteModal.person_name}</strong> (Aadhaar: {deleteModal.adhaar_number}) and ALL their location detection history and requests. This cannot be undone.
            </p>
            <div className="admin__modal-footer">
              <button className="btn btn-ghost" onClick={() => setDeleteModal(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={handleDeleteCase}>
                Yes, Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && <div className={`toast toast-${toast.type}`}>{toast.msg}</div>}
    </div>
  );
}


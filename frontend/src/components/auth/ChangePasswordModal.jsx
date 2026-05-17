import React, { useState } from 'react';
import api from '../../utils/api';
import { useToast } from '../../context/ToastContext';

export default function ChangePasswordModal({ onClose }) {
  const showToast = useToast();
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async e => {
    e.preventDefault();
    if (form.newPassword !== form.confirm) { setError('Passwords do not match.'); return; }
    if (form.newPassword.length < 8) { setError('New password must be at least 8 characters.'); return; }
    setLoading(true);
    try {
      await api.put('/auth/change-password', { currentPassword: form.currentPassword, newPassword: form.newPassword });
      showToast('Password changed successfully!', 'success');
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to change password.');
    } finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <h2 style={{ fontFamily: 'var(--font-display)', marginBottom: 24 }}>Change Password</h2>
        {error && <div style={{ background:'rgba(192,57,43,0.15)', color:'#e74c3c', padding:'10px 14px', borderRadius:8, marginBottom:16, fontSize:14 }}>{error}</div>}
        <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:14 }}>
          <div>
            <label style={{ display:'block', marginBottom:6, fontSize:13, color:'var(--text-muted)' }}>Current Password</label>
            <input type="password" value={form.currentPassword} onChange={e => setForm({...form, currentPassword: e.target.value})} required />
          </div>
          <div>
            <label style={{ display:'block', marginBottom:6, fontSize:13, color:'var(--text-muted)' }}>New Password</label>
            <input type="password" value={form.newPassword} onChange={e => setForm({...form, newPassword: e.target.value})} required />
          </div>
          <div>
            <label style={{ display:'block', marginBottom:6, fontSize:13, color:'var(--text-muted)' }}>Confirm New Password</label>
            <input type="password" value={form.confirm} onChange={e => setForm({...form, confirm: e.target.value})} required />
          </div>
          <div style={{ display:'flex', gap:10, justifyContent:'flex-end', marginTop:8 }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Saving...' : 'Change Password'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

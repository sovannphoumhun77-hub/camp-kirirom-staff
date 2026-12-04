import { useState } from 'react';
import { Lock } from 'lucide-react';
import { authService } from '../services';
import { useAuth } from '../context/AuthContext';

export default function PortalLogin() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { loginSuccess, logout } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await authService.login({ username, password });
      if (res.role !== 'RECEPTIONIST' && res.role !== 'ADMIN') {
        logout();
        setError('This account does not have Staff Portal access.');
        return;
      }
      loginSuccess(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #eef6f1 0%, #dbece2 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div className="card" style={{ maxWidth: 420, width: '100%', padding: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
          <img src="/camp-logo.webp" alt="CAMP." style={{ width: 46, height: 46, borderRadius: 12, objectFit: 'cover', border: '1px solid #d4e4da' }} />
          <div>
            <div style={{ fontSize: 20, fontWeight: 800, color: '#103b28' }}>CAMP<span style={{ color: '#2d9d67' }}>.</span> Staff</div>
            <div style={{ fontSize: 12, color: 'var(--romdoul-muted)' }}>Front Desk Operations Portal</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#f2f8f5', padding: '10px 12px', borderRadius: 10, fontSize: 12, color: '#1b6d46', marginBottom: 16 }}>
          <Lock size={15} />
          <span>Authorized reception &amp; hotel staff only</span>
        </div>
        {error && <div className="badge badge-danger" style={{ width: '100%', borderRadius: 10, padding: '10px 12px', marginBottom: 14 }}>{error}</div>}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            <label style={{ fontSize: 13, fontWeight: 600 }}>Username or Email</label>
            <input className="input" required value={username} onChange={(e) => setUsername(e.target.value)} placeholder="staff" />
          </div>
          <div>
            <label style={{ fontSize: 13, fontWeight: 600 }}>Password</label>
            <input className="input" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
          </div>
          <button className="btn btn-primary" type="submit" disabled={loading} style={{ marginTop: 6 }}>
            {loading ? 'Signing in...' : 'Sign In to Staff Portal'}
          </button>
        </form>
      </div>
    </div>
  );
}

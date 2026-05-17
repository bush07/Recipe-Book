import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import styles from './LoginPage.module.css';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const showToast = useToast();
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [requireCaptcha, setRequireCaptcha] = useState(false);
  const [captchaVal, setCaptchaVal] = useState('');
  const CAPTCHA_ANSWER = '7'; // simple math captcha: 3+4=?

  const handleSubmit = async e => {
    e.preventDefault();
    if (requireCaptcha && captchaVal !== CAPTCHA_ANSWER) {
      setError('Incorrect CAPTCHA answer.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const user = await login(form.username, form.password);
      showToast(`Welcome back, ${user.fullName}!`, 'success');
      navigate(user.role === 'admin' ? '/admin' : '/member');
    } catch (err) {
      const data = err.response?.data;
      setError(data?.error || 'Login failed.');
      if (data?.requireCaptcha) setRequireCaptcha(true);
    } finally { setLoading(false); }
  };

  return (
    <div className={styles.page}>
      <div className={styles.left}>
        <div className={styles.overlay} />
        <div className={styles.leftContent}>
          <div className={styles.logo}>🍴 RecipeBook</div>
          <h1 className={styles.tagline}>Cook something <em>extraordinary</em> today.</h1>
        </div>
      </div>
      <div className={styles.right}>
        <div className={styles.form}>
          <Link to="/" className={styles.back}>← Back to Home</Link>
          <h2 className={styles.title}>Sign In</h2>
          <p className={styles.sub}>Enter your credentials to access your recipe collection.</p>

          <div className={styles.demo}>
            <strong>Demo Credentials:</strong>
            <div>Admin — <code>admin / Admin@123</code></div>
            <div>Member — <code>member1 / Ali19950520@</code></div>
          </div>

          {error && <div className={styles.error}>{error}</div>}

          <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:16 }}>
            <div>
              <label className={styles.label}>Username</label>
              <input type="text" value={form.username} onChange={e => setForm({...form, username: e.target.value})} required autoComplete="username" />
            </div>
            <div>
              <label className={styles.label}>Password</label>
              <input type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} required autoComplete="current-password" />
            </div>
            {requireCaptcha && (
              <div>
                <label className={styles.label}>CAPTCHA: What is 3 + 4?</label>
                <input type="text" value={captchaVal} onChange={e => setCaptchaVal(e.target.value)} placeholder="Enter answer" />
              </div>
            )}
            <button type="submit" className="btn btn-primary" style={{ width:'100%', justifyContent:'center', padding:'13px', fontSize:15 }} disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

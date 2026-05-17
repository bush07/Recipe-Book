import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import RecipeCard from '../components/recipes/RecipeCard';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import styles from './MemberDashboardPage.module.css';

export default function MemberDashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [submissions, setSubmissions] = useState({ approved: [], pending: [] });
  const [favCount, setFavCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/users/me/submissions'),
      api.get('/users/me/favorites')
    ]).then(([s, f]) => {
      setSubmissions(s.data);
      setFavCount(f.data.length);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const totalSubmissions = submissions.approved.length + submissions.pending.length;

  return (
    <div className={styles.page}>
      <Navbar />
      <div className={styles.content}>
        <div className={styles.welcome}>
          <div className={styles.avatar}>{user?.fullName[0]}</div>
          <div>
            <h1 className={styles.title}>Welcome back, <em>{user?.fullName.split(' ')[0]}</em>!</h1>
            <p className={styles.sub}>Here's a snapshot of your recipe activity</p>
          </div>
        </div>

        <div className={styles.statsRow}>
          <div className={styles.statCard}>
            <span className={styles.statNum}>{totalSubmissions}</span>
            <span className={styles.statLabel}>Recipes Submitted</span>
            <span className={styles.statSub}>{submissions.approved.length} approved · {submissions.pending.length} pending</span>
          </div>
          <div className={styles.statCard} style={{ borderColor:'rgba(231,76,60,0.3)' }}>
            <span className={styles.statNum} style={{ color:'#e74c3c' }}>{favCount}</span>
            <span className={styles.statLabel}>Favorites Saved</span>
            <span className={styles.statSub}>recipes you love</span>
          </div>
        </div>

        <div className={styles.actions}>
          <button className="btn btn-primary" style={{ padding:'14px 28px', fontSize:15 }} onClick={() => navigate('/add-recipe')}>
            + Add New Recipe
          </button>
          <button className="btn btn-secondary" style={{ padding:'14px 28px', fontSize:15 }} onClick={() => navigate('/favorites')}>
            ❤ View Favorites
          </button>
          <button className="btn btn-secondary" style={{ padding:'14px 28px', fontSize:15 }} onClick={() => navigate('/dashboard')}>
            🍽 Browse All Recipes
          </button>
        </div>

        {loading ? (
          <div style={{ textAlign:'center', padding:'40px 0' }}><div className="spinner" /></div>
        ) : (
          <>
            {submissions.pending.length > 0 && (
              <div className={styles.section}>
                <h2 className={styles.sectionTitle}>⏳ Pending Approval</h2>
                <div className={styles.pendingList}>
                  {submissions.pending.map(r => (
                    <div key={r.id} className={styles.pendingItem}>
                      <img src={r.image} alt={r.name} className={styles.pendingImg} onError={e => { e.target.style.display='none'; }} />
                      <div>
                        <strong>{r.name}</strong>
                        <span style={{ display:'block', fontSize:13, color:'var(--text-muted)' }}>{r.cuisine} · {r.type}</span>
                      </div>
                      <span className="badge badge-gold" style={{ marginLeft:'auto' }}>Pending</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {submissions.approved.length > 0 && (
              <div className={styles.section}>
                <h2 className={styles.sectionTitle}>✅ Your Approved Recipes</h2>
                <div className={styles.recipeGrid}>
                  {submissions.approved.map(r => <RecipeCard key={r.id} recipe={r} viewMode="grid" />)}
                </div>
              </div>
            )}

            {totalSubmissions === 0 && (
              <div className={styles.empty}>
                <span style={{ fontSize:48 }}>👨‍🍳</span>
                <p>You haven't submitted any recipes yet.</p>
                <button className="btn btn-primary" onClick={() => navigate('/add-recipe')}>Submit Your First Recipe</button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import api from '../utils/api';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import styles from './AddRecipePage.module.css';

const INITIAL = {
  name: '', image: '', cuisine: '', type: 'Dinner', difficulty: 'Medium',
  time: '', description: '', ingredients: '', steps: '', nutritionBenefits: '', tips: ''
};

export default function AddRecipePage() {
  const navigate = useNavigate();
  const showToast = useToast();
  const { user } = useAuth();
  const [form, setForm] = useState(INITIAL);
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async e => {
    e.preventDefault();
    if (!form.name || !form.cuisine || !form.time || !form.ingredients || !form.steps) {
      showToast('Please fill in all required fields.', 'error');
      return;
    }
    setLoading(true);
    try {
      await api.post('/recipes', {
        ...form,
        ingredients: form.ingredients.split('\n').filter(Boolean),
        steps: form.steps.split('\n').filter(Boolean),
      });
      const isAdmin = user?.role === 'admin';
      showToast(isAdmin ? 'Recipe added successfully!' : 'Recipe submitted for admin approval!', 'success');
      navigate(isAdmin ? '/dashboard' : '/member');
    } catch (err) {
      showToast(err.response?.data?.error || 'Failed to submit recipe.', 'error');
    } finally { setLoading(false); }
  };

  return (
    <div className={styles.page}>
      <Navbar />
      <div className={styles.content}>
        <div className={styles.header}>
          <div>
            <h1 className={styles.title}>Add a New Recipe</h1>
            <p className={styles.sub}>
              {user?.role === 'admin'
                ? 'Your recipe will be published immediately.'
                : 'Your recipe will be reviewed by an admin before publishing.'}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn btn-secondary" onClick={() => setPreview(p => !p)}>
              {preview ? '✏ Edit' : '👁 Preview'}
            </button>
            <button className="btn btn-secondary" onClick={() => navigate(-1)}>Cancel</button>
          </div>
        </div>

        {preview ? (
          <PreviewPane form={form} />
        ) : (
          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.grid}>
              <div className={styles.left}>
                <section className={styles.section}>
                  <h2 className={styles.secTitle}>Basic Info</h2>
                  <Field label="Recipe Name *" required>
                    <input value={form.name} onChange={e => set('name', e.target.value)} placeholder="e.g. Spaghetti Carbonara" required />
                  </Field>
                  <Field label="Image URL">
                    <input value={form.image} onChange={e => set('image', e.target.value)} placeholder="https://..." />
                    {form.image && <img src={form.image} alt="preview" className={styles.imgPreview} onError={e => { e.target.style.display='none'; }} onLoad={e => { e.target.style.display='block'; }} style={{ display:'none' }} />}
                  </Field>
                  <Field label="Description">
                    <textarea rows={3} value={form.description} onChange={e => set('description', e.target.value)} placeholder="A short description of the dish..." />
                  </Field>
                </section>

                <section className={styles.section}>
                  <h2 className={styles.secTitle}>Details</h2>
                  <div className={styles.twoCol}>
                    <Field label="Cuisine *">
                      <input value={form.cuisine} onChange={e => set('cuisine', e.target.value)} placeholder="e.g. Italian" required />
                    </Field>
                    <Field label="Cooking Time (min) *">
                      <input type="number" min="1" value={form.time} onChange={e => set('time', e.target.value)} placeholder="30" required />
                    </Field>
                  </div>
                  <div className={styles.twoCol}>
                    <Field label="Meal Type">
                      <select value={form.type} onChange={e => set('type', e.target.value)}>
                        {['Breakfast','Lunch','Dinner','Dessert','Snack'].map(t => <option key={t}>{t}</option>)}
                      </select>
                    </Field>
                    <Field label="Difficulty">
                      <select value={form.difficulty} onChange={e => set('difficulty', e.target.value)}>
                        {['Easy','Medium','Hard'].map(d => <option key={d}>{d}</option>)}
                      </select>
                    </Field>
                  </div>
                </section>
              </div>

              <div className={styles.right}>
                <section className={styles.section}>
                  <h2 className={styles.secTitle}>Ingredients *</h2>
                  <p className={styles.hint}>One ingredient per line</p>
                  <textarea rows={10} value={form.ingredients} onChange={e => set('ingredients', e.target.value)}
                    placeholder={"200g spaghetti\n100g pancetta\n2 eggs\n50g Parmesan\nBlack pepper\nSalt"} required />
                </section>

                <section className={styles.section}>
                  <h2 className={styles.secTitle}>Instructions *</h2>
                  <p className={styles.hint}>One step per line</p>
                  <textarea rows={8} value={form.steps} onChange={e => set('steps', e.target.value)}
                    placeholder={"Boil pasta in salted water.\nFry pancetta until crispy.\nWhisk eggs with cheese.\nCombine and serve."} required />
                </section>

                <section className={styles.section}>
                  <h2 className={styles.secTitle}>Extra Info</h2>
                  <Field label="Nutrition Benefits">
                    <textarea rows={2} value={form.nutritionBenefits} onChange={e => set('nutritionBenefits', e.target.value)} placeholder="High in protein, rich in calcium..." />
                  </Field>
                  <Field label="Chef's Tips">
                    <textarea rows={2} value={form.tips} onChange={e => set('tips', e.target.value)} placeholder="Pro tips for perfect results..." />
                  </Field>
                </section>
              </div>
            </div>

            <div className={styles.submitRow}>
              <button type="submit" className="btn btn-primary" style={{ padding:'14px 40px', fontSize:15 }} disabled={loading}>
                {loading ? 'Submitting...' : (user?.role === 'admin' ? '✓ Publish Recipe' : '→ Submit for Approval')}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

function Field({ label, required, children }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <label style={{ display:'block', fontSize:13, color:'var(--text-muted)', marginBottom:6 }}>
        {label}{required && <span style={{ color:'var(--accent)' }}> *</span>}
      </label>
      {children}
    </div>
  );
}

function PreviewPane({ form }) {
  const ingreds = form.ingredients.split('\n').filter(Boolean);
  const steps = form.steps.split('\n').filter(Boolean);
  return (
    <div className={styles.preview}>
      {form.image && <img src={form.image} alt={form.name} className={styles.previewImg} />}
      <h2 style={{ fontFamily:'var(--font-display)', fontSize:32, margin:'16px 0 8px' }}>{form.name || 'Recipe Title'}</h2>
      <div style={{ display:'flex', gap:8, flexWrap:'wrap', marginBottom:12 }}>
        {form.cuisine && <span className="badge badge-gold">{form.cuisine}</span>}
        {form.type && <span className="badge badge-blue">{form.type}</span>}
        {form.difficulty && <span className={`badge ${form.difficulty==='Easy'?'badge-green':form.difficulty==='Hard'?'badge-red':'badge-gold'}`}>{form.difficulty}</span>}
        {form.time && <span style={{ fontSize:13, color:'var(--text-muted)' }}>⏱ {form.time} min</span>}
      </div>
      {form.description && <p style={{ color:'var(--text-muted)', marginBottom:20 }}>{form.description}</p>}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1.5fr', gap:32 }}>
        <div>
          <h3 style={{ fontFamily:'var(--font-display)', color:'var(--accent)', marginBottom:12 }}>Ingredients</h3>
          <ul style={{ listStyle:'none', display:'flex', flexDirection:'column', gap:6 }}>
            {ingreds.map((i,idx) => <li key={idx} style={{ padding:'8px 12px', background:'var(--surface2)', borderRadius:6, fontSize:14 }}>• {i}</li>)}
          </ul>
        </div>
        <div>
          <h3 style={{ fontFamily:'var(--font-display)', color:'var(--accent)', marginBottom:12 }}>Instructions</h3>
          <ol style={{ listStyle:'none', display:'flex', flexDirection:'column', gap:10 }}>
            {steps.map((s,idx) => (
              <li key={idx} style={{ display:'flex', gap:12, padding:'12px', background:'var(--surface)', border:'1px solid var(--border)', borderRadius:8, fontSize:14 }}>
                <span style={{ flexShrink:0, width:24, height:24, background:'var(--accent)', color:'#0f0e0b', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700, fontSize:12 }}>{idx+1}</span>
                {s}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}

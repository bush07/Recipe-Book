import React, { useState, useEffect } from 'react';
import Navbar from '../components/common/Navbar';
import api from '../utils/api';
import { useToast } from '../context/ToastContext';
import styles from './AdminDashboardPage.module.css';

function StatCard({ icon, label, value, accent }) {
  return (
    <div className={styles.statCard} style={accent ? { borderColor: 'var(--accent)' } : {}}>
      <span className={styles.statIcon}>{icon}</span>
      <div>
        <div className={styles.statValue}>{value}</div>
        <div className={styles.statLabel}>{label}</div>
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  const showToast = useToast();
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState({});
  const [users, setUsers] = useState([]);
  const [pending, setPending] = useState([]);
  const [recipes, setRecipes] = useState([]);
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [rejFeedback, setRejFeedback] = useState('');
  const [showAddUser, setShowAddUser] = useState(false);
  const [newUser, setNewUser] = useState({ username:'', fullName:'', dob:'', role:'member' });
  const [createdUser, setCreatedUser] = useState(null);
  const [showAddRecipe, setShowAddRecipe] = useState(false);
  const [editRecipe, setEditRecipe] = useState(null);
  const [newRecipe, setNewRecipe] = useState({ name:'', image:'', ingredients:'', steps:'', time:'', difficulty:'Medium', type:'Dinner', cuisine:'', description:'', nutritionBenefits:'' });

  const load = async () => {
    try {
      const [s, u, p, r] = await Promise.all([
        api.get('/users/admin/stats'),
        api.get('/users'),
        api.get('/recipes/pending/all'),
        api.get('/recipes', { params: { limit: 100 } })
      ]);
      setStats(s.data);
      setUsers(u.data);
      setPending(p.data.recipes);
      setRecipes(r.data.recipes);
    } catch { showToast('Failed to load data.', 'error'); }
  };

  useEffect(() => { load(); }, []);

  const approveRecipe = async id => {
    try {
      await api.post(`/recipes/pending/${id}/approve`);
      showToast('Recipe approved!', 'success');
      setSelectedRecipe(null);
      load();
    } catch { showToast('Failed to approve.', 'error'); }
  };

  const rejectRecipe = async id => {
    try {
      await api.post(`/recipes/pending/${id}/reject`, { feedback: rejFeedback });
      showToast('Recipe rejected.', 'info');
      setSelectedRecipe(null);
      setRejFeedback('');
      load();
    } catch { showToast('Failed to reject.', 'error'); }
  };

  const deleteRecipe = async id => {
    if (!confirm('Delete this recipe?')) return;
    try {
      await api.delete(`/recipes/${id}`);
      showToast('Recipe deleted.', 'success');
      load();
    } catch { showToast('Failed to delete.', 'error'); }
  };

  const deleteUser = async id => {
    if (!confirm('Delete this user?')) return;
    try {
      await api.delete(`/users/${id}`);
      showToast('User deleted.', 'success');
      load();
    } catch (e) { showToast(e.response?.data?.error || 'Failed to delete user.', 'error'); }
  };

  const promoteUser = async (id, currentRole) => {
    const role = currentRole === 'admin' ? 'member' : 'admin';
    try {
      await api.put(`/users/${id}/role`, { role });
      showToast(`User role updated to ${role}.`, 'success');
      load();
    } catch (e) { showToast(e.response?.data?.error || 'Failed.', 'error'); }
  };

  const addUser = async () => {
    try {
      const { data } = await api.post('/users', newUser);
      setCreatedUser(data);
      showToast('User created!', 'success');
      setNewUser({ username:'', fullName:'', dob:'', role:'member' });
      load();
    } catch (e) { showToast(e.response?.data?.error || 'Failed.', 'error'); }
  };

  const addRecipe = async () => {
    try {
      await api.post('/recipes', { ...newRecipe,
        ingredients: newRecipe.ingredients.split('\n').filter(Boolean),
        steps: newRecipe.steps.split('\n').filter(Boolean)
      });
      showToast('Recipe added!', 'success');
      setShowAddRecipe(false);
      setNewRecipe({ name:'', image:'', ingredients:'', steps:'', time:'', difficulty:'Medium', type:'Dinner', cuisine:'', description:'', nutritionBenefits:'' });
      load();
    } catch (e) { showToast(e.response?.data?.error || 'Failed.', 'error'); }
  };

  const saveEdit = async () => {
    try {
      await api.put(`/recipes/${editRecipe.id}`, editRecipe);
      showToast('Recipe updated!', 'success');
      setEditRecipe(null);
      load();
    } catch { showToast('Failed to update.', 'error'); }
  };

  const TABS = [
    { id: 'overview', label: '📊 Overview' },
    { id: 'pending', label: `⏳ Pending (${pending.length})` },
    { id: 'recipes', label: '🍽 Recipes' },
    { id: 'users', label: '👥 Users' },
  ];

  return (
    <div className={styles.page}>
      <Navbar />
      <div className={styles.content}>
        <div className={styles.header}>
          <h1 className={styles.title}>Admin Dashboard</h1>
        </div>

        <div className={styles.tabs}>
          {TABS.map(t => (
            <button key={t.id} className={`${styles.tab} ${tab === t.id ? styles.activeTab : ''}`} onClick={() => setTab(t.id)}>{t.label}</button>
          ))}
        </div>

        {/* OVERVIEW */}
        {tab === 'overview' && (
          <div className={styles.overview}>
            <div className={styles.statsGrid}>
              <StatCard icon="🍽" label="Total Recipes" value={stats.totalRecipes} accent />
              <StatCard icon="⏳" label="Pending Approvals" value={stats.pendingRecipes} />
              <StatCard icon="👥" label="Total Users" value={stats.totalUsers} />
              <StatCard icon="👑" label="Admins" value={stats.totalAdmins} />
            </div>
            {pending.length > 0 && (
              <div className={styles.pendingAlert}>
                <span>🔔</span>
                <span>You have <strong>{pending.length}</strong> recipe(s) awaiting approval.</span>
                <button className="btn btn-primary" onClick={() => setTab('pending')}>Review Now →</button>
              </div>
            )}
          </div>
        )}

        {/* PENDING */}
        {tab === 'pending' && (
          <div>
            {pending.length === 0 ? (
              <div className={styles.empty}>✅ No pending recipes</div>
            ) : (
              <div className={styles.recipeList}>
                {pending.map(r => (
                  <div key={r.id} className={styles.recipeRow}>
                    <img src={r.image} alt={r.name} className={styles.recipeThumb} onError={e => { e.target.style.display='none'; }} />
                    <div className={styles.recipeInfo}>
                      <strong>{r.name}</strong>
                      <span className={styles.meta}>by {r.submittedBy} · {r.cuisine} · {r.type} · {r.time} min</span>
                      <p style={{ fontSize:13, color:'var(--text-muted)', marginTop:4 }}>{r.description}</p>
                    </div>
                    <div className={styles.actions}>
                      <button className="btn btn-secondary" onClick={() => setSelectedRecipe(r)}>View Details</button>
                      <button className="btn btn-success" onClick={() => approveRecipe(r.id)}>✓ Approve</button>
                      <button className="btn btn-danger" onClick={() => rejectRecipe(r.id)}>✗ Reject</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* RECIPES */}
        {tab === 'recipes' && (
          <div>
            <div style={{ display:'flex', justifyContent:'flex-end', marginBottom:16 }}>
              <button className="btn btn-primary" onClick={() => setShowAddRecipe(true)}>+ Add Recipe</button>
            </div>
            <div className={styles.recipeList}>
              {recipes.map(r => (
                <div key={r.id} className={styles.recipeRow}>
                  <img src={r.image} alt={r.name} className={styles.recipeThumb} onError={e => { e.target.style.display='none'; }} />
                  <div className={styles.recipeInfo}>
                    <strong>{r.name}</strong>
                    <span className={styles.meta}>{r.cuisine} · {r.type} · {r.difficulty} · {r.time} min</span>
                  </div>
                  <div className={styles.actions}>
                    <button className="btn btn-secondary" onClick={() => setEditRecipe({...r, ingredients: r.ingredients?.join('\n'), steps: r.steps?.join('\n')})}>✏ Edit</button>
                    <button className="btn btn-danger" onClick={() => deleteRecipe(r.id)}>🗑 Delete</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* USERS */}
        {tab === 'users' && (
          <div>
            <div style={{ display:'flex', justifyContent:'flex-end', marginBottom:16 }}>
              <button className="btn btn-primary" onClick={() => setShowAddUser(true)}>+ Add User</button>
            </div>
            <div className={styles.recipeList}>
              {users.map(u => (
                <div key={u.id} className={styles.recipeRow}>
                  <div className={styles.userAvatar}>{u.fullName[0]}</div>
                  <div className={styles.recipeInfo}>
                    <strong>{u.fullName}</strong>
                    <span className={styles.meta}>@{u.username} · DOB: {u.dob}</span>
                  </div>
                  <div className={styles.actions}>
                    <span className={`badge ${u.role === 'admin' ? 'badge-gold' : 'badge-blue'}`}>{u.role}</span>
                    <button className="btn btn-secondary" onClick={() => promoteUser(u.id, u.role)}>
                      {u.role === 'admin' ? '↓ Demote' : '↑ Promote'}
                    </button>
                    <button className="btn btn-danger" onClick={() => deleteUser(u.id)}>🗑</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Recipe Detail Modal (pending) */}
      {selectedRecipe && (
        <div className="modal-overlay" onClick={() => setSelectedRecipe(null)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 600 }}>
            <h2 style={{ fontFamily:'var(--font-display)', marginBottom:16 }}>{selectedRecipe.name}</h2>
            <p style={{ color:'var(--text-muted)', marginBottom:12 }}>{selectedRecipe.description}</p>
            <div style={{ display:'flex', gap:8, flexWrap:'wrap', marginBottom:12 }}>
              <span className="badge badge-gold">{selectedRecipe.cuisine}</span>
              <span className="badge badge-blue">{selectedRecipe.type}</span>
              <span className="badge badge-green">{selectedRecipe.difficulty}</span>
              <span style={{ color:'var(--text-muted)', fontSize:13 }}>⏱ {selectedRecipe.time} min</span>
            </div>
            <div style={{ marginBottom:16 }}>
              <strong style={{ fontSize:13 }}>Rejection Feedback (optional):</strong>
              <textarea rows={3} value={rejFeedback} onChange={e => setRejFeedback(e.target.value)} placeholder="Reason for rejection..." style={{ marginTop:8, width:'100%' }} />
            </div>
            <div style={{ display:'flex', gap:10, justifyContent:'flex-end' }}>
              <button className="btn btn-secondary" onClick={() => setSelectedRecipe(null)}>Close</button>
              <button className="btn btn-danger" onClick={() => rejectRecipe(selectedRecipe.id)}>✗ Reject</button>
              <button className="btn btn-success" onClick={() => approveRecipe(selectedRecipe.id)}>✓ Approve</button>
            </div>
          </div>
        </div>
      )}

      {/* Add User Modal */}
      {showAddUser && (
        <div className="modal-overlay" onClick={() => { setShowAddUser(false); setCreatedUser(null); }}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2 style={{ fontFamily:'var(--font-display)', marginBottom:20 }}>Add New User</h2>
            {createdUser ? (
              <div>
                <div style={{ background:'rgba(39,174,96,0.1)', border:'1px solid rgba(39,174,96,0.3)', borderRadius:10, padding:16, marginBottom:16 }}>
                  <p style={{ color:'#2ecc71', marginBottom:8 }}>✅ User created successfully!</p>
                  <p style={{ fontSize:13, color:'var(--text-muted)' }}>Default password: <code style={{ background:'var(--surface2)', padding:'2px 8px', borderRadius:4, color:'var(--accent)' }}>{createdUser.defaultPassword}</code></p>
                  <p style={{ fontSize:12, color:'var(--text-dim)', marginTop:6 }}>Share this password with the user. They can change it after login.</p>
                </div>
                <button className="btn btn-primary" style={{ width:'100%', justifyContent:'center' }} onClick={() => { setShowAddUser(false); setCreatedUser(null); }}>Done</button>
              </div>
            ) : (
              <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
                {[['Username', 'username', 'text'], ['Full Name', 'fullName', 'text'], ['Date of Birth', 'dob', 'date']].map(([label, key, type]) => (
                  <div key={key}>
                    <label style={{ display:'block', fontSize:13, color:'var(--text-muted)', marginBottom:6 }}>{label}</label>
                    <input type={type} value={newUser[key]} onChange={e => setNewUser({...newUser, [key]: e.target.value})} />
                  </div>
                ))}
                <div>
                  <label style={{ display:'block', fontSize:13, color:'var(--text-muted)', marginBottom:6 }}>Role</label>
                  <select value={newUser.role} onChange={e => setNewUser({...newUser, role: e.target.value})}>
                    <option value="member">Member</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                <div style={{ display:'flex', gap:10, justifyContent:'flex-end', marginTop:8 }}>
                  <button className="btn btn-secondary" onClick={() => setShowAddUser(false)}>Cancel</button>
                  <button className="btn btn-primary" onClick={addUser}>Create User</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Add Recipe Modal */}
      {showAddRecipe && (
        <div className="modal-overlay" onClick={() => setShowAddRecipe(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth:600 }}>
            <h2 style={{ fontFamily:'var(--font-display)', marginBottom:20 }}>Add New Recipe</h2>
            <RecipeForm recipe={newRecipe} onChange={setNewRecipe} onSave={addRecipe} onCancel={() => setShowAddRecipe(false)} />
          </div>
        </div>
      )}

      {/* Edit Recipe Modal */}
      {editRecipe && (
        <div className="modal-overlay" onClick={() => setEditRecipe(null)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth:600 }}>
            <h2 style={{ fontFamily:'var(--font-display)', marginBottom:20 }}>Edit Recipe</h2>
            <RecipeForm recipe={editRecipe} onChange={setEditRecipe} onSave={saveEdit} onCancel={() => setEditRecipe(null)} />
          </div>
        </div>
      )}
    </div>
  );
}

function RecipeForm({ recipe, onChange, onSave, onCancel }) {
  const F = (key, label, type='text', rows) => (
    <div>
      <label style={{ display:'block', fontSize:13, color:'var(--text-muted)', marginBottom:6 }}>{label}</label>
      {rows ? <textarea rows={rows} value={recipe[key] || ''} onChange={e => onChange({...recipe, [key]: e.target.value})} /> :
        <input type={type} value={recipe[key] || ''} onChange={e => onChange({...recipe, [key]: e.target.value})} />}
    </div>
  );
  return (
    <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
      {F('name', 'Recipe Name')}
      {F('image', 'Image URL')}
      {F('description', 'Description', 'text', 2)}
      {F('ingredients', 'Ingredients (one per line)', 'text', 4)}
      {F('steps', 'Steps (one per line)', 'text', 4)}
      <div className="grid-2">
        {F('time', 'Time (minutes)', 'number')}
        {F('cuisine', 'Cuisine')}
      </div>
      <div className="grid-2">
        <div>
          <label style={{ display:'block', fontSize:13, color:'var(--text-muted)', marginBottom:6 }}>Meal Type</label>
          <select value={recipe.type || 'Dinner'} onChange={e => onChange({...recipe, type: e.target.value})}>
            {['Breakfast','Lunch','Dinner','Dessert','Snack'].map(t => <option key={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label style={{ display:'block', fontSize:13, color:'var(--text-muted)', marginBottom:6 }}>Difficulty</label>
          <select value={recipe.difficulty || 'Medium'} onChange={e => onChange({...recipe, difficulty: e.target.value})}>
            {['Easy','Medium','Hard'].map(d => <option key={d}>{d}</option>)}
          </select>
        </div>
      </div>
      {F('nutritionBenefits', 'Nutrition Benefits', 'text', 2)}
      <div style={{ display:'flex', gap:10, justifyContent:'flex-end', marginTop:8 }}>
        <button className="btn btn-secondary" onClick={onCancel}>Cancel</button>
        <button className="btn btn-primary" onClick={onSave}>Save Recipe</button>
      </div>
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import RecipeCard from '../components/recipes/RecipeCard';
import Navbar from '../components/common/Navbar';
import api from '../utils/api';
import styles from './CuisinePage.module.css';

// Sample data for cuisine page (works without login)
const SAMPLE_RECIPES = {
  Italian: [{ id:'r001', name:'Spaghetti Carbonara', image:'https://images.unsplash.com/photo-1612874742237-6526221588e3?w=600', difficulty:'Medium', time:'25', type:'Dinner', cuisine:'Italian', description:'Classic Roman pasta with creamy egg sauce.', ingredientsCount:'8' }],
  Indian: [{ id:'r002', name:'Butter Chicken', image:'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=600', difficulty:'Medium', time:'45', type:'Dinner', cuisine:'Indian', description:'A rich creamy tomato-based curry.', ingredientsCount:'10' }],
};

export default function CuisinePage() {
  const { name } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      api.get('/recipes', { params: { cuisine: name, limit: 50 } })
        .then(r => setRecipes(r.data.recipes))
        .catch(() => setRecipes(SAMPLE_RECIPES[name] || []))
        .finally(() => setLoading(false));
    } else {
      // Show sample data without auth
      setTimeout(() => {
        setRecipes(SAMPLE_RECIPES[name] || []);
        setLoading(false);
      }, 400);
    }
  }, [name, user]);

  return (
    <div className={styles.page}>
      <Navbar />
      <div className={styles.banner}>
        <div className={styles.bannerOverlay} />
        <div className={styles.bannerContent}>
          <button className="btn btn-secondary" onClick={() => navigate(-1)}>← Back</button>
          <h1 className={styles.title}>{name} Cuisine</h1>
          <p className={styles.sub}>{recipes.length} recipes available</p>
        </div>
      </div>
      <div className={styles.content}>
        {loading ? (
          <div style={{ textAlign:'center', padding:'60px 0' }}><div className="spinner" /></div>
        ) : recipes.length === 0 ? (
          <div style={{ textAlign:'center', padding:'60px 0', color:'var(--text-muted)' }}>
            <p style={{ fontSize:48 }}>🍽</p>
            <p>No recipes found for {name} cuisine yet.</p>
            {!user && <button className="btn btn-primary" style={{ marginTop:16 }} onClick={() => navigate('/login')}>Login to see more</button>}
          </div>
        ) : (
          <div className={styles.grid}>
            {recipes.map(r => <RecipeCard key={r.id} recipe={r} viewMode="grid" />)}
          </div>
        )}
      </div>
    </div>
  );
}

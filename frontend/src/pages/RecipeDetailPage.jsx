import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import api from '../utils/api';
import { useToast } from '../context/ToastContext';
import styles from './RecipeDetailPage.module.css';

export default function RecipeDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const showToast = useToast();
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isFav, setIsFav] = useState(false);

  useEffect(() => {
    api.get(`/recipes/${id}`)
      .then(r => setRecipe(r.data))
      .catch(() => { showToast('Recipe not found.', 'error'); navigate('/dashboard'); })
      .finally(() => setLoading(false));
    api.get('/users/me/favorites')
      .then(r => setIsFav(r.data.some(fav => fav.id === id)))
      .catch(() => {});
  }, [id]);

  const toggleFav = async () => {
    try {
      if (isFav) {
        await api.delete(`/users/me/favorites/${id}`);
        showToast('Removed from favorites', 'info');
      } else {
        await api.post(`/users/me/favorites/${id}`);
        showToast('Added to favorites ❤️', 'success');
      }
      setIsFav(!isFav);
    } catch { showToast('Failed to update favorites.', 'error'); }
  };

  if (loading) return <><Navbar /><div style={{display:'flex',alignItems:'center',justifyContent:'center',height:'60vh'}}><div className="spinner" /></div></>;
  if (!recipe) return null;

  return (
    <div className={styles.page}>
      <Navbar />
      <div className={styles.hero} style={{ backgroundImage: `url(${recipe.image})` }}>
        <div className={styles.heroOverlay} />
        <div className={styles.heroContent}>
          <button className="btn btn-secondary" onClick={() => navigate(-1)} style={{ marginBottom: 20 }}>← Back</button>
          <div className={styles.badges}>
            <span className="badge badge-gold">{recipe.cuisine}</span>
            <span className="badge badge-blue">{recipe.type}</span>
            <span className={`badge ${recipe.difficulty === 'Easy' ? 'badge-green' : recipe.difficulty === 'Hard' ? 'badge-red' : 'badge-gold'}`}>{recipe.difficulty}</span>
          </div>
          <h1 className={styles.title}>{recipe.name}</h1>
          <div className={styles.meta}>
            <span>⏱ {recipe.time} minutes</span>
            <span>🧂 {recipe.ingredientsCount} ingredients</span>
            <span>👤 By {recipe.submittedBy}</span>
          </div>
          <button className={`btn ${isFav ? 'btn-danger' : 'btn-primary'}`} onClick={toggleFav} style={{ marginTop: 16 }}>
            {isFav ? '❤️ Remove from Favorites' : '🤍 Add to Favorites'}
          </button>
        </div>
      </div>

      <div className={styles.body}>
        <div className={styles.left}>
          <section className={styles.section}>
            <h2 className={styles.secTitle}>About this Recipe</h2>
            <p className={styles.desc}>{recipe.description}</p>
          </section>
          <section className={styles.section}>
            <h2 className={styles.secTitle}>Ingredients</h2>
            <ul className={styles.ingredList}>
              {(recipe.ingredients || []).map((ing, i) => (
                <li key={i} className={styles.ingredItem}>
                  <span className={styles.bullet}>•</span>
                  {ing}
                </li>
              ))}
            </ul>
          </section>
        </div>
        <div className={styles.right}>
          <section className={styles.section}>
            <h2 className={styles.secTitle}>Instructions</h2>
            <ol className={styles.stepList}>
              {(recipe.steps || []).map((step, i) => (
                <li key={i} className={styles.step}>
                  <span className={styles.stepNum}>{i + 1}</span>
                  <p>{step}</p>
                </li>
              ))}
            </ol>
          </section>
          {recipe.nutritionBenefits && (
            <section className={styles.section}>
              <h2 className={styles.secTitle}>Nutrition Benefits</h2>
              <div className={styles.nutrition}>
                <span>🥗</span>
                <p>{recipe.nutritionBenefits}</p>
              </div>
            </section>
          )}
          {recipe.tips && (
            <section className={styles.section}>
              <h2 className={styles.secTitle}>Chef's Tips</h2>
              <div className={styles.nutrition} style={{borderColor:'rgba(201,168,76,0.3)'}}>
                <span>💡</span>
                <p>{recipe.tips}</p>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

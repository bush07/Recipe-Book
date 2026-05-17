import React, { useEffect, useState } from 'react';
import Navbar from '../components/common/Navbar';
import RecipeCard from '../components/recipes/RecipeCard';
import api from '../utils/api';
import { useToast } from '../context/ToastContext';
import styles from './FavoritesPage.module.css';

export default function FavoritesPage() {
  const showToast = useToast();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    api.get('/users/me/favorites')
      .then(r => setFavorites(r.data))
      .catch(() => showToast('Failed to load favorites.', 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const removeFavorite = async id => {
    try {
      await api.delete(`/users/me/favorites/${id}`);
      setFavorites(prev => prev.filter(r => r.id !== id));
      showToast('Removed from favorites.', 'info');
    } catch { showToast('Failed to remove.', 'error'); }
  };

  return (
    <div className={styles.page}>
      <Navbar />
      <div className={styles.content}>
        <div className={styles.header}>
          <h1 className={styles.title}>❤ My Favorites</h1>
          <p className={styles.sub}>{favorites.length} saved recipes</p>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '80px 0' }}><div className="spinner" /></div>
        ) : favorites.length === 0 ? (
          <div className={styles.empty}>
            <span style={{ fontSize: 56 }}>🤍</span>
            <p>No favorites yet. Explore recipes and save the ones you love!</p>
          </div>
        ) : (
          <div className={styles.grid}>
            {favorites.map(r => (
              <RecipeCard
                key={r.id}
                recipe={r}
                viewMode="grid"
                isFavorite={true}
                onFavorite={removeFavorite}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

import React, { useState, useEffect, useCallback } from 'react';
import Navbar from '../components/common/Navbar';
import RecipeCard from '../components/recipes/RecipeCard';
import SearchFilter from '../components/recipes/SearchFilter';
import api from '../utils/api';
import { useToast } from '../context/ToastContext';
import styles from './DashboardPage.module.css';

const PAGE_SIZE = 12;

export default function DashboardPage() {
  const showToast = useToast();
  const [recipes, setRecipes] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState(() => window.innerWidth < 768 ? 'list' : 'grid');
  const [favorites, setFavorites] = useState([]);
  const [filters, setFilters] = useState({});

  const fetchFavorites = async () => {
    try {
      const { data } = await api.get('/users/me/favorites');
      setFavorites(data.map(r => r.id));
    } catch {}
  };

  const fetchRecipes = useCallback(async (f = filters, p = page) => {
    setLoading(true);
    try {
      const params = { page: p, limit: PAGE_SIZE, ...f };
      const { data } = await api.get('/recipes', { params });
      setRecipes(data.recipes);
      setTotal(data.total);
    } catch { showToast('Failed to load recipes.', 'error'); }
    finally { setLoading(false); }
  }, [filters, page]);

  useEffect(() => { fetchRecipes(); fetchFavorites(); }, [page]);

  const handleFilter = f => {
    setFilters(f);
    setPage(1);
    fetchRecipes(f, 1);
  };

  const toggleFavorite = async id => {
    try {
      if (favorites.includes(id)) {
        await api.delete(`/users/me/favorites/${id}`);
        setFavorites(prev => prev.filter(f => f !== id));
        showToast('Removed from favorites', 'info');
      } else {
        await api.post(`/users/me/favorites/${id}`);
        setFavorites(prev => [...prev, id]);
        showToast('Added to favorites ❤️', 'success');
      }
    } catch { showToast('Failed to update favorites.', 'error'); }
  };

  const totalPages = Math.ceil(total / PAGE_SIZE);

  return (
    <div className={styles.page}>
      <Navbar />
      <div className={styles.content}>
        <div className={styles.header}>
          <div>
            <h1 className={styles.title}>All Recipes</h1>
            <p className={styles.sub}>{total} recipes available</p>
          </div>
          <div className={styles.viewToggle}>
            <button className={`${styles.toggleBtn} ${viewMode === 'grid' ? styles.active : ''}`} onClick={() => setViewMode('grid')}>⊞ Grid</button>
            <button className={`${styles.toggleBtn} ${viewMode === 'list' ? styles.active : ''}`} onClick={() => setViewMode('list')}>☰ List</button>
          </div>
        </div>

        <SearchFilter onFilter={handleFilter} />

        {loading ? (
          <div style={{ padding: '80px 0', textAlign: 'center' }}><div className="spinner" /></div>
        ) : recipes.length === 0 ? (
          <div className={styles.empty}>
            <span style={{ fontSize: 48 }}>🍽</span>
            <p>No recipes found. Try adjusting your filters.</p>
          </div>
        ) : (
          <>
            <div className={viewMode === 'grid' ? styles.gridView : styles.listView}>
              {recipes.map(r => (
                <RecipeCard key={r.id} recipe={r} viewMode={viewMode}
                  isFavorite={favorites.includes(r.id)}
                  onFavorite={toggleFavorite}
                />
              ))}
            </div>
            {totalPages > 1 && (
              <div className={styles.pagination}>
                <button className="btn btn-secondary" onClick={() => setPage(p => p - 1)} disabled={page === 1}>← Prev</button>
                <span className={styles.pageInfo}>Page {page} of {totalPages}</span>
                <button className="btn btn-secondary" onClick={() => setPage(p => p + 1)} disabled={page === totalPages}>Next →</button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

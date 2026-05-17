import React from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './RecipeCard.module.css';

const DIFFICULTY_BADGE = { Easy: 'badge-green', Medium: 'badge-gold', Hard: 'badge-red' };

export default function RecipeCard({ recipe, onFavorite, isFavorite, viewMode = 'grid' }) {
  const navigate = useNavigate();

  if (viewMode === 'list') {
    return (
      <div className={styles.listCard} onClick={() => navigate(`/recipe/${recipe.id}`)}>
        <img src={recipe.image} alt={recipe.name} className={styles.listImg} onError={e => { e.target.src = 'https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=300'; }} />
        <div className={styles.listContent}>
          <div className={styles.listMeta}>
            <span className={`badge ${DIFFICULTY_BADGE[recipe.difficulty] || 'badge-blue'}`}>{recipe.difficulty}</span>
            <span className="badge badge-blue">{recipe.type}</span>
            <span className="badge badge-gold">{recipe.cuisine}</span>
          </div>
          <h3 className={styles.listTitle}>{recipe.name}</h3>
          <p className={styles.listDesc}>{recipe.description}</p>
          <div className={styles.listFooter}>
            <span>⏱ {recipe.time} min</span>
            <span>🧂 {recipe.ingredientsCount} ingredients</span>
            {onFavorite && (
              <button className={styles.favBtn} onClick={e => { e.stopPropagation(); onFavorite(recipe.id); }}>
                {isFavorite ? '❤️' : '🤍'} {isFavorite ? 'Saved' : 'Save'}
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Grid / flip card
  return (
    <div className={styles.flipWrapper}>
      <div className={styles.flipInner}>
        {/* Front */}
        <div className={styles.front} onClick={() => navigate(`/recipe/${recipe.id}`)}>
          <img src={recipe.image} alt={recipe.name} className={styles.img} onError={e => { e.target.src = 'https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=400'; }} />
          <div className={styles.frontContent}>
            <div className={styles.metaRow}>
              <span className={`badge ${DIFFICULTY_BADGE[recipe.difficulty] || 'badge-blue'}`}>{recipe.difficulty}</span>
              <span className={styles.time}>⏱ {recipe.time}m</span>
            </div>
            <h3 className={styles.title}>{recipe.name}</h3>
            <span className={styles.cuisine}>{recipe.cuisine}</span>
          </div>
          {onFavorite && (
            <button className={styles.favOverlay} onClick={e => { e.stopPropagation(); onFavorite(recipe.id); }}>
              {isFavorite ? '❤️' : '🤍'}
            </button>
          )}
        </div>
        {/* Back */}
        <div className={styles.back}>
          <h3 className={styles.backTitle}>{recipe.name}</h3>
          <p className={styles.backDesc}>{recipe.description}</p>
          <div className={styles.backMeta}>
            <span>🍽 {recipe.type}</span>
            <span>🧂 {recipe.ingredientsCount} ingredients</span>
          </div>
          <button className="btn btn-primary" style={{width:'100%', marginTop:'auto'}} onClick={() => navigate(`/recipe/${recipe.id}`)}>View Recipe →</button>
        </div>
      </div>
    </div>
  );
}

import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import styles from './HomePage.module.css';

const CUISINES = [
  { name: 'Italian', emoji: '🍝', img: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=300' },
  { name: 'Indian', emoji: '🍛', img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=300' },
  { name: 'Chinese', emoji: '🥢', img: 'https://images.unsplash.com/photo-1525755662778-989d0524087e?w=300' },
  { name: 'Mexican', emoji: '🌮', img: 'https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=300' },
  { name: 'Japanese', emoji: '🍱', img: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=300' },
  { name: 'French', emoji: '🥐', img: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=300' },
  { name: 'American', emoji: '🍔', img: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=300' },
  { name: 'Mediterranean', emoji: '🫒', img: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=300' },
];

export default function HomePage() {
  const navigate = useNavigate();
  return (
    <div className={styles.page}>
      <div className={styles.hero}>
        <div className={styles.heroOverlay} />
        <div className={styles.heroContent}>
          <p className={styles.heroTag}>Your Personal Kitchen Companion</p>
          <h1 className={styles.heroTitle}>
            Discover<br />
            <em>Extraordinary</em><br />
            Recipes
          </h1>
          <p className={styles.heroSub}>From quick weeknight dinners to weekend feasts — curated recipes from cuisines around the world.</p>
          <div className={styles.heroActions}>
            <Link to="/login" className="btn btn-primary" style={{ fontSize: 16, padding: '14px 32px' }}>Get Started</Link>
            <button className="btn btn-secondary" onClick={() => document.getElementById('cuisines').scrollIntoView({ behavior: 'smooth' })}>Browse Cuisines ↓</button>
          </div>
        </div>
      </div>

      <div id="cuisines" className={styles.cuisinesSection}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Explore by Cuisine</h2>
          <p className={styles.sectionSub}>Dive into a world of flavors</p>
        </div>
        <div className={styles.cuisineGrid}>
          {CUISINES.map(c => (
            <div key={c.name} className={styles.cuisineCard} onClick={() => navigate(`/cuisine/${c.name}`)}>
              <img src={c.img} alt={c.name} className={styles.cuisineImg} onError={e => { e.target.style.display='none'; }} />
              <div className={styles.cuisineOverlay} />
              <div className={styles.cuisineLabel}>
                <span className={styles.cuisineEmoji}>{c.emoji}</span>
                <span>{c.name}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <footer className={styles.footer}>
        <span>🍴 RecipeBook v2.0</span>
        <span>·</span>
        <span>Built with React + Node.js</span>
      </footer>
    </div>
  );
}

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import ChangePasswordModal from '../auth/ChangePasswordModal';
import styles from './Navbar.module.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const showToast = useToast();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [showChangePw, setShowChangePw] = useState(false);

  const handleLogout = async () => {
    await logout();
    showToast('Logged out successfully', 'success');
    navigate('/');
  };

  return (
    <>
      <nav className={styles.nav}>
        <Link to={user ? '/dashboard' : '/'} className={styles.logo}>
          <span className={styles.logoIcon}>🍴</span>
          <span className={styles.logoText}>RecipeBook</span>
        </Link>

        {user && (
          <div className={styles.links}>
            <Link to="/dashboard" className={styles.link}>Recipes</Link>
            {user.role === 'admin' && <Link to="/admin" className={styles.link}>Admin</Link>}
            {user.role === 'member' && <Link to="/member" className={styles.link}>My Dashboard</Link>}
            <Link to="/favorites" className={styles.link}>❤ Favorites</Link>
            <Link to="/add-recipe" className={styles.link}>+ Add Recipe</Link>
          </div>
        )}

        <div className={styles.right}>
          {user ? (
            <div className={styles.userMenu}>
              <button className={styles.userBtn} onClick={() => setMenuOpen(o => !o)}>
                <span className={styles.avatar}>{user.fullName[0]}</span>
                <span>{user.fullName}</span>
                <span className={`badge ${user.role === 'admin' ? 'badge-gold' : 'badge-blue'}`}>{user.role}</span>
                <span style={{fontSize:10}}>▼</span>
              </button>
              {menuOpen && (
                <div className={styles.dropdown}>
                  <button onClick={() => { setShowChangePw(true); setMenuOpen(false); }}>Change Password</button>
                  <button onClick={handleLogout} style={{color:'#e74c3c'}}>Logout</button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="btn btn-primary">Login</Link>
          )}
        </div>
      </nav>
      {showChangePw && <ChangePasswordModal onClose={() => setShowChangePw(false)} />}
    </>
  );
}

import React, { useState } from 'react';
import styles from './SearchFilter.module.css';

const MEAL_TYPES = ['Breakfast', 'Lunch', 'Dinner', 'Dessert', 'Snack'];
const DIFFICULTIES = ['Easy', 'Medium', 'Hard'];
const TIME_RANGES = [
  { label: 'Under 15 min', min: 0, max: 15 },
  { label: 'Under 30 min', min: 0, max: 30 },
  { label: '30–60 min', min: 30, max: 60 },
  { label: 'Over 60 min', min: 60, max: 999 },
];

export default function SearchFilter({ onFilter }) {
  const [search, setSearch] = useState('');
  const [mealType, setMealType] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [timeRange, setTimeRange] = useState('');

  const apply = () => {
    const selected = TIME_RANGES.find(r => r.label === timeRange);
    onFilter({
      search,
      mealType,
      difficulty,
      minTime: selected?.min,
      maxTime: selected?.max,
    });
  };

  const reset = () => {
    setSearch(''); setMealType(''); setDifficulty(''); setTimeRange('');
    onFilter({});
  };

  return (
    <div className={styles.container}>
      <div className={styles.searchRow}>
        <div className={styles.searchWrap}>
          <span className={styles.searchIcon}>🔍</span>
          <input
            type="text" placeholder="Search recipes..."
            value={search} onChange={e => setSearch(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && apply()}
            className={styles.searchInput}
          />
        </div>
        <button className="btn btn-primary" onClick={apply}>Search</button>
        <button className="btn btn-secondary" onClick={reset}>Reset</button>
      </div>
      <div className={styles.filters}>
        <select value={mealType} onChange={e => setMealType(e.target.value)}>
          <option value="">All Meal Types</option>
          {MEAL_TYPES.map(m => <option key={m}>{m}</option>)}
        </select>
        <select value={difficulty} onChange={e => setDifficulty(e.target.value)}>
          <option value="">All Difficulties</option>
          {DIFFICULTIES.map(d => <option key={d}>{d}</option>)}
        </select>
        <select value={timeRange} onChange={e => setTimeRange(e.target.value)}>
          <option value="">Any Time</option>
          {TIME_RANGES.map(r => <option key={r.label}>{r.label}</option>)}
        </select>
      </div>
    </div>
  );
}

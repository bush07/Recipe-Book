const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const { RECIPES, PENDING_RECIPES, USERS } = require('../db');
const { requireAuth, requireAdmin } = require('../middleware/auth');

// Helper: filter recipes
function filterRecipes(recipes, query) {
  let result = [...recipes];
  const { searchQuery, mealType, cookingTimeRange, difficultyLevel } = query;

  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    result = result.filter(r =>
      r.name.toLowerCase().includes(q) || r.description.toLowerCase().includes(q)
    );
  }
  if (mealType && mealType.length) {
    const types = Array.isArray(mealType) ? mealType : [mealType];
    result = result.filter(r => types.includes(r.type));
  }
  if (cookingTimeRange && cookingTimeRange.length === 2) {
    const [min, max] = cookingTimeRange;
    result = result.filter(r => Number(r.time) >= min && Number(r.time) <= max);
  }
  if (difficultyLevel) {
    result = result.filter(r => r.difficulty === difficultyLevel);
  }
  return result;
}

// GET /api/recipes — all approved recipes, with optional filters
router.get('/', requireAuth, (req, res) => {
  const { search, mealType, minTime, maxTime, difficulty, cuisine, page = 1, limit = 12 } = req.query;
  let results = RECIPES.filter(r => r.status === 'approved');

  if (search) {
    const q = search.toLowerCase();
    results = results.filter(r => r.name.toLowerCase().includes(q) || r.description.toLowerCase().includes(q));
  }
  if (mealType) results = results.filter(r => r.type === mealType);
  if (difficulty) results = results.filter(r => r.difficulty === difficulty);
  if (cuisine) results = results.filter(r => r.cuisine.toLowerCase() === cuisine.toLowerCase());
  if (minTime) results = results.filter(r => Number(r.time) >= Number(minTime));
  if (maxTime) results = results.filter(r => Number(r.time) <= Number(maxTime));

  const total = results.length;
  const start = (Number(page) - 1) * Number(limit);
  const paginated = results.slice(start, start + Number(limit));

  res.json({ recipes: paginated, total, page: Number(page), limit: Number(limit) });
});

// POST /api/recipes/search — structured search payload
router.post('/search', requireAuth, (req, res) => {
  const approved = RECIPES.filter(r => r.status === 'approved');
  const results = filterRecipes(approved, req.body);
  res.json({ recipes: results, total: results.length });
});

// GET /api/recipes/cuisines — distinct cuisines
router.get('/cuisines', (req, res) => {
  const cuisines = [...new Set(RECIPES.filter(r => r.status === 'approved').map(r => r.cuisine))];
  res.json(cuisines);
});

// GET /api/recipes/:id
router.get('/:id', requireAuth, (req, res) => {
  const recipe = RECIPES.find(r => r.id === req.params.id && r.status === 'approved');
  if (!recipe) return res.status(404).json({ error: 'Recipe not found.' });
  res.json(recipe);
});

// POST /api/recipes — submit new recipe
router.post('/', requireAuth, (req, res) => {
  const { name, image, ingredients, steps, time, difficulty, type, cuisine, description, nutritionBenefits, tips } = req.body;
  if (!name || !ingredients || !steps || !time || !type || !cuisine)
    return res.status(400).json({ error: 'Missing required fields.' });

  const recipe = {
    id: uuidv4(),
    name, image: image || 'https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=600',
    ingredients: Array.isArray(ingredients) ? ingredients : ingredients.split('\n'),
    ingredientsCount: String(Array.isArray(ingredients) ? ingredients.length : ingredients.split('\n').length),
    steps: Array.isArray(steps) ? steps : steps.split('\n'),
    time: String(time), difficulty: difficulty || 'Medium',
    type, cuisine, description: description || '', nutritionBenefits: nutritionBenefits || '',
    tips: tips || '',
    status: req.user.role === 'admin' ? 'approved' : 'pending',
    submittedBy: req.user.username
  };

  if (req.user.role === 'admin') {
    RECIPES.push(recipe);
  } else {
    PENDING_RECIPES.push(recipe);
  }

  res.status(201).json({ message: req.user.role === 'admin' ? 'Recipe added.' : 'Recipe submitted for approval.', recipe });
});

// PUT /api/recipes/:id — admin only
router.put('/:id', requireAdmin, (req, res) => {
  const idx = RECIPES.findIndex(r => r.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Recipe not found.' });
  RECIPES[idx] = { ...RECIPES[idx], ...req.body, id: req.params.id };
  res.json({ message: 'Recipe updated.', recipe: RECIPES[idx] });
});

// DELETE /api/recipes/:id — admin only
router.delete('/:id', requireAdmin, (req, res) => {
  const idx = RECIPES.findIndex(r => r.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Recipe not found.' });
  RECIPES.splice(idx, 1);
  res.json({ message: 'Recipe deleted.' });
});

// GET /api/recipes/pending/all — admin only
router.get('/pending/all', requireAdmin, (req, res) => {
  res.json({ recipes: PENDING_RECIPES, total: PENDING_RECIPES.length });
});

// POST /api/recipes/pending/:id/approve — admin only
router.post('/pending/:id/approve', requireAdmin, (req, res) => {
  const idx = PENDING_RECIPES.findIndex(r => r.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Pending recipe not found.' });
  const [recipe] = PENDING_RECIPES.splice(idx, 1);
  recipe.status = 'approved';
  RECIPES.push(recipe);
  res.json({ message: 'Recipe approved.', recipe });
});

// POST /api/recipes/pending/:id/reject — admin only
router.post('/pending/:id/reject', requireAdmin, (req, res) => {
  const idx = PENDING_RECIPES.findIndex(r => r.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Pending recipe not found.' });
  const [recipe] = PENDING_RECIPES.splice(idx, 1);
  recipe.status = 'rejected';
  recipe.rejectionFeedback = req.body.feedback || '';
  res.json({ message: 'Recipe rejected.', recipe });
});

module.exports = router;

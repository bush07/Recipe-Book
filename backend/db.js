// In-memory "database" — replace with PostgreSQL/MySQL in production
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

// ─── Seed Data ────────────────────────────────────────────────────────────────

const RECIPES = [
  {
    id: "r001", name: "Spaghetti Carbonara", image: "https://images.unsplash.com/photo-1612874742237-6526221588e3?w=600",
    ingredients: ["200g spaghetti", "100g pancetta", "2 large eggs", "50g Pecorino Romano", "50g Parmesan", "2 cloves garlic", "Black pepper", "Salt"],
    ingredientsCount: "8",
    steps: ["Boil pasta in salted water.", "Fry pancetta with garlic until crispy.", "Whisk eggs with cheese.", "Combine hot pasta with pancetta, remove from heat, add egg mixture.", "Season generously with black pepper and serve."],
    time: "25", difficulty: "Medium", type: "Dinner", cuisine: "Italian",
    description: "A classic Roman pasta dish with a rich, creamy sauce made from eggs and cheese — no cream needed!",
    nutritionBenefits: "High in protein and calcium. Eggs provide essential vitamins B12 and D.",
    status: "approved", submittedBy: "admin"
  },
  {
    id: "r002", name: "Butter Chicken", image: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=600",
    ingredients: ["500g chicken breast", "200ml tomato puree", "150ml heavy cream", "2 tbsp butter", "1 onion", "3 cloves garlic", "1 tsp garam masala", "1 tsp cumin", "1 tsp turmeric", "Salt"],
    ingredientsCount: "10",
    steps: ["Marinate chicken in spices for 30 mins.", "Sauté onion and garlic in butter.", "Add tomato puree and cook 10 mins.", "Add cream and simmer.", "Add grilled chicken and serve with naan."],
    time: "45", difficulty: "Medium", type: "Dinner", cuisine: "Indian",
    description: "A rich, mildly spiced Indian curry with a velvety tomato-cream sauce. A crowd-pleaser!",
    nutritionBenefits: "Rich in protein and antioxidants from tomatoes. Turmeric has anti-inflammatory properties.",
    status: "approved", submittedBy: "admin"
  },
  {
    id: "r003", name: "Avocado Toast", image: "https://images.unsplash.com/photo-1541519227354-08fa5d50c820?w=600",
    ingredients: ["2 slices sourdough bread", "1 ripe avocado", "1 lemon", "Red pepper flakes", "Salt", "Olive oil", "2 eggs (optional)"],
    ingredientsCount: "7",
    steps: ["Toast the bread until golden.", "Mash avocado with lemon juice and salt.", "Spread avocado on toast.", "Top with red pepper flakes and a drizzle of olive oil.", "Add poached egg if desired."],
    time: "10", difficulty: "Easy", type: "Breakfast", cuisine: "American",
    description: "The quintessential modern breakfast — creamy avocado on crunchy toast, infinitely customizable.",
    nutritionBenefits: "Loaded with healthy fats, fiber, and potassium. Great source of vitamins E and K.",
    status: "approved", submittedBy: "admin"
  },
  {
    id: "r004", name: "Kung Pao Chicken", image: "https://images.unsplash.com/photo-1525755662778-989d0524087e?w=600",
    ingredients: ["400g chicken thighs", "50g peanuts", "3 dried chilies", "3 cloves garlic", "1 tsp ginger", "2 tbsp soy sauce", "1 tbsp rice vinegar", "1 tsp sugar", "Cornstarch", "Sesame oil"],
    ingredientsCount: "10",
    steps: ["Marinate chicken in soy sauce and cornstarch.", "Stir-fry chilies, garlic, and ginger.", "Add chicken and cook through.", "Add peanuts and sauce.", "Toss and serve over steamed rice."],
    time: "30", difficulty: "Medium", type: "Dinner", cuisine: "Chinese",
    description: "A fiery, nutty Sichuan stir-fry with tender chicken and crunchy peanuts.",
    nutritionBenefits: "Lean protein from chicken. Peanuts provide healthy fats and magnesium.",
    status: "approved", submittedBy: "admin"
  },
  {
    id: "r005", name: "Greek Salad", image: "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=600",
    ingredients: ["3 tomatoes", "1 cucumber", "1 red onion", "200g feta cheese", "100g Kalamata olives", "Olive oil", "Oregano", "Salt", "Lemon juice"],
    ingredientsCount: "9",
    steps: ["Chop tomatoes, cucumber, and onion roughly.", "Combine in a large bowl.", "Add olives and crumble feta on top.", "Drizzle with olive oil and lemon juice.", "Season with oregano and salt."],
    time: "15", difficulty: "Easy", type: "Lunch", cuisine: "Mediterranean",
    description: "A vibrant, fresh salad bursting with Mediterranean flavors — simple, healthy, and satisfying.",
    nutritionBenefits: "Rich in vitamins C and K. Feta provides calcium and olives offer heart-healthy monounsaturated fats.",
    status: "approved", submittedBy: "admin"
  },
  {
    id: "r006", name: "Chocolate Lava Cake", image: "https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=600",
    ingredients: ["200g dark chocolate", "100g butter", "4 eggs", "100g sugar", "50g flour", "Cocoa powder", "Vanilla extract", "Salt"],
    ingredientsCount: "8",
    steps: ["Melt chocolate and butter together.", "Whisk eggs and sugar until pale.", "Fold in chocolate mixture, flour, and salt.", "Pour into greased ramekins.", "Bake at 200°C for 12 minutes. Center should be molten."],
    time: "25", difficulty: "Hard", type: "Dessert", cuisine: "French",
    description: "An indulgent molten chocolate dessert with a gooey center. Pure decadence in every bite.",
    nutritionBenefits: "Dark chocolate is rich in antioxidants and flavonoids that support heart health.",
    status: "approved", submittedBy: "admin"
  },
  {
    id: "r007", name: "Tacos al Pastor", image: "https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=600",
    ingredients: ["500g pork shoulder", "3 dried guajillo chilies", "1 chipotle pepper", "1 pineapple", "Corn tortillas", "Onion", "Cilantro", "Lime", "Achiote paste"],
    ingredientsCount: "9",
    steps: ["Marinate pork in chili-achiote blend overnight.", "Roast pork on vertical spit or oven.", "Slice thin and serve on tortillas.", "Top with diced pineapple, onion, and cilantro.", "Squeeze fresh lime juice over tacos."],
    time: "60", difficulty: "Hard", type: "Dinner", cuisine: "Mexican",
    description: "Mexico City's iconic street taco — marinated pork with sweet pineapple on soft corn tortillas.",
    nutritionBenefits: "Good source of B vitamins and zinc from pork. Pineapple adds vitamin C and bromelain.",
    status: "approved", submittedBy: "admin"
  },
  {
    id: "r008", name: "Miso Soup", image: "https://images.unsplash.com/photo-1547592166-23ac45744acd?w=600",
    ingredients: ["4 cups dashi stock", "3 tbsp white miso paste", "200g silken tofu", "2 tbsp wakame seaweed", "2 spring onions", "Salt"],
    ingredientsCount: "6",
    steps: ["Heat dashi stock until simmering.", "Whisk in miso paste off the heat.", "Add cubed tofu and rehydrated wakame.", "Ladle into bowls.", "Garnish with sliced spring onions."],
    time: "15", difficulty: "Easy", type: "Snack", cuisine: "Japanese",
    description: "A warming, umami-rich Japanese soup — comforting, light, and ready in minutes.",
    nutritionBenefits: "Probiotics from fermented miso support gut health. Tofu is an excellent plant-based protein.",
    status: "approved", submittedBy: "admin"
  },
  {
    id: "r009", name: "Pancakes", image: "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=600",
    ingredients: ["200g flour", "2 tsp baking powder", "2 tbsp sugar", "1 tsp salt", "250ml milk", "2 eggs", "3 tbsp melted butter", "Vanilla extract"],
    ingredientsCount: "8",
    steps: ["Mix dry ingredients in a bowl.", "Whisk wet ingredients separately.", "Combine wet and dry gently — don't overmix.", "Cook on a hot greased skillet until bubbles form, then flip.", "Serve with maple syrup and fruit."],
    time: "20", difficulty: "Easy", type: "Breakfast", cuisine: "American",
    description: "Fluffy, golden American pancakes — the ultimate weekend breakfast comfort food.",
    nutritionBenefits: "Provides energy-boosting carbohydrates. Eggs add protein and essential amino acids.",
    status: "approved", submittedBy: "admin"
  },
  {
    id: "r010", name: "Chicken Tikka Masala", image: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=600",
    ingredients: ["600g chicken breast", "400ml canned tomatoes", "200ml heavy cream", "1 onion", "4 cloves garlic", "1 tbsp ginger", "2 tsp garam masala", "1 tsp paprika", "1 tsp cumin", "Yogurt", "Oil"],
    ingredientsCount: "11",
    steps: ["Marinate chicken in yogurt and spices for 2 hours.", "Grill or broil chicken until charred.", "Sauté onion, garlic, ginger.", "Add tomatoes and spices, simmer 15 mins.", "Add cream and chicken, cook 10 more minutes."],
    time: "50", difficulty: "Medium", type: "Dinner", cuisine: "Indian",
    description: "Arguably the world's favourite curry — chargrilled chicken in a creamy, spiced tomato sauce.",
    nutritionBenefits: "Excellent source of lean protein. Tomatoes provide lycopene, a powerful antioxidant.",
    status: "approved", submittedBy: "admin"
  },
  {
    id: "r011", name: "Caesar Salad", image: "https://images.unsplash.com/photo-1550304943-4f24f54ddde9?w=600",
    ingredients: ["1 head romaine lettuce", "50g Parmesan", "100g croutons", "3 tbsp Caesar dressing", "1 lemon", "Black pepper", "Anchovy fillets (optional)"],
    ingredientsCount: "7",
    steps: ["Wash and chop romaine lettuce.", "Make or use store-bought Caesar dressing.", "Toss lettuce with dressing.", "Add croutons and shaved Parmesan.", "Finish with lemon juice and cracked pepper."],
    time: "15", difficulty: "Easy", type: "Lunch", cuisine: "American",
    description: "The timeless Caesar — crisp romaine, umami dressing, and crunchy croutons. A salad legend.",
    nutritionBenefits: "Romaine is rich in vitamin A and folate. Anchovies provide omega-3 fatty acids.",
    status: "approved", submittedBy: "admin"
  },
  {
    id: "r012", name: "Beef Ramen", image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=600",
    ingredients: ["200g ramen noodles", "500ml beef broth", "150g beef slices", "2 soft-boiled eggs", "Nori", "Spring onions", "Bamboo shoots", "Soy sauce", "Mirin", "Sesame oil"],
    ingredientsCount: "10",
    steps: ["Simmer broth with soy sauce and mirin.", "Cook noodles per package instructions.", "Sear beef slices briefly.", "Assemble: noodles in broth, top with beef, egg halved, nori.", "Drizzle sesame oil and garnish with spring onions."],
    time: "40", difficulty: "Medium", type: "Dinner", cuisine: "Japanese",
    description: "A deeply satisfying bowl of rich beef broth, springy noodles, and perfectly layered toppings.",
    nutritionBenefits: "Rich in collagen from broth, iron from beef, and protein from eggs.",
    status: "approved", submittedBy: "admin"
  }
];

// Hash password for seeds
const SALT = bcrypt.genSaltSync(10);

const USERS = [
  {
    id: uuidv4(),
    username: "admin",
    fullName: "Admin User",
    dob: "1990-01-01",
    passwordHash: bcrypt.hashSync("Admin@123", SALT),
    role: "admin",
    locked: false,
    failedAttempts: 0,
    lockUntil: null,
    favorites: []
  },
  {
    id: uuidv4(),
    username: "member1",
    fullName: "Alice Johnson",
    dob: "1995-05-20",
    passwordHash: bcrypt.hashSync("Ali19950520@", SALT),
    role: "member",
    locked: false,
    failedAttempts: 0,
    lockUntil: null,
    favorites: ["r001", "r003"]
  }
];

const SESSIONS = {}; // sessionId -> { userId, createdAt }
const PENDING_RECIPES = []; // submitted but not yet approved

module.exports = { RECIPES, USERS, SESSIONS, PENDING_RECIPES, uuidv4, bcrypt, SALT };

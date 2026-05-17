# 🍴 Recipe Book — Full-Stack Web Application

A production-style recipe management platform with role-based authentication, admin moderation, and a rich browsing experience.

---

## 🚀 Tech Stack

| Layer     | Technology                              |
|-----------|-----------------------------------------|
| Frontend  | React 18, React Router v6, CSS Modules  |
| Backend   | Node.js, Express.js                     |
| Auth      | Session-based (UUID tokens, in-memory)  |
| Styling   | Custom CSS with Playfair Display font   |
| HTTP      | Axios (frontend), Express (backend)     |

---

## 📁 Project Structure

```
recipe-book/
├── backend/
│   ├── db.js                  # In-memory store (seed data)
│   ├── server.js              # Express entry point
│   ├── middleware/
│   │   └── auth.js            # Session auth + role guards
│   └── routes/
│       ├── auth.js            # Login, logout, change-password
│       ├── recipes.js         # CRUD + approval workflow
│       └── users.js           # User management + favorites
├── frontend/
│   ├── index.html
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx            # Routes
│       ├── index.css          # Global styles + design tokens
│       ├── context/
│       │   ├── AuthContext.jsx
│       │   └── ToastContext.jsx
│       ├── utils/
│       │   └── api.js         # Axios instance
│       ├── components/
│       │   ├── common/        # Navbar, modals
│       │   ├── auth/          # ChangePasswordModal
│       │   └── recipes/       # RecipeCard (flip), SearchFilter
│       └── pages/
│           ├── HomePage.jsx
│           ├── LoginPage.jsx
│           ├── DashboardPage.jsx
│           ├── RecipeDetailPage.jsx
│           ├── CuisinePage.jsx
│           ├── AdminDashboardPage.jsx
│           ├── MemberDashboardPage.jsx
│           ├── FavoritesPage.jsx
│           └── AddRecipePage.jsx
└── package.json               # Root scripts
```

---

## ⚙️ Setup & Running

### 1. Install dependencies

```bash
# From the project root
npm run install:all

# OR manually:
cd backend && npm install
cd ../frontend && npm install
```

### 2. Start the backend

```bash
cd backend
npm run dev       # with nodemon (auto-reload)
# or
npm start         # production mode
```

Backend runs on: **http://localhost:5000**

### 3. Start the frontend

```bash
cd frontend
npm run dev
```

Frontend runs on: **http://localhost:3000**

> The Vite dev server proxies `/api` requests to `http://localhost:5000` automatically.

---

## 🔐 Demo Credentials

| Role   | Username  | Password       |
|--------|-----------|----------------|
| Admin  | `admin`   | `Admin@123`    |
| Member | `member1` | `Ali19950520@` |

---

## 🌟 Features

### Authentication
- Session-based login (UUID token stored in localStorage)
- Rate limiting: 5 failed attempts → 15-minute lock
- CAPTCHA prompt after 3 failed attempts
- Change password from navbar dropdown
- 30-minute session inactivity timeout

### Home Page (Public)
- Full-screen hero section
- Browse by cuisine cards (8 cuisines)
- No login required to view cuisine pages

### Recipe Dashboard (Members + Admins)
- Grid view (flip cards) and List view toggle
- Search by name/description
- Filter by Meal Type, Difficulty, Cooking Time
- Pagination (12 per page)
- Add/Remove favorites (heart button)

### Recipe Detail Page
- Full-screen hero with recipe image
- Ingredients list
- Numbered step-by-step instructions
- Nutrition benefits section
- Chef's tips section
- Favorite toggle

### Add Recipe Page
- Rich multi-field form
- Live preview mode (toggle Edit ↔ Preview)
- Members: submitted for admin approval
- Admins: published immediately

### Admin Dashboard
- **Overview tab**: Stats (recipes, users, pending count)
- **Pending tab**: Review, approve, or reject submissions with optional feedback
- **Recipes tab**: View all recipes, edit (inline modal), delete
- **Users tab**: View all users, promote/demote roles, delete users, add new users
- Auto-generated default password on user creation

### Member Dashboard
- Welcome card with stats
- Pending submissions list
- Approved recipes grid
- Quick-action buttons

### Favorites
- Personal favorites list
- Remove from favorites

---

## 🔌 API Reference

### Auth (`/api/auth`)
| Method | Endpoint            | Auth     | Description            |
|--------|---------------------|----------|------------------------|
| POST   | `/login`            | None     | Login                  |
| POST   | `/logout`           | Required | Logout                 |
| GET    | `/me`               | Required | Get current user       |
| PUT    | `/change-password`  | Required | Change password        |

### Recipes (`/api/recipes`)
| Method | Endpoint                    | Auth    | Description              |
|--------|-----------------------------|---------|--------------------------|
| GET    | `/`                         | Member+ | List all approved recipes|
| GET    | `/:id`                      | Member+ | Get recipe by ID         |
| POST   | `/`                         | Member+ | Submit new recipe        |
| PUT    | `/:id`                      | Admin   | Update recipe            |
| DELETE | `/:id`                      | Admin   | Delete recipe            |
| GET    | `/pending/all`              | Admin   | List pending recipes     |
| POST   | `/pending/:id/approve`      | Admin   | Approve a recipe         |
| POST   | `/pending/:id/reject`       | Admin   | Reject a recipe          |

### Users (`/api/users`)
| Method | Endpoint                     | Auth    | Description              |
|--------|------------------------------|---------|--------------------------|
| GET    | `/`                          | Admin   | List all users           |
| POST   | `/`                          | Admin   | Create new user          |
| PUT    | `/:id/role`                  | Admin   | Update user role         |
| DELETE | `/:id`                       | Admin   | Delete user              |
| GET    | `/me/favorites`              | Member+ | Get my favorites         |
| POST   | `/me/favorites/:id`          | Member+ | Add to favorites         |
| DELETE | `/me/favorites/:id`          | Member+ | Remove from favorites    |
| GET    | `/me/submissions`            | Member+ | Get my submitted recipes |
| GET    | `/admin/stats`               | Admin   | Dashboard statistics     |

---

## 🔧 Default Password Logic

When an admin creates a new user, the default password is:

```
first3LettersOfName + DOB(YYYYMMDD) + @
```

**Example:** Full Name = `Alice Johnson`, DOB = `1995-05-20`
→ Default password: `Ali19950520@`

> ⚠️ In production, this should be emailed to the user via a mail service, not returned in the API response.

---

## 📦 Production Notes

- Replace in-memory `db.js` with PostgreSQL/MySQL + an ORM (Prisma, Sequelize)
- Replace UUID session store with Redis or JWT
- Add email service (Nodemailer / SendGrid) for password delivery
- Add image upload (Multer + S3 or Cloudinary)
- Add HTTPS and helmet.js for security headers
- Use `.env` for secrets (session secret, DB URL, etc.)

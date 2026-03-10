# 📚 BookHub UI

![Angular](https://img.shields.io/badge/Angular-21-DD0031?style=for-the-badge&logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Status](https://img.shields.io/badge/Status-Live-success?style=for-the-badge)

**BookHub UI** is a modern, fully-featured **Angular 21** frontend for the [BookHub API](https://github.com/AhmedTawhed/BookHub). Built with the latest Angular best practices — standalone components, signal-based state management, lazy-loaded features, and a clean feature-based architecture.

---

## ⚡ TL;DR (Why It's Impressive)
- ✅ **Angular 21 Standalone Components** → no NgModules, tree-shakeable by default
- ✅ **Signal-Based State Management** → `signal()`, `computed()`, `effect()` throughout
- ✅ **Lazy Loaded Features** → each route loaded on demand, optimized bundle splitting
- ✅ **JWT Auth with Role Guards** → Admin, User, and public route protection
- ✅ **Functional HTTP Interceptor** → auto-attaches Bearer token to every request
- ✅ **Zoneless Change Detection** → `provideZonelessChangeDetection()` for Angular 21
- ✅ **Full CRUD UI** → Admin can manage books & categories with inline forms
- ✅ **Reactive Search & Filter** → client-side computed signals for instant filtering
- ✅ **Clean Architecture** → core / features / shared separation of concerns
- ✅ **TailwindCSS** → responsive, utility-first design system

---

## 🚀 Live Demo
- **API:** [https://bookhub-9x8b.onrender.com/swagger/index.html](https://bookhub-9x8b.onrender.com/swagger/index.html)

> Render free tier may take 30–60s to wake up on first request.

---

## 🏗 Architecture

```
src/app/
├── core/
│   ├── models/          # TypeScript interfaces matching all API DTOs
│   ├── services/        # HttpClient services (auth, book, category, review, favorite)
│   ├── store/           # AuthStore — signal-based singleton state
│   ├── interceptors/    # JWT interceptor (functional)
│   ├── guards/          # auth.guard, admin.guard, user.guard
│   └── utils/           # JWT decoder utility
├── features/
│   ├── auth/            # Login & Register (lazy loaded)
│   ├── books/           # Book list & detail (lazy loaded)
│   ├── profile/         # User profile (lazy loaded, auth-guarded)
│   ├── favorites/       # User favorites (lazy loaded, user-guarded)
│   └── admin/           # Admin books & categories (lazy loaded, admin-guarded)
└── shared/
    └── components/      # Navbar, Footer, BookCard, StarRating
```

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Framework | Angular 21 (Standalone, Zoneless) |
| Language | TypeScript 5.9 |
| State | Angular Signals (`signal`, `computed`) |
| Styling | TailwindCSS v3 |
| HTTP | Angular HttpClient + functional interceptors |
| Routing | Angular Router with lazy loading |
| Forms | Angular Template-driven Forms |
| Auth | JWT decode + localStorage persistence |

---

## ✨ Features

### 🔒 Auth & Roles
- Register / Login with JWT token storage
- JWT claims decoded client-side to extract role immediately (no extra API call)
- Route guards: `authGuard`, `adminGuard`, `userGuard`
- Auto-attach token to all HTTP requests via functional interceptor

### 📚 Books
- Paginated book grid with responsive layout
- Client-side search (title/author), category filter, and sort — all via `computed()` signals
- Book detail page with average rating, review count, and full reviews list

### ⭐ Reviews
- Add / Edit / Delete own reviews with star rating
- Duplicate review prevention checked by userId decoded from JWT

### ❤️ Favorites
- Add books to favorites from any book card
- Manage favorites list with instant removal

### 🛡️ Admin Panel
- Inline Add / Edit forms for books and categories
- Delete with confirmation
- Category dropdown fetched from live API

---

## 🚀 Getting Started

### Prerequisites
- Node.js 20+
- Angular CLI 21: `npm install -g @angular/cli`

### Installation

```bash
git clone https://github.com/AhmedTawhed/bookhub-ui.git
cd bookhub-ui
npm install
```

### Configuration

Update `src/environments/environment.ts`:

```typescript
export const environment = {
  production: false,
  apiUrl: 'https://bookhub-9x8b.onrender.com/api'
};
```

### Run

```bash
ng serve
```

Open [http://localhost:4200](http://localhost:4200)

---

## 🔗 Related

- **Backend API:** [BookHub API](https://github.com/AhmedTawhed/BookHub) — ASP.NET Core 9, Clean Architecture, JWT, Entity Framework Core, deployed on Render

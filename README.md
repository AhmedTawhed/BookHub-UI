# 📚 BookHub UI

![Angular](https://img.shields.io/badge/Angular-21-DD0031?style=for-the-badge&logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Status](https://img.shields.io/badge/Status-Live-success?style=for-the-badge)

**BookHub UI** is a modern Angular 21 frontend for the [BookHub API](https://github.com/AhmedTawhed/BookHub). Built with standalone components, signal-based state management, lazy loading, and a clean architecture.

---

## 📸 Screenshots

![Books List](screenshots/books-list.png)
![Book Detail](screenshots/book-detail.png)
![Admin Panel](screenshots/admin-panel.png)

---

## ⚡ TL;DR

- ✅ **Angular 21 + Signals** → reactive, tree-shakeable, no NgModules
- ✅ **Lazy Loaded Features** → route-level bundle splitting for speed
- ✅ **JWT Auth & Role Guards** → Admin/User/public route protection
- ✅ **Functional HTTP Interceptor** → auto-attaches Bearer token to every request
- ✅ **Full CRUD UI + Search/Filter** → instant client-side updates
- ✅ **Clean Architecture + TailwindCSS** → maintainable, responsive
- ✅ **Full-Stack Ready** → works seamlessly with [BookHub API](https://github.com/AhmedTawhed/BookHub)

---

## 🚀 Live Demo

| | Link |
|---|---|
| 🌐 **Frontend** | [cosmic-daffodil-7b3d0b.netlify.app](https://cosmic-daffodil-7b3d0b.netlify.app) |
| 📖 **Backend Swagger UI** | [bookhub-9x8b.onrender.com/swagger](https://bookhub-9x8b.onrender.com/swagger/index.html) |
| 💻 **Backend Repo** | [github.com/AhmedTawhed/BookHub](https://github.com/AhmedTawhed/BookHub) |

> ⚠️ Render free tier spins down after inactivity — first request may take 30–60s.

---

## 🏗 Architecture

```
src/app/
├── core/       # models, services, store, interceptors, guards, utils
├── features/   # auth, books, profile, favorites, admin (all lazy loaded)
└── shared/     # reusable components: Navbar, Footer, BookCard, StarRating
```

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Framework | Angular 21 (Standalone, Zoneless) |
| Language | TypeScript 5.9 |
| State | Angular Signals (`signal`, `computed`) |
| Styling | TailwindCSS v3 |
| HTTP | HttpClient + functional interceptors |
| Routing | Angular Router (lazy loading) |
| Forms | Template-driven |
| Auth | JWT decode + localStorage |

---

## ✨ Features

- **Auth & Roles:** Register/Login, JWT storage, route guards
- **Books:** Paginated grid, search, filter, sort, book detail page
- **Reviews:** Add/Edit/Delete own reviews with star rating
- **Favorites:** Add/remove books from favorites list
- **Admin Panel:** Inline Add/Edit/Delete for books & categories

---

## 🚀 Getting Started

```bash
git clone https://github.com/AhmedTawhed/bookhub-ui.git
cd bookhub-ui
npm install
ng serve
```

Open [http://localhost:4200](http://localhost:4200)

Update `src/environments/environment.ts` for API URL:

```typescript
export const environment = {
  production: false,
  apiUrl: 'https://bookhub-9x8b.onrender.com/api'
};
```

---

## 🔗 Related

- **Backend API:** [BookHub API](https://github.com/AhmedTawhed/BookHub) — ASP.NET Core 9, Clean Architecture, JWT, Entity Framework Core, deployed on Render

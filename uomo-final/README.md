# Uomo — Next.js eCommerce Frontend

Uomo is a **modern, responsive, full-featured eCommerce frontend** built with **Next.js 16 App Router**, **React 19**, and **Tailwind CSS**. It is paired with a dedicated Node.js/Express/MongoDB backend.

---

## Tech Stack

| Layer             | Technology                              |
| ----------------- | --------------------------------------- |
| Framework         | Next.js 16.2 (App Router, webpack mode) |
| UI Library        | React 19                                |
| Styling           | Tailwind CSS, shadcn/ui                 |
| State Management  | Zustand                                 |
| Data Fetching     | TanStack React Query v5                 |
| Animations        | Framer Motion, Lenis                    |
| Forms             | React Hook Form + Zod resolvers         |
| Auth              | Firebase + JWT (via backend)            |
| Maps              | React Leaflet                           |
| Payments          | Stripe                                  |
| HTTP Client       | Axios                                   |
| Icons             | React Icons, Lucide React               |
| Sliders           | Swiper, React Slick                     |
| Virtualization    | TanStack Virtual                        |
| Product Filtering | MixItUp                                 |

---

## Pages

| Route                          | Description                                          |
| ------------------------------ | ---------------------------------------------------- |
| `/`                            | Home — hero, banners, featured products, collections |
| `/shop`                        | Shop listing with filters and sorting                |
| `/shop-single/[id]`            | Product detail page (dynamic metadata)               |
| `/collection`                  | Curated collections                                  |
| `/journal`                     | Journal/blog listing                                 |
| `/journal/[slug]`              | Journal article (dynamic metadata)                   |
| `/lookbook`                    | Lookbook / visual campaign                           |
| `/cart`                        | Shopping cart                                        |
| `/cart/shoping-and-checkout`   | Checkout                                             |
| `/cart/order-recived`          | Order confirmation                                   |
| `/cart/order-tracking`         | Order tracking                                       |
| `/dashboard`                   | Account overview                                     |
| `/dashboard/account-details`   | Profile settings                                     |
| `/dashboard/address`           | Saved addresses                                      |
| `/dashboard/order`             | Order history                                        |
| `/dashboard/wishlist`          | Wishlist                                             |
| `/dashboard/downloads`         | Downloads                                            |
| `/dashboard/partner-companies` | Partner companies                                    |
| `/store-locator`               | Store map                                            |
| `/contact`                     | Contact form                                         |
| `/faq`                         | FAQ                                                  |
| `/about`                       | About Uomo                                           |
| `/login-register`              | Sign in / Sign up                                    |
| `/logout`                      | Logout                                               |
| `/elements/blog-posts`         | Blog post list                                       |
| `/elements/blog/[slug]`        | Blog article (dynamic metadata)                      |
| `/elements/terms`              | Terms and conditions                                 |
| `/404`                         | Not found                                            |

---

## SEO

- Each route has its own `layout.jsx` with a static `export const metadata` object (title, description, OpenGraph, Twitter card).
- Dynamic routes (`/journal/[slug]`, `/shop-single/[id]`, `/elements/blog/[slug]`) use `export const generateMetadata` to produce slug/id-aware page titles.
- Root layout sets `metadataBase` via `NEXT_PUBLIC_SITE_URL`.

---

## Project Structure

```
src/
├── app/                    # Next.js App Router pages and layouts
│   ├── layout.jsx          # Root layout (providers, metadata base)
│   ├── page.jsx            # Home page
│   ├── about/
│   ├── cart/
│   ├── collection/
│   ├── contact/
│   ├── dashboard/
│   ├── elements/
│   ├── faq/
│   ├── journal/
│   ├── login-register/
│   ├── lookbook/
│   ├── shop/
│   ├── shop-single/
│   ├── store-locator/
│   └── _layouts/           # Shared route layout wrappers
├── component/              # UI components (organized by feature)
├── views/                  # Page-level view compositions
├── store/                  # Zustand stores
├── api/                    # Axios API instances and endpoints
├── coustomHook/            # Custom React hooks
├── helper/                 # Image and icon provider helpers
├── lib/                    # Shared utilities (router-compat shim, cn utils)
├── components/ui/          # shadcn/ui primitives
└── assets/                 # Static images
```

---

## Getting Started

### Prerequisites

- Node.js >= 18
- npm >= 9

### Install dependencies

```bash
cd uomo-final
npm install
```

### Environment variables

Create a `.env` file in `uomo-final/`:

```env
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_FIREBASE_API_KEY=your_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_domain
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=your_stripe_key
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Production build

```bash
npm run build
npm run start
```

---

## Notes

- Uses webpack mode (`--webpack` flag) for compatibility with legacy component tree.
- `react-router-dom` is shimmed via `src/lib/router-compat.jsx` to preserve routing API compatibility inside the Next.js runtime.
- Client-only components (those using browser APIs or hooks) are wrapped in `"use client"` boundaries; layout files are server components where possible to enable metadata exports.

---

# ✨ Features

- Modern **React 19** based frontend
- **Vite** for fast development and build
- **Tailwind CSS** for modern styling
- Fully **Responsive Design**
- Reusable **UI Components**
- Smooth animations with **Framer Motion**
- Product sliders using **Swiper / React Slick**
- **State Management with Zustand**
- **API Caching with TanStack React Query**
- **Virtualized Rendering with TanStack Virtual**
- **Firebase Integration**
- Clean **React Router DOM navigation**

---

# 🧩 Pages Included

- Home
- Shop
- Product Single
- Cart
- Checkout
- Order Tracking
- Shop Info
- Collection
- Journal
- LookBook
- Dashboard
- Wishlist
- Account Details
- Address Management
- Orders
- Logout
- 404 Not Found Page

---

# 🗺️ Routing Structure

Routing is handled using **React Router DOM**.

```
/
├── Home
├── Collection
├── Journal
├── LookBook
├── Shop
├── Cart
├── Shop Single
├── Order Tracking
├── Checkout
├── Shop Info
│
└── Dashboard
    ├── Account
    ├── Orders
    ├── Address
    ├── Account Details
    ├── Wishlist
    └── Logout
```

---

# 🧱 Project Structure

```
src
│
├── component
│   ├── common
│   ├── shopMain
│   ├── navbar
│   ├── sliders
│   └── mainDashboard
│
├── page
│   ├── Home
│   ├── Shop
│   ├── CollectionPg
│   ├── Journal
│   ├── LookBook
│   └── NotFound
│
├── rootlayout
│   └── Rootlayout.jsx
│
├── App.jsx
└── main.jsx
```

---

# ⚙️ Tech Stack

| Technology           | Usage                       |
| -------------------- | --------------------------- |
| React                | Frontend Library            |
| Vite                 | Development Build Tool      |
| Tailwind CSS         | Utility-first CSS Framework |
| React Router DOM     | Client-side Routing         |
| Framer Motion        | Animation                   |
| Firebase             | Backend Service             |
| TanStack React Query | Data Fetching               |
| TanStack Virtual     | Virtualized Lists           |
| Zustand              | State Management            |
| Swiper / React Slick | Product Sliders             |

---

# 📦 Installation

Clone the repository

```bash
git clone https://github.com/basudevkumer/uomo-ui.git
```

Go to project directory

```bash
cd uomo-ui
```

Install dependencies

```bash
npm install
```

Run development server

```bash
npm run dev
```

---

# 🏗️ Build Project

Create production build

```bash
npm run build
```

Preview production build

```bash
npm run preview
```

---

# 🤝 Contribution

If you want to contribute:

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Submit a Pull Request

---

# 📄 License

This project is licensed under the **MIT License**.

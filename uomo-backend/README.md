# Uomo Backend

REST API backend for the Uomo eCommerce platform, built with **Node.js**, **Express**, and **MongoDB**.

---

## Tech Stack

| Layer        | Technology                              |
| ------------ | --------------------------------------- |
| Runtime      | Node.js >= 18                           |
| Framework    | Express 4                               |
| Database     | MongoDB (Mongoose)                      |
| Auth         | JWT (access + refresh tokens), bcryptjs |
| File Uploads | Multer + Cloudinary                     |
| Payments     | Stripe                                  |
| Security     | Helmet, CORS, cookie-parser             |
| HTTP Logging | Morgan                                  |

---

## Features

- JWT authentication with access/refresh token rotation
- Register and login via email or phone number
- Cookie-based secure token storage
- Admin and merchant role system with approval workflow
- Branch management for approved merchants
- Product CRUD (admin and merchant-specific)
- Order management endpoints
- Banner management (admin only)
- Category and subcategory management (admin only)
- Brand and partner company management
- Collection sections, spring collections, limited editions
- Delivery charge configuration
- Sales targets
- Newsletter subscriber management
- Event and journal management
- Contact message handling
- Image upload via Cloudinary
- Centralized error handling middleware

---

## Folder Structure

```
src/
├── server.js               # Entry point
├── app.js                  # Express app setup
├── config/
│   └── db.js               # MongoDB connection
├── middlewares/
│   ├── authMiddleware.js   # JWT verification
│   └── errorHandler.js     # Global error handler
├── models/                 # Mongoose models
├── routes/
│   ├── index.js            # Route aggregator
│   └── uploadRoutes.js     # File upload routes
├── auth/                   # Auth module (controllers, services, routes)
├── products/               # Product module
├── orders/                 # Order module
├── cart/                   # Cart module
├── banners/                # Banner module
├── categories/             # Category module
├── subcategories/          # Subcategory module
├── brands/                 # Brand module
├── branches/               # Branch module
├── collection-sections/    # Collection section module
├── spring-collections/     # Spring collection module
├── limited-editions/       # Limited edition module
├── journals/               # Journal module
├── events/                 # Event module
├── contact/                # Contact message module
├── newsletter/             # Newsletter subscriber module
├── delivery-charge/        # Delivery charge module
├── sales-targets/          # Sales target module
├── partner-companies/      # Partner company module
└── utils/                  # Shared utilities
```

---

## Getting Started

### Prerequisites

- Node.js >= 18
- MongoDB instance (local or Atlas)

### Install dependencies

```bash
cd uomo-backend
npm install
```

### Environment variables

Create a `.env` file in `uomo-backend/`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/uomo
JWT_ACCESS_SECRET=your_access_secret
JWT_REFRESH_SECRET=your_refresh_secret
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
STRIPE_SECRET_KEY=your_stripe_secret
CLIENT_URL=http://localhost:3000
```

### Development

```bash
npm run dev
```

Server runs on [http://localhost:5000](http://localhost:5000).

### Production

```bash
npm start
```

---

## API Overview

| Prefix                   | Module                                 |
| ------------------------ | -------------------------------------- |
| `/api/auth`              | Register, login, logout, refresh token |
| `/api/products`          | Product CRUD                           |
| `/api/orders`            | Order management                       |
| `/api/cart`              | Cart operations                        |
| `/api/banners`           | Banner management                      |
| `/api/categories`        | Category management                    |
| `/api/subcategories`     | Subcategory management                 |
| `/api/brands`            | Brand management                       |
| `/api/branches`          | Branch management                      |
| `/api/journals`          | Journal entries                        |
| `/api/events`            | Events                                 |
| `/api/contact`           | Contact messages                       |
| `/api/newsletter`        | Newsletter subscribers                 |
| `/api/delivery-charge`   | Delivery charge config                 |
| `/api/partner-companies` | Partner companies                      |
| `/api/upload`            | File/image upload                      |

## Folder structure

````
src/
├── auth/                    # Authentication & User management module
│   ├── controllers/         # Auth controllers
│   ├── services/           # Auth & User services
│   └── routes/             # Auth routes
├── products/                # Product management module
│   ├── controllers/         # Product controllers
│   ├── services/           # Product services
│   └── routes/             # Product routes
├── orders/                  # Order management module
│   ├── controllers/         # Order controllers
│   ├── services/           # Order services
│   └── routes/             # Order routes
├── banners/                 # Banner management module
│   ├── controllers/         # Banner controllers
│   ├── services/           # Banner services
│   └── routes/             # Banner routes
├── categories/              # Category management module
│   ├── controllers/         # Category controllers
│   ├── services/           # Category services
│   └── routes/             # Category routes
├── subcategories/           # Subcategory management module
│   ├── controllers/         # Subcategory controllers
│   ├── services/           # Subcategory services
│   └── routes/             # Subcategory routes
├── branches/                # Branch management module
│   ├── controllers/         # Branch controllers
│   ├── services/           # Branch services
│   └── routes/             # Branch routes
├── config/                 # Database configuration
├── middlewares/            # Custom middlewares
├── models/                 # Mongoose models
├── routes/                 # Main routes
├── utils/                  # Utility functions (JWT utils)
├── app.js                  # Express app setup
└── server.js               # Server entry point
```

## Setup

1. `cp .env.example .env` and fill environment variables
2. `npm install`
3. `npm run dev` (requires nodemon)

## Endpoints

### Auth

- `POST /api/auth/register` - Register with email or phone
- `POST /api/auth/register-merchant` - Register as merchant (requires approval)
- `POST /api/auth/login` - Login with email or phone
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - Logout and clear tokens
- `GET /api/auth/merchants` - Get all merchants (admin)
- `PUT /api/auth/merchants/:id/approve` - Approve merchant (admin)
- `PUT /api/auth/merchants/:id/reject` - Reject merchant (admin)

### Products

- `GET /api/products`
- `GET /api/products/:id`
- `POST /api/products` (admin)
- `PUT /api/products/:id` (admin)
- `DELETE /api/products/:id` (admin)
- `POST /api/products/merchant` - Create product (approved merchant)
- `GET /api/products/merchant/my-products` - Get merchant's products (approved merchant)
- `GET /api/products/merchant/:id` - Get merchant's product (approved merchant)
- `PUT /api/products/merchant/:id` - Update merchant's product (approved merchant)
- `DELETE /api/products/merchant/:id` - Delete merchant's product (approved merchant)
- `POST /api/products/:id/variants` - Add variant (merchant/admin)
- `PUT /api/products/:id/variants/:variantId` - Update variant (merchant/admin)
- `DELETE /api/products/:id/variants/:variantId` - Remove variant (merchant/admin)
- `PUT /api/products/:id/specs` - Update specs (ram/storage/processor, merchant/admin)

### Orders

- `GET /api/orders` (admin)
- `GET /api/orders/:id` (auth user)
- `POST /api/orders` (auth user)
- `PUT /api/orders/:id` (admin)

### Banners

- `GET /api/banners`
- `GET /api/banners/:id`
- `POST /api/banners` (admin)
- `PUT /api/banners/:id` (admin)
- `DELETE /api/banners/:id` (admin)

### Categories

- `GET /api/categories`
- `GET /api/categories/:id`
- `POST /api/categories` (admin - creates active)
- `PUT /api/categories/:id` (admin)
- `DELETE /api/categories/:id` (admin)
- `PUT /api/categories/:id/approve` (admin - approves merchant category)
- `GET /api/categories/admin/pending` (admin - gets pending categories)
- `POST /api/categories/merchant` (approved merchant - creates inactive)

### Subcategories

- `GET /api/subcategories`
- `GET /api/subcategories/:id`
- `GET /api/subcategories/category/:categoryId`
- `POST /api/subcategories` (admin - creates active)
- `PUT /api/subcategories/:id` (admin)
- `DELETE /api/subcategories/:id` (admin)
- `PUT /api/subcategories/:id/approve` (admin - approves merchant subcategory)
- `GET /api/subcategories/admin/pending` (admin - gets pending subcategories)
- `POST /api/subcategories/merchant` (approved merchant - creates inactive)

### Branches

- `GET /api/branches`
- `GET /api/branches/:id`
- `POST /api/branches` - Create branch (approved merchant)
- `PUT /api/branches/:id` - Update branch (approved merchant)
- `DELETE /api/branches/:id` - Delete branch (approved merchant)
- `GET /api/branches/merchant/my-branches` - Get merchant's branches (approved merchant)

## Notes

- Tokens are stored in httpOnly cookies for security
- Users can register/login with either email or phone number
- Access tokens expire in 15 minutes, refresh tokens in 7 days
- Merchants must register and wait for admin approval before accessing merchant features
- Approved merchants can create/manage their own products and branches
- Admin can approve/reject merchant applications via `/api/auth/merchants` endpoints
- Categories/subcategories created by admin are automatically active
- Categories/subcategories created by merchants are inactive until admin approval
- Admin can approve pending categories/subcategories via approval endpoints
- For production, set `NODE_ENV=production` and ensure strong `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET`.
````

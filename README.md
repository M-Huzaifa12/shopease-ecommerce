# ShopEase — Full Stack E-Commerce Platform

A production-ready MERN stack e-commerce platform with AI-powered chatbot, Stripe payment integration, and comprehensive admin dashboard.

## Features

- **Authentication** — JWT-based auth with HTTP-only cookies, bcrypt password hashing, role-based access control
- **Product Catalog** — Full CRUD, search, filters, pagination, reviews and ratings
- **Shopping Cart** — Redux-powered cart with localStorage persistence
- **Checkout** — 3-step checkout flow with address, payment selection, and order review
- **Payments** — Stripe integration with server-side payment intent creation and verification
- **Order Management** — Complete order lifecycle with stock management
- **Admin Dashboard** — Revenue stats, product/order/user/category management
- **AI Chatbot** — Claude API powered assistant with product recommendations and order tracking (coming soon)

## Tech Stack

**Frontend:** React 18, Vite, Redux Toolkit, React Router, Axios, Stripe.js

**Backend:** Node.js, Express.js, MongoDB, Mongoose, JWT, bcryptjs, Stripe

**Database:** MongoDB Atlas

**Payments:** Stripe

**AI:** Anthropic Claude API

## Getting Started

### Prerequisites
- Node.js v22.12.0+
- MongoDB Atlas account
- Stripe account (test mode)

### Installation

1. Clone the repository
\`\`\`bash
git clone https://github.com/YOUR_USERNAME/shopease-ecommerce.git
cd shopease-ecommerce
\`\`\`

2. Install server dependencies
\`\`\`bash
cd server
npm install
\`\`\`

3. Install client dependencies
\`\`\`bash
cd ../client
npm install
\`\`\`

4. Set up environment variables

Create \`server/.env\`:
\`\`\`
NODE_ENV=development
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
\`\`\`

Create \`client/.env\`:
\`\`\`
VITE_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
\`\`\`

5. Run the development servers

Backend:
\`\`\`bash
cd server
npm run dev
\`\`\`

Frontend:
\`\`\`bash
cd client
npm run dev
\`\`\`

## API Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | /api/auth/register | Register user | Public |
| POST | /api/auth/login | Login user | Public |
| GET | /api/products | Get all products | Public |
| GET | /api/products/:id | Get single product | Public |
| POST | /api/products | Create product | Admin |
| POST | /api/orders | Create order | User |
| GET | /api/orders/myorders | Get my orders | User |
| GET | /api/orders/stats | Get admin stats | Admin |
| POST | /api/payment/create-payment-intent | Create Stripe payment | User |

## Project Structure

\`\`\`
ecommerce-app/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Page components
│   │   ├── services/       # API service functions
│   │   ├── store/          # Redux store and slices
│   │   └── utils/          # Helper functions
└── server/                 # Node.js backend
    ├── controllers/        # Business logic
    ├── middleware/         # Auth and error middleware
    ├── models/             # Mongoose schemas
    ├── routes/             # Express routes
    └── utils/              # Helper functions
\`\`\`

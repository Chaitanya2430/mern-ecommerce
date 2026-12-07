# Kiraana: E-Commerce Front End (MERN, Component 3)

React front end for the "Build an E-Commerce website using MERN stack" mentorship.

## Pages
| Route | Page |
|---|---|
| `/login` | Login / sign up (mock auth, validation) |
| `/catalogue` | Product grid with search, filters, sort, pagination |
| `/cart` | Cart with quantity stepper, order summary, promo field |
| `/checkout` | Shipping form, payment method, place order, confirmation (login required) |

## Run locally
```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

## Tech
React 18, Vite, React Router 6, Context + useReducer for cart state (persisted in localStorage), plain CSS (responsive: desktop, tablet, mobile).

## Next (Component 4)
Replace `src/data/products.js` and the mock auth/order logic with calls to the Express + MongoDB API.

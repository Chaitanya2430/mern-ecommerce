# Kiraana: E-Commerce Website (MERN Stack)

Full-stack e-commerce app: **M**ongoDB, **E**xpress, **R**eact, **N**ode.

```
client/   React + Vite front end (shopper UI and admin dashboard)
server/   Express REST API with MongoDB (Mongoose) and JWT auth
```

## Features
**Everyone:** browse the catalogue (search, filters, sort, pagination), view product details.
**User:** register/login, cart saved in the database, place orders with Cash on Delivery, view orders, request returns for delivered orders (within 7 days).
**Admin:** inventory dashboard (stock levels, low/out-of-stock), add/edit/remove products, update stock, manage order status, approve or reject returns.

## Run it locally
You need Node 18+ and MongoDB (local install, or a free MongoDB Atlas cluster).

**1. Backend**
```bash
cd server
cp .env.example .env        # then edit MONGO_URI and JWT_SECRET
npm install
npm run seed                # creates demo products, an admin and a user
npm run dev                 # http://localhost:5000
```
**2. Frontend** (new terminal)
```bash
cd client
npm install
npm run dev                 # http://localhost:5173
```
Vite proxies `/api` to port 5000, so no extra configuration is needed.

**Demo accounts (created by `npm run seed`)**
| Role | Email | Password |
|---|---|---|
| Admin | admin@kiraana.com | Admin@123 |
| User | user@kiraana.com | User@123 |

## Authentication and roles
Login returns a JWT and the user's role. The token is sent as `Authorization: Bearer <token>`.
- `protect` middleware checks the token (401 if missing or expired).
- `requireRole("admin" | "user")` checks the role (403 if wrong).
- Passwords are hashed with bcrypt. Sign-up can only create `user` accounts; admins come from the seed script.
- Login uses one generic error for both "unknown email" and "wrong password".

## API reference
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | public | Create a user account |
| POST | `/api/auth/login` | public | Log in, returns token and role |
| GET | `/api/auth/me` | logged in | Current user |
| GET | `/api/products` | public | List (`q, category, maxPrice, minRating, sort, page, limit`) |
| GET | `/api/products/categories` | public | Category list |
| GET | `/api/products/:id` | public | Product details |
| GET | `/api/cart` | user | View cart |
| POST | `/api/cart/items` | user | Add `{productId, qty}` |
| PATCH | `/api/cart/items/:productId` | user | Set quantity (0 removes) |
| DELETE | `/api/cart/items/:productId` | user | Remove item |
| POST | `/api/orders` | user | Place order (COD) from the cart |
| GET | `/api/orders` | user | My orders |
| GET | `/api/orders/:id` | user | One of my orders |
| POST | `/api/orders/:id/return` | user | Request a return `{reason}` |
| GET | `/api/admin/inventory` | admin | Products and stock summary |
| POST | `/api/admin/products` | admin | Add product |
| PUT | `/api/admin/products/:id` | admin | Update product |
| PATCH | `/api/admin/products/:id/stock` | admin | Set stock |
| DELETE | `/api/admin/products/:id` | admin | Remove product |
| GET | `/api/admin/orders` | admin | All orders |
| PATCH | `/api/admin/orders/:id/status` | admin | `placed → shipped → delivered`, or cancel |
| GET | `/api/admin/returns` | admin | Return requests |
| PATCH | `/api/admin/returns/:id` | admin | `{action: "approve" | "reject"}` |

Order flow: placing an order deducts stock atomically (and rolls back if any item runs out). Cancelling an order or approving a return puts the stock back.

## End-to-end test checklist
Tick these off while running all three parts (MongoDB, backend, frontend). Check **MongoDB Compass** (or `mongosh`) after each step to confirm the database changed.

| # | Scenario | Expected result |
|---|---|---|
| 1 | Register a new user | User appears in `users`; redirected to catalogue |
| 2 | Register again with the same email | Error: account already exists |
| 3 | Login with a wrong password | "Incorrect email or password" |
| 4 | Login as admin | Lands on `/admin` |
| 5 | Logged in as user, open `/admin` | "Access denied" |
| 6 | Log out, open `/cart` | Redirected to login |
| 7 | User adds a product to the cart | Document in `carts` |
| 8 | Add more than the available stock | Error: only N in stock |
| 9 | Add the out-of-stock product (Wall Clock) | Button disabled |
| 10 | Checkout with empty or invalid fields | Field errors shown, no order created |
| 11 | Place a valid order | New document in `orders`; cart emptied; product `stock` decreased |
| 12 | Admin: add, edit and delete a product | Changes visible in the catalogue and in `products` |
| 13 | Admin: mark the order Shipped, then Delivered | `status` changes in `orders` |
| 14 | User: request a return on the delivered order | `returnStatus: "requested"` |
| 15 | Admin: approve the return | `returnStatus: "approved"`, `status: "returned"`, stock restored |
| 16 | Stop the backend, refresh the catalogue | Friendly "Cannot reach the server" message |

## Screen-recording script (about 5 minutes)
1. Start MongoDB, `npm run dev` in `server`, `npm run dev` in `client`. Show all three running.
2. Open MongoDB Compass beside the browser.
3. Log in as **Admin**: show inventory, add a product, then show the new document in Compass.
4. Log out, log in as **User**: search, filter, open a product, add to cart (show the `carts` document).
5. Check out with Cash on Delivery (show the new `orders` document and the reduced `stock`).
6. Log back in as Admin: mark the order Shipped, then Delivered.
7. As User: request a return. As Admin: approve it. Show the updated `orders` document and restored stock.
8. Show one or two error cases (wrong password, out-of-stock item).

## Tech notes
- Server: Express 4, Mongoose 8, jsonwebtoken, bcryptjs, cors, dotenv.
- Client: React 18, React Router 6, Vite 5, Context API for auth and cart.
- Possible next steps: payment gateway, product images upload, order cancellation by users, automated tests.

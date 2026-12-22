# Eat & Sleep — updated full-stack food ordering project

React + Express + MongoDB + Razorpay. This is the updated version of the supplied project, with an original food-marketplace UI, real database-backed demo menus, customer cancellation and refund tracking.

## Setup (Windows / VS Code)

Prerequisites: Node.js (use Node 22 or 24 LTS), npm, your working MongoDB URI and your Razorpay **test** credentials. Keep your original project as a backup. The ZIP intentionally excludes `node_modules`, the real `.env`, and build caches; package lock files are included.

1. Extract the ZIP and open the `EatAndSleep` folder in VS Code.
2. **Copy your original working `backend/.env` into the new `backend` folder.** Keep your MongoDB URI, JWT secret, Razorpay key ID/secret and admin credentials. If starting from scratch, copy `.env.example` to `.env`, and replace each placeholder. Do not expose the secret in the frontend or commit the file. To generate a new JWT secret for a new installation:
   ```powershell
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
3. Open a backend terminal:
   ```powershell
   cd backend
   npm ci
   npm run seed
   npm run dev
   ```
   The catalog seed creates eight fictional restaurants and 24 menu items in your configured database, preserving existing restaurants and food. It is safe to rerun without duplicating these demo entries, and does not overwrite demo entries edited by the admin. On an empty database, the backend also seeds automatically unless `SEED_DEMO_DATA=false`. For existing databases, use the explicit seed command above. Set `SEED_DEMO_DATA=false` after seeding if you do not want demo entries restored when starting against a completely empty database.
4. Open a second terminal from the project root:
   ```powershell
   cd frontend
   npm ci
   npm start
   ```
5. Open http://localhost:3000. New users see the login page; register a customer account or use your existing one. For administration, sign in using the existing admin account specified in your original database / `.env`. New admin accounts are created at server startup when configured and absent.

Backend health: http://localhost:5000/api/test. If you use different ports, set `FRONTEND_URL` in backend `.env` and `REACT_APP_API_URL` in frontend `.env` (e.g. `http://localhost:5000/api`), then restart both processes.

## Customer features

- Responsive marketplace: compact uniform restaurant and dish cards, category selection, text search covering foods and restaurants, vegetarian filter and sorting.
- Food and restaurant photos are packaged WebP assets (AI-generated illustrative food photography; no external image dependencies for demo items). Demo prices, ratings and delivery estimates are fictional, not live vendor data.
- Add to cart for every available food item, quantity controls, visible navigation and floating View Cart button.
- Existing single-restaurant cart rule is preserved; clear or remove previous items to switch restaurants.
- Cart quantities, cart total and checkout use backend prices; checkout still uses Razorpay order creation and verified captured payments.
- Order history, details, status progress and customer Cancel order actions.

## Order lifecycle and refund rules

New → Preparing → Ready → Completed. Cancellation is allowed from New, Preparing and Ready, not after completion. Existing Pending and Confirmed orders are supported and displayed as New. Both customer and admin cancellation use the same atomic server transition. The owner-only customer cancellation endpoint checks authorization; admin access is still restricted by middleware.

A paid Razorpay order triggers one request for a full normal refund to its original payment method. The confirmation prompt informs the customer. The order status is separate from payment/refund status: cancellation does not itself prove money was returned. Refund statuses:
- Requested: cancellation recorded; refund submission started.
- Pending: the provider returned a pending refund.
- Processed: the provider reported the refund processed.
- NeedsReview: refund submission failed or returned an uncertain result; reconcile in Razorpay dashboard before considering any further refund.
- NotRequired: no paid Razorpay transaction to refund.

The order details and admin order page can refresh existing refund status. If the provider response was uncertain, the refresh attempts to match the cancellation receipt in existing refunds. No automatic duplicate refund is made. In a NeedsReview case, the administrator should verify the original payment and actual refund in Razorpay dashboard, and reconcile manually if needed. Refund settlement and bank credit times are determined by Razorpay and the payment method.

The existing Razorpay order verification is still required to place paid orders. The payment-order receipt was shortened to fit Razorpay's maximum receipt length. Test with your sandbox credentials before a live deployment.

## API additions

| Method | Path | Access |
| --- | --- | --- |
| GET | /api/foods | Available dishes from active restaurants |
| PUT | /api/orders/:id/cancel | Authenticated owner |
| GET | /api/orders/:id/refund | Owner or admin; checks existing refund status |
| PUT | /api/orders/:id/status | Admin; valid next-state changes only |

Existing auth, restaurant, food, cart and payment routes remain available. There is no direct unpaid order placement route.

Admin catalog image fields accept `https://...` URLs or bundled `/images/filename.webp` paths. Existing external images can still be used, with a local fallback in the customer catalog.

## Validation

Run backend tests:
```powershell
cd backend
npm test
```
Run frontend tests from the frontend directory:
```powershell
npm test -- --watchAll=false --runInBand
npm run build
```

Verified in the development environment: production frontend build; backend syntax; nine isolated backend cancellation/refund/status tests and five React integration tests with mocked services, including simulated payment success, cart changes, cancellation and refund refresh. A live browser rendering check was unavailable due to the missing Chromium executable, and no live MongoDB/Razorpay transaction was performed.

Before production, manually test login, restaurant filtering, quantity changes, checkout in Razorpay test mode, admin order transitions, cancellation and refund reconciliation with your configured database. Check the responsive layout on a phone, and run security review / deployment configuration for your production environment.

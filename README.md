# DairyConnect frontend

The React app includes the customer storefront and the farm management dashboard. It uses the [DairyFarm Spring Boot API](../dairyfarm/README.md) for accounts, stock, orders, subscriptions and reports.

## Run locally

Use Node.js 20.19 or later in the 20.x line, or Node.js 22.12 or later. Start the backend on port 8080, then run these commands from this directory.

```powershell
npm.cmd ci
npm.cmd run dev
```

Open [the storefront](http://localhost:5173/). Vite proxies requests under `/api` to `http://127.0.0.1:8080` by default. You can leave the environment file unset for this setup.

Customers can register at [Create an account](http://localhost:5173/register). Administrators use the [same sign-in screen](http://localhost:5173/login) with their backend admin account. To access the admin dashboard directly, open [Farm management](http://localhost:5173/admin/dashboard).

Use [Forgot password?](http://localhost:5173/forgot-password) to request an email. The link opens a three-field form after verification. Password reset email delivery requires [backend mail configuration](../dairyfarm/README.md#password-reset-by-email).

## Configuration

For a different setup, put local overrides in `.env.local` and restart Vite. All `VITE_` values are visible in the browser. Keep credentials and signing secrets on the backend.

| Variable | Purpose |
| --- | --- |
| `VITE_API_BASE_URL` | API origin without `/api`. Set it for a separate HTTPS backend, and allow the frontend origin in the backend CORS configuration. Leave it empty when the host forwards `/api`. |
| `VITE_ONLINE_PAYMENTS` | Enables recovery of existing Standard Checkout orders. New orders offer only Cash On Delivery and Online Payment via Razorpay.me, even if this flag is enabled. |
| `VITE_SUPPORT_EMAIL`, `VITE_SUPPORT_PHONE` | Optional contact links on the help page. |

## Razorpay.me

Choose a future delivery slot. Morning and evening close at 06:00 and 17:00 IST. On review the API checks inventory, prices and coupons. Copy the order note and check the exact INR amount. **Proceed to Payment** reserves the order before redirecting to the backend-configured [Razorpay.me page](https://razorpay.me/@akkinenisaisathwik). Enter the amount and paste the note.

Use Back or **My orders → Submit payment reference** within 15 minutes. The form includes the order ID. Enter the UTR or receipt ID and optionally attach a PNG/JPEG screenshot up to 2 MB. A submission keeps the payment under verification. Check **My orders** and **Payment history** for the result. If the reservation has expired after payment, contact the store with the receipt and avoid paying twice.

Configure the profile URL and all Razorpay keys on the backend. Vite exposes its variables in the browser.

In **Admin → Payment Management**, choose **Under Verification** and open a payment. Read the amount, note, payment ID and any submitted UTR from the captured payment in the live Razorpay dashboard. Verify only if the payment is unrefunded and all details match. Leave uncertain claims pending. Rejecting a mismatch cancels the order and releases stock. For refunds, process the refund in Razorpay before recording its ID here.

## Check the app

```powershell
npm.cmd test
npm.cmd run test:browser
```

The first command checks catalog helpers, delivery dates and sales calculations. The second builds the app and runs Playwright against a temporary local preview. Browser tests intercept API requests and use sample data. They cover checkout review, link redirects, receipt submission, admin checks, delayed reviews, mobile search and filtering, registration, sign-in, cart quantities, checkout, wishlist and subscription drafts.

The browser tests use Playwright Chromium when installed and otherwise try Google Chrome. If neither is present, run `npx.cmd playwright install chromium` once. To select another installed channel such as Edge, set `$env:BROWSER_CHANNEL='msedge'` before running the browser tests.

## Production build

```powershell
npm.cmd run build
npm.cmd run preview
```

Preview the build at [localhost:4173](http://localhost:4173/). Publish the contents of `dist` to a static host with a fallback to `index.html` for application routes. The Vite proxy only runs during development and local preview. Configure the deployed API origin before building or route `/api` to Spring Boot on your host.

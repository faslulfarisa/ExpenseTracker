# Delhi Trip Expense Tracker

A modern, mobile-first web application built with **React**, **Vite**, **Tailwind CSS**, **Recharts**, and **Lucide React** to manage your travel budget, receipts, payments, receipt photos, and live balance during your trip to Delhi.

All data stays **100% local in your browser**—no backend, API, or account required.

## Features

- **Live Balance Calculation**: Automatically computes `Current Balance = Opening Balance + Total Receipts - Total Payments` on every add, edit, or delete, with clear alerts when your balance goes negative.
- **Dashboard & Travel Progress**: View Current Balance, Total Receipts, Total Payments, Opening Balance, Trip Days, Budget Progress Bar (with 80% caution and 100%+ exceeded alerts), Cashflow Overview chart, Category Breakdown chart, and recent transactions.
- **Receipts & Payments Management**: Record transactions in Indian Rupees (`₹`) with Receipt/Payment categories, custom category creation, payment methods (`Cash`, `UPI`, `Debit Card`, `Credit Card`, `Bank Transfer`, `Other`), date/time, and notes.
- **Receipt Photo Attachments (IndexedDB)**: Attach JPG, JPEG, PNG, or WebP receipt photos to individual transactions. Photos are stored locally in **IndexedDB** (not LocalStorage), displayed as thumbnails, and viewable/downloadable in a popup viewer.
- **Transaction History**: Search, filter by type, category, payment method, and date range, sort newest/oldest, edit entries, and delete with confirmation. Uses compact cards on mobile and a clean table on desktop.
- **Interactive Analytics**: Analyze Total Spent, Total Received, Remaining Balance, Highest Expense, Average Daily Expense, Daily Trend, Category Breakdown, and Payment Method Breakdown across preset (`All Dates`, `Today`, `This Week`, `This Month`) or custom date ranges.
- **Backup & Restore**:
  - Export transactions to **CSV** (`Date, Time, Transaction Type, Category, Amount, Payment Method, Description`)
  - Export full **JSON Backup** (settings, categories, transactions, and optionally receipt photos)
  - Validate & restore from JSON backup
  - Reset app data with confirmation dialog

## Tech Stack

- **Frontend**: React 18, React Router (`HashRouter`), Tailwind CSS v4
- **Build Tool**: Vite
- **Charts**: Recharts
- **Icons**: Lucide React
- **Storage**: LocalStorage (transactions, settings, categories) + IndexedDB (receipt photos)
- **Testing**: Vitest

## Local Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Run unit tests
npm test

# Build for production
npm run build

# Preview production build
npm run preview
```

## Deploying to GitHub Pages

This project is pre-configured for **GitHub Pages** deployment:

1. **Routing**: Uses `HashRouter` in `src/App.jsx` so refreshing any route on GitHub Pages works without 404 errors.
2. **Base Path**: `vite.config.js` automatically sets `base` from `GITHUB_REPOSITORY` during GitHub Actions builds (e.g., `/your-repo-name/`), or falls back to `./` for local builds.
3. **GitHub Actions Workflow**: `.github/workflows/deploy.yml` uses the official GitHub Pages actions (`actions/configure-pages`, `actions/upload-pages-artifact`, `actions/deploy-pages`) to automatically build and deploy whenever you push to `main`.

### Setup Steps on GitHub

1. Create a GitHub repository and push this project to the `main` branch:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Delhi Trip Expense Tracker"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
2. On GitHub, open your repository **Settings → Pages**.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. Wait for the **Deploy to GitHub Pages** workflow in the **Actions** tab to finish—your app will be live at `https://<your-username>.github.io/<your-repo>/`.

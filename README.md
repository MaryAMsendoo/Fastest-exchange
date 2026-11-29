# Fastest Exchange

A fintech web app for swapping currencies across African markets. Users sign up, verify their identity (KYC), check live exchange rates and send money by bank transfer, mobile money, cash pickup or crypto.

**Live demo:** https://fastest-exchange-chi.vercel.app

## Features

- **Currency swap.** Live rates, with conversion through a bridge currency when two currencies have no direct pair.
- **Several ways to deliver money.** Bank transfer, mobile money, cash pickup and crypto, each with its own payment flow.
- **Full sign-up and security flow.** Email verification, password creation, a transaction PIN, password and PIN reset, and Cloudflare Turnstile bot protection.
- **KYC verification.** Users choose a document type, enter their ID number and see their verification status.
- **Account area.** Transaction history, downloadable PDF statements and receipts, notifications, referrals, and profile and security settings.

## Tech stack

React 19 · Vite · Tailwind CSS 4 · React Router 7 · TanStack Query · Axios · jsPDF + html2canvas

Components follow an **atomic design** structure (`atoms` → `molecules` → `organisms`). API calls go through reusable hooks (`useGet`, `usePost`, `usePatch` and others).

## Run it locally

```bash
git clone https://github.com/MaryAMsendoo/Fastest-exchange.git
cd Fastest-exchange
npm install
```

Create a `.env` file in the project root:

```env
VITE_API_BASE_URL=<backend API URL>
VITE_BANK_ACCOUNT_LOOKUP_URL=<bank account lookup endpoint>
```

Then start it:

```bash
npm run dev
```

## Project structure

```
src/
  Components/   atoms/ molecules/ organisms/ auth/ utils/
  context/      KYC, swap and toast state
  hooks/        data-fetching and feature hooks
  pages/        app screens (payments, KYC, settings, statements…)
```

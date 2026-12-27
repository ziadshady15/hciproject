# Budgetly &mdash; Budget Tracker

An Angular 17 single page application for personal budgeting: expenses, income,
monthly budgets per category, savings goals, a dashboard and monthly reports.

## Requirements

- Node.js 18 or newer
- npm

## Running it

```
npm install
npm start
```

Then open `http://localhost:4200/` in a browser.

The first screen is the login page. Use **Create one** to register an account,
then sign in. Everything behind the login is protected by an auth guard.

## Building

```
npm run build
```

The compiled app is written to `dist/budget-tracker`.

## Tech

- Angular 17, NgModule based
- PrimeNG 17 and PrimeIcons for the interface
- Chart.js through PrimeNG Chart for the dashboard and report charts
- Firebase Authentication over its REST endpoints
- Firebase Realtime Database over its REST API

## Backend

Both the API key and the database URL live in `src/environments/environment.ts`.

Data is stored per user:

```
users/<userId>/profile.json
users/<userId>/expenses.json
users/<userId>/income.json
users/<userId>/budgets.json
users/<userId>/goals.json
```

Email and password sign in must be enabled in the Firebase console under
Authentication, and the Realtime Database rules must allow reads and writes.

## Pages

| Route | What it does |
| --- | --- |
| `/login`, `/register` | Authentication with reactive forms and validation |
| `/dashboard` | Totals for the month, charts, budgets, goals, recent transactions |
| `/expenses` | Expense list with category and month filters |
| `/expenses/new`, `/expenses/:id` | Add and edit an expense |
| `/income` | Income list with source and month filters |
| `/income/new`, `/income/:id` | Add and edit an income source |
| `/budgets` | Monthly limit per category with spent against limit |
| `/goals` | Savings goals with progress and an add money action |
| `/reports` | Income against expenses, budget variance, savings progress |
| `/profile` | Edit your name and the currency used across the app |

# Finance Dashboard

A responsive personal finance dashboard built with **React** and **Supabase**, featuring goal tracking, transactions, and insights with interactive charts.

## Features

- **User Authentication** using Supabase
- **Goals Management**
  - Add, edit, delete financial goals
  - Track savings progress
  - Predict goal completion based on monthly savings
- **Transactions Management**
  - Add, edit, delete transactions
  - Track income and expenses
  - Responsive table for mobile and desktop
- **Insights & Graphs**
  - Pie chart of top expense categories
  - Trend graphs for income vs. expense over time
  - Overall balance overview

## Tech Stack

- **Frontend:** React, Tailwind CSS, Recharts
- **Backend:** Supabase (PostgreSQL, Auth, Realtime)
- **Icons:** react-icons (Fa, Fi)
- **Hosting:** Netlify :- https://income-traker.netlify.app

## Installation

1. Clone the repository:

git clone (https://github.com/Pheonix-Alpha/Income-Traker.git)
cd Income-Traker


Install dependencies:

npm install

Configure Supabase:

Create a .env.local file

Add your Supabase credentials:

ini

NEXT_PUBLIC_SUPABASE_URL=your_supabase_url;
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key;

Start the app:
npm run dev

**Usage**
Login or signup using Supabase auth

Add your goals and track progress

Add transactions and see real-time updates on the dashboard

Switch between monthly, quarterly, and yearly trends

# --##Folder Structure

Copy code
/components
Dashboard.jsx
Goals.jsx
OverviewSection.jsx
StockGraph.jsx
/pages
index.jsx
/SuperbaseClient.js
Contributing
Fork the repo

**Create a new branch** (git checkout -b feature-name)

**Commit changes** (git commit -m 'Add new feature')

**Push to branch** (git push origin feature-name)

Open a pull request

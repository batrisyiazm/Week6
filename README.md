# TaskFlow Petals 🌸

A responsive task management web application built with React, Vite and Supabase. Users can register, log in, create and manage personal tasks, and view their productivity through a dashboard.

**Live application:** https://taskflow-petals.vercel.app

**GitHub repository:** https://github.com/batrisyiazm/Week6

## Features

- User registration and login using Supabase Authentication
- Personal task management (Create, Read, Update and Delete)
- PostgreSQL database for storing task records
- Row Level Security (RLS) to protect users' data
- Supabase Edge Functions for task creation, updating and deletion
- Realtime task updates
- Dashboard with total, completed and pending task statistics
- Task filtering by All, Pending and Completed
- User profile page
- Responsive pink-themed user interface

## Technologies Used

| Technology | Purpose |
|---|---|
| React | User interface |
| Vite | Frontend development and build tool |
| JavaScript | Application logic |
| Supabase Authentication | User registration and login |
| Supabase PostgreSQL | Database |
| Supabase Edge Functions | Backend task operations |
| Supabase Realtime | Live task updates |
| Vercel | Frontend deployment |
| GitHub | Source code management |

## Local Setup Instructions

### 1. Clone the repository

```bash
git clone https://github.com/batrisyiazm/Week6.git
cd Week6
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_publishable_key
```

Replace the values with your Supabase project URL and publishable key.

**Important:** Do not share or commit your `.env` file or any Supabase secret/service-role keys.

### 4. Run the application

```bash
npm run dev
```

Open the local URL provided by Vite, usually:

```text
http://localhost:5173
```

## Production Build

To create a production build:

```bash
npm run build
```

The generated frontend files will be placed in the `dist` directory.

## Deployment Instructions

The frontend is deployed using Vercel.

1. Push the project source code to GitHub.
2. Import the GitHub repository into Vercel.
3. Select Vite as the framework preset.
4. Configure the environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Set the build command to `npm run build`.
6. Set the output directory to `dist`.
7. Deploy the project.

The Supabase backend, including the database, authentication and Edge Functions, is hosted separately on Supabase.

## Application URL

https://taskflow-petals.vercel.app

## Project Structure

```text
src/
├── context/
│   └── AuthContext.jsx
├── pages/
│   ├── Dashboard.jsx
│   ├── Login.jsx
│   ├── Register.jsx
│   ├── Tasks.jsx
│   └── Profile.jsx
├── services/
│   ├── supabase.js
│   └── tasks.js
├── App.jsx
├── App.css
└── index.css

supabase/
└── functions/
    ├── _shared/
    ├── create-task/
    ├── toggle-task/
    └── delete-task/
```

## Security

Task records are protected using PostgreSQL Row Level Security (RLS). Each authenticated user can access and manage only their own task records.

The backend Edge Functions authenticate incoming requests and perform task operations using the authenticated user's identity.

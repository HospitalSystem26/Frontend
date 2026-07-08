# MediCore HMS — Hospital Management System

A production-quality frontend built with **React + TypeScript + Tailwind CSS**, faithfully recreated from the Figma PDF design.

---

## 📋 Pages Included

| Page | Route | Description |
|------|-------|-------------|
| Login | `/` | Staff portal sign-in with SSO |
| Registration | `/register` | 3-step staff onboarding |
| Admin Dashboard | `/dashboard` | Executive overview (admin role) |
| Doctor Dashboard | `/doctor-dashboard` | Daily schedule & patients (doctor role) |
| Patients | `/patients` | Patient directory with stats |
| Doctors | `/doctors` | Doctors directory with card view |
| Appointments | `/appointments` | Appointment management with calendar |
| Appointments Calendar | `/appointments/calendar` | Weekly calendar view |
| Admissions | `/admissions` | Inpatient admission management |
| Billing | `/billing` | Financial overview & invoices |
| Pharmacy | `/pharmacy` | Inventory, alerts, prescription feed |
| Laboratory | `/laboratory` | Lab requests, results, stats |
| Inventory | `/inventory` | Medical supply tracking |
| Staff | `/staff` | Staff directory & management |
| Reports | `/reports` | Analytics & report generation |
| Settings | `/settings` | Profile, notifications, security |

---

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start dev server
npm run dev

# 3. Open browser
# http://localhost:3000
```

---

## 🔑 Demo Login

On the login page you'll see two buttons:

- **Sign In to Portal (Admin/Executive)** → redirects to Executive Dashboard (`/dashboard`)
- **Sign In as Doctor** → redirects to Doctor Dashboard (`/doctor-dashboard`)

> No real credentials needed — the auth is frontend-only mock auth, ready for backend integration.

---

## 🗂️ Project Structure

```
src/
├── assets/              # Static assets
├── components/
│   ├── layout/
│   │   ├── Sidebar.tsx  # Config-driven, reusable sidebar
│   │   └── Topbar.tsx   # Reusable top navigation bar
│   └── common/
│       ├── StatusBadge.tsx   # Multi-variant status badges
│       ├── SearchBar.tsx     # Reusable search input
│       └── StatCard.tsx      # Dashboard stat card
├── data/
│   └── mockData.ts      # All mock data in one place
├── hooks/
│   └── useAuth.tsx      # Auth context + useAuth hook
├── layouts/
│   └── MainLayout.tsx   # Sidebar + Topbar wrapper
├── pages/               # One file per page/screen
├── routes/
│   └── AppRouter.tsx    # All routes + protected route guard
├── types/
│   └── index.ts         # TypeScript interfaces
├── App.tsx
├── main.tsx
└── index.css            # Tailwind directives
```

---

## 🛠️ Tech Stack

| Tool | Version | Purpose |
|------|---------|---------|
| React | 18 | UI framework |
| TypeScript | 5 | Type safety |
| Tailwind CSS | 3 | Utility-first styling |
| React Router | 6 | Client-side routing |
| Lucide React | 0.383 | Icon library |
| Vite | 5 | Build tool & dev server |

---

## 🎨 Design Tokens

| Token | Value | Usage |
|-------|-------|-------|
| Brand Blue | `#1B3A6B` | Primary buttons, sidebar, links |
| Dark Sidebar | `bg-gray-900` | Doctor dashboard sidebar |
| Card Border | `border-gray-100` | All card borders |
| Text Primary | `text-gray-900` | Headings |
| Text Secondary | `text-gray-500` | Subtitles |

---

## 🔌 Backend Integration

All data is currently mock data from `src/data/mockData.ts`.

When the backend is ready:
1. Replace mock imports with API calls in each page
2. Replace `useAuth.tsx` mock login with real JWT/session auth
3. Add an API service layer under `src/services/`

---

## 📦 Build for Production

```bash
npm run build
# Output in /dist
```

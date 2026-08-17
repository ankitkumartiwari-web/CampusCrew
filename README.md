# CampusCrew

> College Event Volunteer Management System

CampusCrew is a full-stack web application for managing college event volunteers, applications, tasks, and event operations in one place.

It replaces scattered WhatsApp groups, Google Forms, spreadsheets, and manual volunteer coordination with a structured platform for students and teachers.

---

## Overview

CampusCrew provides two role-based experiences:

### Students

Students can:

- Create an account
- Sign in securely
- Browse campus events
- View event details
- Apply for volunteer positions
- Track application status
- View assigned tasks
- Update task progress
- Track volunteer hours
- Manage their profile
- Reset their password

### Teachers / Coordinators

Teachers can:

- Create an account using a teacher access code
- Sign in securely
- Create and manage events
- Create volunteer roles
- Review applications
- Approve or reject applicants
- Manage volunteers
- Assign tasks
- Track volunteer activity
- Manage their profile

---

## Features

### Authentication

CampusCrew uses Supabase Authentication.

Supported flows include:

- Email/password sign in
- Student registration
- Teacher registration
- Email verification
- Forgot password
- Password reset
- Persistent authentication sessions
- Sign out
- Protected routes
- Role-based routing

---

### Event Management

Teachers can create and manage events with:

- Event name
- Description
- Category
- Date
- Start/end time
- Venue
- Application deadline
- Volunteer requirements
- Event roles

Supported event categories include:

- Technical
- Cultural
- Sports
- Academic
- Social

---

### Volunteer Applications

Students can apply for specific volunteer roles.

Application statuses:

- Pending
- Approved
- Rejected

The database prevents duplicate applications for the same student, event, and role.

---

### Volunteer Management

Teachers can manage approved volunteers and track:

- Student
- Event
- Role
- Status
- Volunteer hours

---

### Task Management

Teachers can assign operational tasks to volunteers.

Tasks include:

- Task name
- Event
- Date
- Time
- Venue
- Instructions
- Status

Task statuses:

- Upcoming
- In Progress
- Completed

---

### Role-Based Access

CampusCrew uses PostgreSQL Row Level Security (RLS) through Supabase.

Students cannot:

- Access teacher dashboards
- Approve applications
- Assign tasks
- Manage other students
- Change their account role

Teachers receive access to the appropriate event and volunteer management functionality.

---

## Design

CampusCrew uses an editorial technology aesthetic inspired by modern enterprise technology websites.

The design direction focuses on:

- Dark backgrounds
- Warm off-white typography
- Restrained orange accents
- Editorial serif headlines
- Modern UI typography
- Thin borders
- Strong spacing
- Technical metadata
- Asymmetrical layouts
- Minimal visual noise

The interface intentionally avoids generic SaaS dashboard aesthetics.

---

## Tech Stack

### Frontend

- React
- TypeScript
- Vite
- React Router
- Tailwind CSS

### Backend

- Supabase
- PostgreSQL
- Supabase Auth
- Row Level Security
- Supabase Storage
- Supabase Realtime

### Development

- Git
- GitHub
- npm

---

## Project Structure

```text
CampusCrew/
│
├── .figma/
│   └── make/
│
├── public/
│
├── src/
│   ├── components/
│   │   ├── layouts/
│   │   └── ui/
│   │
│   ├── hooks/
│   │   ├── useAuth.ts
│   │   └── useToast.ts
│   │
│   ├── lib/
│   │   └── supabase.ts
│   │
│   ├── pages/
│   │   ├── auth/
│   │   ├── student/
│   │   └── teacher/
│   │
│   ├── services/
│   │   ├── applications.ts
│   │   ├── auth.ts
│   │   ├── events.ts
│   │   ├── tasks.ts
│   │   └── volunteers.ts
│   │
│   ├── types/
│   │   └── index.ts
│   │
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
│
├── supabase/
│   └── migrations/
│       └── 001_initial.sql
│
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
├── vite.config.ts
└── README.md

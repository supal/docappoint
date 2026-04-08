# DocAppoint - Doctor Appointment Management System

A modern web and mobile application for managing doctor appointments and patient queues.

## Features

✨ **Doctor Configuration** - Create and manage doctor profiles with specialty, chamber, floor and room information
👥 **Patient Management** - Add multiple patients, track status, and confirm presence
🔐 **Authentication** - Secure authentication using Clerk
🌐 **Public Queue Display** - Publicly accessible patient queue URLs with date filtering
📱 **Mobile Friendly** - Responsive design for web and mobile views

## Tech Stack

- **Frontend**: Next.js 16+ with React and Tailwind CSS
- **Backend**: Next.js API Routes
- **Authentication**: Clerk
- **Database**: PostgreSQL with Supabase
- **ORM**: Prisma with auto-incrementing serial numbers

## Quick Start

### 1. Set Up Environment Variables

Edit `.env.local`:

```env
# Database (Supabase PostgreSQL)
DATABASE_URL="postgresql://postgres:PASSWORD@db.PROJECT_REF.supabase.co:5432/postgres"

# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_...
CLERK_SECRET_KEY=sk_...
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
```

### 2. Initialize Database

```bash
npx prisma generate
npx prisma migrate dev --name init
```

### 3. Run Development Server

```bash
npm run dev
```

Visit http://localhost:3000

## API Endpoints

**Doctors**: `GET/POST /api/doctors`, `GET/PUT/DELETE /api/doctors/[id]`
**Patients**: `POST /api/patients`, `PUT/DELETE /api/patients/[id]`
**Public Queue**: `GET /api/patients/public/[doctorId]?date=YYYY-MM-DD`

## Database Schema

**Doctor**: id, userId, name (required), specialty, chamber, floor, room, timestamps
**Patient**: id, serialNumber, doctorId, name, age, sex, visitType, status (pending/visited), presentConfirmed, timestamps

## Deployment

Push to GitHub, connect Vercel, add env vars, and deploy. Run Prisma migrations on the server first.

## Documentation

See [SETUP.md](./SETUP.md) for detailed setup instructions and troubleshooting.

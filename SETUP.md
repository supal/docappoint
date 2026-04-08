# DocAppoint Setup Guide

## Overview

DocAppoint is a full-stack doctor appointment management system with web and mobile support. This guide will help you set it up from scratch.

## Prerequisites

- **Node.js**: v18 or higher
- **npm**: v9 or higher
- A **Supabase** account (https://supabase.com)
- A **Clerk** account (https://clerk.com)
- A **GitHub** account (optional, for deployment)

## Step 1: Supabase Setup

### Create a Supabase Project

1. Go to https://supabase.com and sign in
2. Click "New Project"
3. Enter project name: `docappoint`
4. Set a password (save this - you'll need it)
5. Select your region
6. Click "Create new project" and wait ~2 minutes

### Get Connection Details

1. Once created, go to **Settings > Database**
2. Under "Connection string", select **URI**
3. Copy the connection string
4. It will look like: `postgresql://postgres:[password]@db.[ref].supabase.co:5432/postgres`

**Note**: The password in the URL is shown as `[password]` - replace it with the password you set when creating the project.

## Step 2: Clerk Setup

### Create a Clerk Application

1. Go to https://clerk.com and sign in
2. Click "Create Application"
3. Choose your sign-in method (we recommend Passkey + Email)
4. Click "Create Application"

### Get Clerk Keys

1. In your Clerk dashboard, go to **API keys**
2. Copy:
   - **Publishable Key** (`pk_...`)
   - **Secret Key** (`sk_...`)

### Configure Redirect URLs

1. Go to **Paths** in Clerk dashboard
2. Make sure these are set:
   - Sign in: `/sign-in`
   - Sign up: `/sign-up`
   - After sign in: `/`
   - After sign up: `/`

## Step 3: Project Configuration

### Clone/Download Project

```bash
cd c:\Users\admin\Documents\docappoint
```

### Set Environment Variables

Create or edit `.env.local` file in the project root:

```env
# ====== DATABASE CONFIGURATION ======
# Replace with your actual Supabase connection string
DATABASE_URL="postgresql://postgres:[YOUR_PASSWORD]@db.[YOUR_PROJECT_REF].supabase.co:5432/postgres"

# ====== CLERK AUTHENTICATION ======
# Get these from your Clerk dashboard
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_your_publishable_key_here
CLERK_SECRET_KEY=sk_test_your_secret_key_here

# ====== CLERK REDIRECT URLS ======
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/

# ====== OPTIONAL: SUPABASE CLIENT ======
# Only needed if expanding features to use Supabase client
NEXT_PUBLIC_SUPABASE_URL=https://[YOUR_PROJECT_REF].supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### Initialize Database

Terminal commands:

```bash
# Generate Prisma Client
npx prisma generate

# Create database tables (this creates the schema in your Supabase database)
npx prisma migrate dev --name init

# (Optional) Open Prisma Studio to view your data
npx prisma studio
```

## Step 4: Run the Application

```bash
# Start development server
npm run dev
```

The application will be available at: **http://localhost:3000**

## Step 5: Testing the Application

### First Time Setup

1. Visit http://localhost:3000
2. You'll be redirected to sign up (since you're not authenticated)
3. Sign up with your email or preferred method
4. You'll be redirected to the dashboard

### Create a Doctor

1. Click "Doctor Configuration"
2. Click "Add New Doctor"
3. Fill in:
   - **Doctor Name**: Dr. Smith (required)
   - **Specialty**: Cardiology
   - **Chamber**: Main Hospital
   - **Floor Number**: 2
   - **Room Number**: 201
4. Click "Create Doctor"

### Add Patients

1. Click "Patient Management" or "Add Patients" on the doctor card
2. Select the doctor you just created
3. Click "Add Another Patient" to add multiple patients
4. Fill in patient details:
   - **Name**: Required
   - **Age**: Optional
   - **Sex**: Optional (Male/Female/Other)
   - **Visit Type**: New Visit / Show Report / Follow Up
5. Click "Add Patients"

### View Public Queue

1. From the doctors list, click "View Public List →" on any doctor card
2. This opens the public patient queue
3. Share this link with the doctor to display on their tablet/screen
4. You can update the URL with a date parameter: `/public/[doctor-id]?date=2024-01-15`

## API Endpoints

### Doctors API

```bash
# Get all doctors for current user
curl http://localhost:3000/api/doctors

# Create a new doctor
curl -X POST http://localhost:3000/api/doctors \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Dr. Ahmad",
    "specialty": "Cardiology",
    "chamber": "Main Chamber",
    "floorNumber": 2,
    "roomNumber": 201
  }'
```

### Patients API

```bash
# Add multiple patients
curl -X POST http://localhost:3000/api/patients \
  -H "Content-Type: application/json" \
  -d '{
    "doctorId": "doctor_id_here",
    "patients": [
      {"name": "John Doe", "age": 35, "sex": "Male", "visitType": "New Visit"},
      {"name": "Jane Smith", "age": 28, "sex": "Female", "visitType": "Follow Up"}
    ]
  }'
```

### Public Queue API

```bash
# Get today's queue
curl http://localhost:3000/api/patients/public/[doctor-id]

# Get specific date queue
curl "http://localhost:3000/api/patients/public/[doctor-id]?date=2024-01-15"
```

## Troubleshooting

### "Publishable key not valid"

**Solution**: Check that your Clerk keys are correctly set in `.env.local`

### "Connection refused" on database

**Solution**:
1. Verify DATABASE_URL is correct
2. Check that Supabase project is running
3. Try: `npx prisma migrate status`

### Prisma Client errors

**Solution**:
```bash
rm -r node_modules/.prisma
npx prisma generate
```

### Middleware errors

**Solution**: Make sure `src/middleware.ts` exists (not in root directory)

## Project Structure

```
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── doctors/[id]/route.ts       # Doctor endpoints
│   │   │   ├── patients/[id]/route.ts      # Patient endpoints
│   │   │   └── patients/public/[doctorId]/ # Public queue endpoint
│   │   ├── doctors/page.tsx                # Doctor management
│   │   ├── patients/page.tsx               # Patient management
│   │   ├── public/[doctorId]/page.tsx      # Public queue display
│   │   └── page.tsx                        # Dashboard
│   ├── lib/
│   │   └── prisma.ts                       # Prisma client
│   └── middleware.ts                       # Clerk middleware
├── prisma/
│   ├── schema.prisma                       # Database schema
│   └── migrations/                         # Database migrations
├── .env.local                              # Environment variables
└── README.md                               # Quick reference
```

## Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Go to https://vercel.com and connect your GitHub repo
3. Add environment variables from `.env.local`:
   - `DATABASE_URL`
   - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
   - `CLERK_SECRET_KEY`
4. Click "Deploy"
5. After deployment, run migrations:
   ```bash
   npx prisma migrate deploy
   ```

### Deploy to Other Platforms (AWS, Heroku, etc.)

1. Set same environment variables
2. Ensure PostgreSQL database is accessible
3. Run migrations before starting app:
   ```bash
   npx prisma migrate deploy
   ```
4. Start the application

## Database Schema Details

### Doctor Table
- `id`: Unique identifier (auto-generated)
- `userId`: Clerk user identification
- `name`: Doctor's name (required)
- `specialty`: Medical specialty (optional)
- `chamber`: Chamber/clinic location (optional)
- `floorNumber`: Building floor (optional)
- `roomNumber`: Room number (optional)
- `createdAt`: Creation timestamp
- `updatedAt`: Last update timestamp

### Patient Table
- `id`: Unique identifier
- `serialNumber`: Auto-incrementing number per doctor
- `doctorId`: Reference to doctor
- `name`: Patient's name
- `age`: Patient's age (optional)
- `sex`: Patient's sex (optional)
- `visitType`: New Visit, Show Report, Follow Up
- `status`: Visited or Pending (default: Pending)
- `presentConfirmed`: Presence confirmation (default: false)
- `createdAt`: Creation timestamp
- `updatedAt`: Last update timestamp

## Features Overview

### 1. Doctor Configuration
- Create unlimited doctors
- Store specialty, chamber, and location details
- Each doctor has a unique ID for queue management

### 2. Patient Management
- Add single or bulk patients
- Track patient demographics
- Set visit types and status
- Confirm patient presence

### 3. Authentication
- Secure Clerk authentication
- User-specific data isolation
- Multi-tenancy support

### 4. Public Queue Display
- Publicly accessible queue URLs
- Today's patients displayed by default
- Filter patients by specific dates
- Mobile-responsive design

## Mobile Support

The application is fully responsive and works on:
- Desktop browsers
- Tablets (iPad, Android tablets)
- Mobile phones (iOS, Android)
- Touch-friendly interface

## Next Steps

1. Test all features in development
2. Configure your actual Supabase PostgreSQL connection
3. Set up Clerk authentication properly
4. Deploy to production (Vercel recommended)
5. Create public queue display page for doctors
6. Consider adding doctor tablets/displays for waiting rooms

## Need Help?

- Check this setup guide first
- Review the README.md for quick reference
- Check Supabase documentation: https://supabase.com/docs
- Check Clerk documentation: https://clerk.com/docs
- Check Prisma documentation: https://www.prisma.io/docs/

## Security Notes

- Never commit `.env.local` to version control
- Keep Clerk secret keys confidential
- Use HTTPS in production
- Change Supabase password after initial setup
- Enable Supabase Row Level Security (RLS) for additional protection

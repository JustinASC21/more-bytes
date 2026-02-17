# Supabase Setup Guide for More Bytes

## Step 1: Create Supabase Project

1. Go to https://supabase.com and sign up/login
2. Click "New project"
3. Fill in:
   - **Name**: more-bytes
   - **Database Password**: (save this!)
   - **Region**: Choose closest to you
   - **Pricing Plan**: Free
4. Wait for project to be created (~2 minutes)

## Step 2: Get Your Credentials

1. Go to **Settings** → **API**
2. Copy these values to your `.env` file:

```env
# Project URL
SUPABASE_URL=https://xxxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxxx.supabase.co

# Project API keys
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Important**: 
- `SUPABASE_SERVICE_ROLE_KEY` is SECRET - never commit to git!
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` is safe to expose (it's public)

## Step 3: Enable Email Authentication

1. Go to **Authentication** → **Providers**
2. Make sure **Email** is enabled
3. Configure email settings:
   - For development: **Disable** email confirmation
   - For production: **Enable** email confirmation

To disable email confirmation for testing:
1. **Authentication** → **Settings**
2. Scroll to **Email Auth**
3. **Uncheck** "Enable email confirmations"

## Step 4: Run SQL Migrations

1. Go to **SQL Editor** in Supabase dashboard
2. Click **New Query**
3. Copy and paste the contents of each SQL file in order:

### 4.1: Run `001_create_tables.sql`

```sql
-- Copy contents from server/sql/001_create_tables.sql
-- Paste into SQL Editor and click "Run"
```

### 4.2: Run `003_add_users.sql`

```sql
-- Copy contents from server/sql/003_add_users.sql
-- Paste into SQL Editor and click "Run"
```

**Note**: We skip `002_random_data.sql` as requested.

## Step 5: Verify Database Setup

1. Go to **Table Editor**
2. You should see these tables:
   - `dining` - Restaurant/dining locations
   - `meal_entry` - User meal entries
   - `dine_entry` - User dining records
   - `profiles` - User profile data (optional metadata)

3. Check **Authentication** → **Policies**
   - Row Level Security (RLS) should be enabled
   - Users can only see their own data

## Step 6: Test the Setup

### Local Development

```bash
# Start the backend
cd server
npm install
npm start

# In another terminal, start the frontend
cd client
npm install
npm run dev
```

Visit http://localhost:3000 and try:
1. **Sign up** with a new account
2. **Sign in** with your credentials
3. **Create a meal entry**
4. **View your entries**

### Docker Deployment

```bash
# Build and start all services
docker-compose up --build

# Visit http://localhost
```

## Step 7: Verify RLS (Row Level Security)

Try this test:
1. Sign up as user A
2. Create a meal entry
3. Logout and sign up as user B
4. User B should NOT see user A's meals ✅

This confirms RLS is working!

## Common Issues

### Issue: "Invalid API key"
**Solution**: Double-check your API keys in `.env` match Supabase dashboard

### Issue: "relation does not exist"
**Solution**: Run the SQL migrations in the SQL Editor

### Issue: "Email already registered"
**Solution**: 
- Use a different email, OR
- Go to Authentication → Users and delete the test user

### Issue: "Row Level Security policy violation"
**Solution**: 
- Verify RLS policies were created (check SQL file)
- Make sure you're logged in when making requests

### Issue: Email confirmation required
**Solution**: 
- **Development**: Disable email confirmation in Auth settings
- **Production**: Configure SMTP settings for email delivery

## Production Deployment

When deploying to production:

1. **Enable email confirmation**:
   - Authentication → Settings → Enable email confirmations
   - Configure SMTP (or use Supabase's built-in email)

2. **Set up custom domain** (optional):
   - Settings → API → Custom Domain

3. **Configure CORS** if needed:
   - Settings → API → CORS settings

4. **Add environment variables** to your hosting platform:
   - Vercel, Railway, or other platforms
   - Add all `SUPABASE_*` and `NEXT_PUBLIC_SUPABASE_*` vars

## Architecture Overview

```
┌─────────────────┐
│   Frontend      │
│   (Next.js)     │ ──→ Supabase Auth (direct)
│                 │
│   - Sign up     │
│   - Sign in     │
│   - Sign out    │
└────────┬────────┘
         │
         │ API calls with JWT token
         ▼
┌─────────────────┐
│   Backend       │
│   (Express)     │ ──→ Supabase Database
│                 │
│   - Verify JWT  │
│   - Query data  │
│   - RLS applies │
└─────────────────┘
```

## Benefits of Supabase

✅ **Free tier**: 500MB database, 50,000 monthly active users
✅ **Built-in auth**: Email, OAuth (Google, GitHub, etc.)
✅ **Real-time**: Subscribe to database changes
✅ **Row Level Security**: Users can only access their own data
✅ **No server maintenance**: Fully managed
✅ **Automatic backups**: Daily backups included
✅ **Edge functions**: Deploy serverless functions

## Next Steps

- Add OAuth providers (Google, GitHub, etc.)
- Set up email templates
- Configure storage for profile images
- Enable real-time subscriptions
- Add database backups

## Support

- Supabase Docs: https://supabase.com/docs
- More Bytes Issues: [Your GitHub repo]

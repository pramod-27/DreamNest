# 🔧 Environment Variables Guide

This guide explains all environment variables used in DreamNest and where to get them.

## 📋 Required Environment Variables

### 1. Supabase Configuration

**Where to get:** [supabase.com](https://supabase.com) → Your Project → Settings → API

```bash
# Your Supabase project URL
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co

# Your Supabase anonymous key (starts with eyJhbGci...)
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here

# Your Supabase service role key (starts with eyJhbGci...)
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
```

**Step-by-step:**
1. Go to your Supabase project dashboard
2. Click "Settings" in the left sidebar
3. Click "API" under "Configuration"
4. Copy the URL, anon key, and service role key

### 2. Google OAuth Configuration

**Where to get:** [Google Cloud Console](https://console.cloud.google.com) → APIs & Services → Credentials

```bash
# Your Google OAuth Client ID
GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com

# Your Google OAuth Client Secret
GOOGLE_CLIENT_SECRET=your-client-secret-here
```

**Step-by-step:**
1. Go to Supabase → Authentication → Providers → Google
2. Click "Get Google Client ID"
3. This opens Google Cloud Console
4. Create new OAuth 2.0 Client ID:
   - Application type: Web application
   - Name: DreamNest
   - Authorized JavaScript origins: `http://localhost:3000` (for development)
   - Authorized redirect URIs: `http://localhost:3000/auth/callback`
5. Copy the Client ID and Client Secret

### 3. App Configuration

```bash
# Your app URL (for development)
NEXT_PUBLIC_APP_URL=http://localhost:3000

# For production, change to:
# NEXT_PUBLIC_APP_URL=https://your-app.vercel.app
```

## 📧 Optional Environment Variables

### Email Service (Resend)

**Where to get:** [resend.com](https://resend.com)

```bash
# Resend API key (free: 3,000 emails/month)
RESEND_API_KEY=re_your-resend-api-key
```

**Benefits:**
- Welcome emails
- Quotation confirmations
- Lead notifications
- Password reset emails

### Google Analytics

**Where to get:** [analytics.google.com](https://analytics.google.com)

```bash
# Google Analytics 4 Measurement ID
NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX
```

**Benefits:**
- User behavior tracking
- Page view analytics
- Conversion tracking
- Traffic sources

### Error Monitoring (Sentry)

**Where to get:** [sentry.io](https://sentry.io)

```bash
# Sentry DSN for error tracking
SENTRY_DSN=https://your-sentry-dsn@sentry.io/project-id
```

**Benefits:**
- Error tracking and reporting
- Performance monitoring
- User session recordings
- Release tracking

## 📁 .env.local Template

Create a file named `.env.local` in your project root:

```bash
# ==========================================
# REQUIRED: Supabase Configuration
# ==========================================
# Get these from: Supabase → Settings → API
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# ==========================================
# REQUIRED: Google OAuth
# ==========================================
# Get these from: Google Cloud Console → Credentials
GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret-here

# ==========================================
# REQUIRED: App Configuration
# ==========================================
# Development: http://localhost:3000
# Production: https://your-app.vercel.app
NEXT_PUBLIC_APP_URL=http://localhost:3000

# ==========================================
# OPTIONAL: Email Service (Resend)
# ==========================================
# Get this from: resend.com → API Keys
# Free tier: 3,000 emails/month
RESEND_API_KEY=re_your-resend-api-key

# ==========================================
# OPTIONAL: Google Analytics
# ==========================================
# Get this from: analytics.google.com → Admin → Data Streams
# Format: G-XXXXXXXXXX
NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX

# ==========================================
# OPTIONAL: Error Monitoring (Sentry)
# ==========================================
# Get this from: sentry.io → Projects → Settings → Client Keys (DSN)
SENTRY_DSN=https://your-sentry-dsn@sentry.io/project-id
```

## 🔍 Testing Your Setup

### Step 1: Verify Environment Variables

Run this command to check your variables are loaded:

```bash
npm run build
```

If build succeeds, your environment variables are properly configured.

### Step 2: Test Database Connection

1. Start the app: `npm run dev`
2. Open [http://localhost:3000](http://localhost:3000)
3. Try to sign in with Google
4. Check browser console for any errors

### Step 3: Test Admin Panel

1. Deploy NocoDB (see SETUP.md)
2. Connect to your Supabase database
3. You should see all tables (communities, towers, flats, etc.)

## 🚀 Production Environment Variables

When deploying to Vercel:

1. Go to your Vercel project dashboard
2. Click "Settings" → "Environment Variables"
3. Add all required variables from .env.local
4. **Important:** Update `NEXT_PUBLIC_APP_URL` to your Vercel URL
5. Update Google OAuth redirect URIs to include your production URL

### Example Production Variables:

```bash
# Production URL
NEXT_PUBLIC_APP_URL=https://dream-nest.vercel.app

# Supabase (same as development)
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here

# Google OAuth (update redirect URIs)
GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret-here
```

## 🔐 Security Best Practices

### Never Commit .env.local to Git

The `.env.local` file is already in `.gitignore`, but double-check:

```bash
# Should show .env.local in the list
git status --ignored
```

### Use Different Keys for Development and Production

- Development: Use local Supabase project
- Production: Use separate Supabase project
- Never share production keys

### Keep Secrets Secure

- Use strong passwords for database
- Don't share environment variables in public forums
- Use environment-specific API keys when possible

## 🛠️ Troubleshooting

### Build Error: "NEXT_PUBLIC_SUPABASE_URL is not defined"

**Solution:**
1. Check .env.local exists in project root
2. Verify variable names are correct
3. Ensure no extra spaces or quotes
4. Restart development server

### Database Connection Failed

**Solution:**
1. Verify Supabase project URL is correct
2. Check Supabase project is active (not paused)
3. Test SQL schema was imported correctly
4. Check network connectivity

### Google OAuth Not Working

**Solution:**
1. Verify Client ID and Secret are correct
2. Check redirect URI matches exactly
3. Ensure Google provider is enabled in Supabase
4. Clear browser cookies and cache

### Environment Variables Not Loading

**Solution:**
1. Restart development server
2. Check file is named exactly `.env.local` (not .env.local.txt)
3. Verify no syntax errors in the file
4. Check .gitignore doesn't exclude .env.local

## 📚 Additional Resources

- [Supabase Documentation](https://supabase.com/docs)
- [Google Cloud Console](https://console.cloud.google.com)
- [Vercel Environment Variables](https://vercel.com/docs/concepts/projects/environment-variables)
- [Resend Documentation](https://resend.com/docs)
- [Next.js Environment Variables](https://nextjs.org/docs/basic-features/environment-variables)

---

**💡 Pro Tip:** Save your environment variables in a secure password manager for easy access across projects!
# 🚀 DreamNest Setup Guide

This guide walks you through setting up DreamNest step-by-step. Even if you're not technical, you can get this running in 30 minutes!

## 📋 What You'll Need (Free Accounts)

1. **Google Account** (for OAuth and hosting)
2. **GitHub Account** (for deployment)
3. **Node.js** (download from [nodejs.org](https://nodejs.org))
4. **Email Address** (for notifications)

---

## 🔧 Part 1: Backend Setup (Supabase)

### Step 1: Create Supabase Account

1. Go to [supabase.com](https://supabase.com)
2. Click "Sign up with Google"
3. Verify your email
4. Click "Start your project"

### Step 2: Create Database

1. Click "New Project"
2. Organization: Select your Google account
3. Project Details:
   - **Project Name**: `dream-nest`
   - **Database Password**: Create a strong password (save this!)
   - **Region**: Choose closest to your country
4. Click "Create new project"
5. Wait 1-2 minutes for setup

### Step 3: Get API Keys

1. In your Supabase project, click "Settings" → "API"
2. Copy these three values (keep this window open):

```
🔑 Project URL: https://abc123xyz.supabase.co
🔑 Anon Public Key: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
🔑 Service Role Key: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Step 4: Setup Google Sign-In

1. In Supabase, click "Authentication" → "Providers"
2. Click "Google"
3. Click "Enable"
4. Click "Get Google Client ID"
5. This opens Google Cloud Console:
   - Click "Create credentials" → "OAuth client ID"
   - Application type: "Web application"
   - Name: `DreamNest`
   - Authorized JavaScript origins: `http://localhost:3000`
   - Authorized redirect URIs: `http://localhost:3000/auth/callback`
   - Click "Create"
6. Copy the **Client ID** and **Client Secret** back to Supabase
7. Click "Save"

### Step 5: Create Database Tables

1. In Supabase, click "SQL Editor"
2. Copy all the text from the file `supabase/migrations/001_create_initial_schema.sql`
3. Paste it into the SQL Editor
4. Click "Run" (should show "Success")

---

## 💻 Part 2: Frontend Setup

### Step 1: Download & Install Node.js

1. Go to [nodejs.org](https://nodejs.org)
2. Download the LTS version (recommended)
3. Run the installer (accept all defaults)
4. Open Terminal/Command Prompt and verify:
   ```bash
   node --version
   npm --version
   ```

### Step 2: Clone & Setup Project

1. Open Terminal/Command Prompt
2. Navigate to where you want to save the project:
   ```bash
   cd Desktop
   ```
3. Clone the repository:
   ```bash
   git clone https://github.com/your-username/dream-nest.git
   cd dream-nest
   ```
4. Install dependencies:
   ```bash
   npm install
   ```

### Step 3: Configure Environment

1. Create a file named `.env.local` in the dream-nest folder
2. Add your Supabase credentials:

```bash
# Paste your Supabase details here
NEXT_PUBLIC_SUPABASE_URL=https://abc123xyz.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Paste your Google OAuth details here
GOOGLE_CLIENT_ID=123456789-abc.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-abc123xyz

# App settings
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Step 4: Run the App

```bash
npm run dev
```

You should see:
```
✓ Ready in 5s
► Local:   http://localhost:3000
```

Open [http://localhost:3000](http://localhost:3000) in your browser. You should see the DreamNest homepage!

---

## 🗄️ Part 3: Admin Panel Setup (NocoDB)

### Option A: Easy Vercel Deployment (Recommended)

1. Go to [nocodb.com](https://nocodb.com)
2. Click "Deploy to Vercel"
3. Sign in with your Google account
4. Click "Create"
5. Wait for deployment (2-3 minutes)
6. Click your deployed URL
7. Create an admin account (first user becomes super admin)

### Option B: Railway Deployment

1. Go to [railway.app](https://railway.app)
2. Sign up with GitHub
3. Click "New Project" → "Deploy from GitHub"
4. Search for `nocodb/nocodb`
5. Click "Deploy"
6. Add environment variables:
   - `NC_DB`: Your Supabase connection string
   - `NC_AUTH_JWT_SECRET`: Any random string

### Connect NocoDB to Supabase

1. In NocoDB, click "New Project"
2. Select "Connect to existing database"
3. Connection string format:
   ```
   postgresql://postgres:YOUR_PASSWORD@db.abc123xyz.supabase.co:5432/postgres
   ```
4. Test connection and save

---

## 📊 Part 4: Add Sample Data

Using NocoDB (looks like Excel):

1. **Add Communities**
   - Click the `communities` table
   - Click "Add New Row"
   - Fill in sample data:
     - name: `ABC Gardens`
     - location: `Mumbai, Maharashtra`
     - city: `Mumbai`
     - state: `Maharashtra`
     - pincode: `400001`
     - developer_name: `ABC Developers`

2. **Add Towers**
   - Click the `towers` table
   - Add tower: `Tower A` for ABC Gardens
   - total_floors: `20`
   - flats_per_floor: `4`

3. **Add Flats**
   - Click the `flats` table
   - Add sample flats:
     - flat_number: `A-001`
     - floor_number: `1`
     - bhk_type: `2`
     - carpet_area: `850`
     - base_price: `7500000`

4. **Add Materials**
   - Click the `materials` table
   - Add interior materials:
     - name: `Vitrified Tiles`
     - category: `flooring`
     - brand: `Kajaria`
     - price_per_unit: `80`
     - package_tier: `basic`

---

## 🚀 Part 5: Production Deployment

### Deploy to Vercel (Free)

1. **Install Vercel CLI**
   ```bash
   npm i -g vercel
   ```

2. **Login**
   ```bash
   vercel login
   ```
   (Sign in with Google)

3. **Deploy**
   ```bash
   vercel --prod
   ```

4. **Configure Environment**
   - Go to your Vercel dashboard
   - Add all environment variables from `.env.local`
   - Update `NEXT_PUBLIC_APP_URL` to your Vercel URL

5. **Update Google OAuth**
   - Go to [Google Cloud Console](https://console.cloud.google.com)
   - Add your Vercel URL to authorized origins
   - Add `https://your-app.vercel.app/auth/callback` to redirect URIs

---

## 🎯 Test Everything Works

### Checklist:

- [ ] Homepage loads without errors
- [ ] Google Sign-In works
- [ ] Can see communities in NocoDB
- [ ] Mobile responsive design
- [ ] Build completes successfully

### Test Steps:

1. **Test Frontend**
   - Open your app URL
   - Click "Sign In" → "Sign in with Google"
   - Should redirect to Google and back

2. **Test Admin Panel**
   - Open NocoDB
   - Should see all tables
   - Try adding/editing data

3. **Test Mobile**
   - Open app on phone
   - Should look good on mobile

---

## 🔧 Common Issues & Solutions

### Issue: "Module not found" error
```bash
# In your project folder:
rm -rf node_modules package-lock.json
npm install
```

### Issue: Database connection failed
- Check Supabase URL and keys
- Make sure SQL schema was imported
- Verify Supabase project is active

### Issue: Google OAuth not working
- Check Client ID and Secret are correct
- Ensure redirect URI matches exactly
- Clear browser cookies and try again

### Issue: Build fails
- Check all environment variables are set
- Ensure Node.js version is 18+
- Delete .next folder and try again

---

## 💡 Pro Tips

### For Non-Technical Users:
- **Take screenshots** of all setup steps
- **Save passwords** securely (password manager)
- **Test one thing at a time**
- **Don't skip steps**

### For Better Performance:
- Use **good quality images** for properties
- **Compress images** before uploading
- **Test on mobile devices**

### For Scaling:
- Monitor your Supabase usage
- Set up alerts for traffic spikes
- Keep backups of your data

---

## 📞 Need Help?

If you get stuck:
1. **Read error messages carefully**
2. **Google the error** (most issues are common)
3. **Check GitHub issues** for this project
4. **Create a new issue** with:
   - What you tried
   - Error messages
   - Screenshots

---

## 🎉 You're Done!

You now have a complete real estate platform running!

**What you have:**
- ✅ Professional website
- ✅ User authentication
- ✅ Admin panel
- ✅ Database ready for data
- ✅ Mobile responsive design
- ✅ Production deployment ready

**Next steps:**
1. Add your real properties to NocoDB
2. Customize the branding
3. Add your domain
4. Start marketing your platform

**Congratulations!** 🎊
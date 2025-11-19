# 🚀 DreamNest Quick Start Guide

Get your real estate platform running in under 30 minutes! Perfect for non-technical users.

## ⏱️ Time Estimate: 20-30 minutes

## 📋 What You'll Need (All Free)

- ✅ Google Account
- ✅ GitHub Account
- ✅ Node.js installed ([nodejs.org](https://nodejs.org))
- ✅ Email address

---

## 🔧 Step 1: Backend (5 minutes)

### Create Supabase Account
1. Go to [supabase.com](https://supabase.com) → "Sign up with Google"
2. Click "New Project" → Create project named `dream-nest`
3. Save the database password (you'll need it)
4. Wait 2 minutes for setup

### Get Your Credentials
1. In Supabase: Settings → API
2. Copy these 3 keys:
   ```
   📋 Project URL: https://abc123xyz.supabase.co
   📋 Anon Key: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   📋 Service Role Key: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ```

### Setup Database
1. In Supabase: SQL Editor
2. Copy all content from `supabase/migrations/001_create_initial_schema.sql`
3. Paste and click "Run"

### Setup Google Sign-In
1. In Supabase: Authentication → Providers → Google
2. Click "Enable" → "Get Google Client ID"
3. In Google Console: Create OAuth Client ID
4. Authorized origins: `http://localhost:3000`
5. Redirect URIs: `http://localhost:3000/auth/callback`
6. Copy Client ID and Secret back to Supabase

---

## 💻 Step 2: Frontend (5 minutes)

### Clone & Setup
```bash
# Open Terminal/Command Prompt
git clone https://github.com/your-username/dream-nest.git
cd dream-nest
npm install
```

### Configure Environment
Create `.env.local` file:

```bash
# Replace with your actual Supabase credentials
NEXT_PUBLIC_SUPABASE_URL=https://abc123xyz.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-actual-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-actual-service-role-key

# Replace with your Google OAuth credentials
GOOGLE_CLIENT_ID=your-actual-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-actual-client-secret

# App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Start Development
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) - you should see the homepage!

---

## 🗄️ Step 3: Admin Panel (5 minutes)

### Deploy NocoDB
1. Go to [nocodb.com](https://nocodb.com) → "Deploy to Vercel"
2. Sign in with Google
3. Click "Create" → Wait 2 minutes
4. Open your deployed URL
5. Create admin account (first user = super admin)

### Connect to Database
1. In NocoDB: "New Project" → "Connect to existing database"
2. Connection string: `postgresql://postgres:YOUR_PASSWORD@db.abc123xyz.supabase.co:5432/postgres`
3. Test and save connection

---

## 📊 Step 4: Add Sample Data (5 minutes)

Using NocoDB (looks like Excel/Google Sheets):

### Add Community
1. Click `communities` table → "Add New Row"
2. Fill in:
   ```
   name: ABC Gardens
   location: Mumbai, Maharashtra
   city: Mumbai
   state: Maharashtra
   pincode: 400001
   developer_name: ABC Developers
   ```

### Add Tower
1. Click `towers` table → "Add New Row"
2. Fill in:
   ```
   community_id: (select ABC Gardens)
   name: Tower A
   total_floors: 20
   flats_per_floor: 4
   ```

### Add Flats
1. Click `flats` table → "Add New Row"
2. Fill in:
   ```
   tower_id: (select Tower A)
   flat_number: A-001
   floor_number: 1
   bhk_type: 2
   carpet_area: 850
   base_price: 7500000
   price_per_sqft: 8824
   facing: NE
   balconies: 1
   parking_covered: 1
   status: available
   ```

### Add Materials
1. Click `materials` table → "Add New Row"
2. Fill in:
   ```
   name: Vitrified Tiles
   category: flooring
   brand: Kajaria
   price_per_unit: 80
   unit_type: sqft
   package_tier: basic
   in_stock: true
   ```

---

## 🎉 You're Done! Test Everything

### ✅ Success Checklist:
- [ ] Homepage loads at localhost:3000
- [ ] "Sign in with Google" works
- [ ] Can see data in NocoDB
- [ ] Mobile looks good (test on phone)
- [ ] No build errors (`npm run build`)

### Next Steps:
1. **Add more data** to NocoDB (communities, towers, flats, materials)
2. **Customize branding** (edit header.tsx, page.tsx)
3. **Deploy to production** (see README.md)
4. **Add your domain** (Vercel settings)

---

## 🆘 Need Help?

### Quick Fix Commands:
```bash
# Reset dependencies
npm run clean

# Fix TypeScript errors
npm run type-check

# Fix code formatting
npm run lint:fix
```

### Common Issues:
- **"Module not found"** → Run `npm run clean`
- **Database connection failed** → Check Supabase URL and keys
- **Google OAuth not working** → Verify Client ID and redirect URIs
- **Build errors** → Check all environment variables are set

### Get Support:
- 📖 Read full README.md
- 🔧 Check ENVIRONMENT_GUIDE.md
- 📧 Create GitHub issue with error details

---

## 💡 Pro Tips

### For Non-Technical Users:
- Take screenshots of every setup step
- Save passwords in a password manager
- Test one thing at a time
- Don't skip any steps

### For Better Performance:
- Use good quality images for properties
- Compress images before uploading
- Test on mobile devices
- Monitor your Supabase usage

### For Scaling:
- Set up alerts for traffic spikes
- Keep regular backups
- Monitor user analytics
- Plan for paid tiers when needed

---

**🎊 Congratulations!** You now have a complete real estate platform running!

The platform is ready for:
- ✅ User browsing and authentication
- ✅ Admin data management
- ✅ Mobile responsive design
- ✅ Production deployment

**Happy building!** 🏠
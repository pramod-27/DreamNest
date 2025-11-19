# 🏠 DreamNest - Complete Real Estate Platform

A modern, feature-rich real estate platform that makes buying property and managing real estate business effortless. Perfect for real estate agencies, builders, property developers, and individual buyers who want to showcase properties, manage quotations, and run their business efficiently.

**Built with Next.js 16, TypeScript, and Supabase - 100% free and open source.**

## 🌟 Why Choose DreamNest?

- **🏠 Property Showcase**: Beautiful galleries for communities and flat types
- **💰 Smart Pricing**: Dynamic pricing formulas you control
- **📦 Material Catalog**: 200+ materials across 3 quality tiers
- **🛠️ Admin Panel**: No-code management with NocoDB
- **📱 Mobile Ready**: Works perfectly on phones and tablets
- **🚀 Zero Cost**: Free to start, scale as you grow

## ✨ Key Features

### 🏡 For Property Buyers

- **Multi-Community Browsing**: Explore properties from multiple developers in one place
- **Advanced Filtering**: Filter by location, price, BHK type (1BHK, 2BHK, 3BHK, 4BHK, Studio, Penthouse)
- **Interior Customization**: Customize every room with 200+ materials across different price ranges
- **Real-Time Pricing**: Get instant, detailed quotations with cost breakdown
- **Virtual Tours**: 360° property views and detailed floor plans
- **Wishlist & Comparison**: Save favorites and compare multiple properties
- **Image Galleries**: High-quality photos with zoom and navigation

### 🛠️ For Administrators (No Coding Required!)

- **Spreadsheet-Like Interface**: NocoDB provides Excel-like data management
- **Drag & Drop**: Add communities, towers, flats, and materials visually
- **Visual Image Management**: Upload and organize property photos
- **Role-Based Access**: Super Admin, Manager, Sales Agent roles
- **One-Click Reports**: Analytics and lead management
- **API Integration**: Connect with other tools seamlessly

### 💼 For Business Owners

- **Dynamic Pricing Control**: Create custom pricing formulas without coding
- **Quotation Templates**: Standardized quotation system
- **Material Management**: Organized catalog with tier pricing (Basic, Moderate, Premium)
- **Performance Monitoring**: Track app performance and user behavior
- **Lead Management**: Automatic lead capture and follow-up
- **Professional Branding**: Customize with your logo and colors

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- Git (for cloning)
- Google Account (for OAuth)
- Free email account (for notifications)

### Step 1: Clone the Repository
```bash
git clone https://github.com/your-username/dream-nest.git
cd dream-nest
```

### Step 2: Install Dependencies
```bash
npm install

npm install -D tailwindcss@3 postcss autoprefixer
npx tailwindcss init -p
```

### Step 3: Set Up Supabase (Backend Database)

1. **Create Supabase Account**
   - Go to [supabase.com](https://supabase.com)
   - Click "Sign Up" and create a free account using Google
   - Verify your email address

2. **Create New Project**
   - Click "New Project"
   - Select your organization
   - Set project name: `dream-nest-platform`
   - Set a strong database password (save it!)
   - Select a region closest to your users
   - Click "Create new project" (wait 1-2 minutes)

3. **Get Your Supabase Credentials**
   - Go to Project Settings → API
   - Copy these values:
     ```
     Project URL: https://your-project-id.supabase.co
     anon key: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
     service_role key: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
     ```

4. **Set Up Database Schema**
   - Go to SQL Editor in your Supabase project
   - Copy and paste the entire content from `supabase/migrations/001_create_initial_schema.sql`
   - Click "Run" to create all tables

5. **Enable Phone Authentication**
   - Go to Authentication → Settings
   - Enable "Enable phone sign-up"
   - Set "Phone Provider" to "Twilio" (we'll use free SMS provider)
   - For development, you can skip this and use Google OAuth only

6. **Set Up Google OAuth**
   - Go to Authentication → Providers → Google
   - Enable Google provider
   - Click "Get Google Client ID" (this opens a new tab)
   - Sign in with your Google account
   - Create a new OAuth 2.0 Client ID:
     - Application type: Web application
     - Name: DreamNest Platform
     - Authorized JavaScript origins: `http://localhost:3000`
     - Authorized redirect URIs: `http://localhost:3000/auth/callback`
   - Copy the Client ID and Client Secret back to Supabase

### Step 4: Set Up Environment Variables

Create a file named `.env.local` in the project root:

```bash
# Supabase Configuration (Get these from your Supabase project)
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here

# Google OAuth (Get these from Google Cloud Console)
GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-google-client-secret

# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Optional: Email Service (for notifications)
RESEND_API_KEY=re_your-resend-api-key

# Optional: Analytics
NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX
```

### Step 5: Run the Application

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🗄️ Setting Up NocoDB (Admin Panel)

### What is NocoDB?
NocoDB is a no-code tool that turns your database into a smart spreadsheet. It's perfect for non-technical users to manage communities, flats, materials, and leads.

### Step 1: Deploy NocoDB (Free)

**Option A: Railway (Recommended)**
1. Go to [railway.app](https://railway.app)
2. Sign up with GitHub
3. Click "New Project" → "Deploy from GitHub"
4. Select the NocoDB repository: `nocodb/nocodb`
5. Set environment variables:
   ```
   NC_DB=pg://postgres:password@your-supabase-url:5432/postgres
   NC_AUTH_JWT_SECRET=your-secret-key
   ```
6. Click "Deploy"

**Option B: Vercel (Easier)**
1. Go to [nocodb.com](https://nocodb.com) → "Deploy to Vercel"
2. Click "Deploy"
3. Connect your Supabase database when prompted

### Step 2: Configure NocoDB

1. Open your deployed NocoDB instance
2. Sign up as the first user (this makes you Super Admin)
3. Connect to your Supabase database using the connection string
4. You'll see all your tables (communities, towers, flats, materials, etc.)

### Step 3: Add Sample Data

Using NocoDB (it looks like Excel/Google Sheets):

1. **Add Communities**
   - Go to the `communities` table
   - Click "Add New Row"
   - Fill in: name, location, city, state, pincode, developer_name
   - Add featured images (upload URLs)

2. **Add Towers**
   - Go to the `towers` table
   - Add towers for each community
   - Fill in: name, total_floors, flats_per_floor

3. **Add Flats**
   - Go to the `flats` table
   - Add flats for each tower
   - Fill in: flat_number, floor_number, bhk_type, carpet_area, base_price

4. **Add Materials**
   - Go to the `materials` table
   - Add interior materials
   - Fill in: name, category, brand, price_per_unit, package_tier

## 📱 Mobile Development

The platform is fully responsive and works great on mobile. No additional setup needed!

## 🚀 Production Deployment

### Deploy Frontend to Vercel (Free)

1. **Install Vercel CLI**
   ```bash
   npm i -g vercel
   ```

2. **Login to Vercel**
   ```bash
   vercel login
   ```

3. **Deploy**
   ```bash
   vercel --prod
   ```

4. **Update Environment Variables**
   - Go to your Vercel project dashboard
   - Add all environment variables from `.env.local`
   - Update `NEXT_PUBLIC_APP_URL` to your Vercel URL

### Configure Production Google OAuth

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Select your project
3. Go to APIs & Services → Credentials
4. Update your OAuth Client:
   - Add your Vercel URL to authorized origins
   - Add `https://your-app.vercel.app/auth/callback` to redirect URIs

## 📧 Setting Up Email Service

1. **Sign up for Resend** (Free: 3,000 emails/month)
   - Go to [resend.com](https://resend.com)
   - Create account and verify domain
   - Get your API key

2. **Add to Environment Variables**
   ```
   RESEND_API_KEY=re_your-api-key
   ```

3. **Email Templates**
   - Welcome emails automatically sent
   - Quotation confirmations
   - Lead notifications to sales team

## 🛠️ Customization Guide

### Adding Your Branding

1. **Update Logo and Colors**
   - Edit `src/components/layout/header.tsx`
   - Replace the DreamNest logo with your brand

2. **Update Color Scheme**
   - Edit `tailwind.config.ts`
   - Update primary colors to match your brand

3. **Customize Content**
   - Edit `src/app/page.tsx` for homepage content
   - Update company information in footer

### Adding New Features

The platform is modular. You can easily add:
- New material categories
- Additional property types
- Custom authentication providers
- Payment gateways
- Advanced analytics

## 🔧 Troubleshooting

### Common Issues

**Build Error: Module not found**
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

**Database Connection Failed**
- Check your Supabase URL and keys
- Ensure SQL schema was imported correctly
- Verify Supabase project is active

**Google OAuth Not Working**
- Check Client ID and Secret are correct
- Ensure redirect URI matches exactly
- Clear browser cookies and try again

**Authentication Issues**
- Ensure RLS policies are set up correctly
- Check Supabase Auth settings
- Verify environment variables

### Getting Help

1. **Check the logs**: Look at browser console and terminal output
2. **Verify setup**: Ensure all steps were followed correctly
3. **Test database**: Try connecting to Supabase directly
4. **Check environment**: Verify all required variables are set

## 📊 Analytics and Monitoring

### Google Analytics
1. Create a GA4 property at [analytics.google.com](https://analytics.google.com)
2. Get your Measurement ID (`G-XXXXXXXXXX`)
3. Add to environment variables

### Error Monitoring (Optional)
1. Create a Sentry account at [sentry.io](https://sentry.io)
2. Create a new project for Next.js
3. Add your DSN to environment variables

## 💡 Advanced Features

### Adding Your Own Domain

1. **Vercel**
   - Go to project settings
   - Add your custom domain
   - Update DNS records as instructed

2. **Update Google OAuth**
   - Add your custom domain to authorized origins
   - Update redirect URIs

### Scaling Beyond Free Tier

When you grow, you can upgrade:
- **Supabase Pro** ($25/month): More database, MAU, and storage
- **Vercel Pro** ($20/month): More bandwidth and edge functions
- **Resend Pro** ($20/month): More emails and priority support

## 🤝 Contributing

We welcome contributions! Please read our contributing guidelines before submitting pull requests.

### Development Workflow

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

If you need help:
1. Check this README thoroughly
2. Search existing issues on GitHub
3. Create a new issue with detailed information
4. Include steps to reproduce any problems

## 🎯 Success Metrics

After setup, you should see:
- ✅ Homepage loads without errors
- ✅ Supabase tables are accessible via NocoDB
- ✅ Google OAuth works (optional)
- ✅ Mobile responsive design
- ✅ Build process completes successfully

---

**🎉 Congratulations!** You now have a complete real estate platform ready for production. The platform can handle thousands of users and properties, all running on free infrastructure tiers.

**Need help?** Feel free to open an issue or contact our support team. We're here to help you succeed!

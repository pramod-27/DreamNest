#!/bin/bash

# DreamNest Setup Script
# This script helps you set up the DreamNest platform

echo "🏠 Welcome to DreamNest Setup!"
echo "This script will guide you through the setup process."
echo ""

# Check Node.js installation
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js from https://nodejs.org"
    exit 1
fi

echo "✅ Node.js is installed: $(node --version)"
echo ""

# Check npm installation
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install Node.js from https://nodejs.org"
    exit 1
fi

echo "✅ npm is installed: $(npm --version)"
echo ""

# Install dependencies
echo "📦 Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    exit 1
fi

echo "✅ Dependencies installed successfully"
echo ""

# Create .env.local if it doesn't exist
if [ ! -f .env.local ]; then
    echo "📝 Creating .env.local file..."
    cp .env.example .env.local
    echo "✅ Created .env.local file"
    echo ""
    echo "⚠️  IMPORTANT: Please edit .env.local and add your Supabase and Google OAuth credentials"
    echo ""
    echo "📋 Setup Checklist:"
    echo "1. Create Supabase account at https://supabase.com"
    echo "2. Create new project and get API keys"
    echo "3. Set up Google OAuth in Supabase"
    echo "4. Import database schema from supabase/migrations/001_create_initial_schema.sql"
    echo "5. Update .env.local with your credentials"
    echo "6. Deploy NocoDB for admin panel"
    echo ""
    echo "📖 For detailed instructions, see SETUP.md"
    echo ""
else
    echo "✅ .env.local file already exists"
    echo ""
fi

# Test build
echo "🔨 Testing build..."
npm run build

if [ $? -eq 0 ]; then
    echo "✅ Build successful!"
    echo ""
    echo "🚀 Ready to start development!"
    echo "Run 'npm run dev' to start the development server"
else
    echo "❌ Build failed. Please check the error messages above"
    exit 1
fi
#!/bin/bash

# Recipe Sharing Platform - GitHub Setup Script
echo "🚀 Setting up GitHub repository for Recipe Sharing Platform..."

# Check if git is initialized
if [ ! -d ".git" ]; then
    echo "📦 Initializing git repository..."
    git init
else
    echo "✅ Git repository already initialized"
fi

# Add all files
echo "📁 Adding files to git..."
git add .

# Create initial commit
echo "💾 Creating initial commit..."
git commit -m "Initial commit: Recipe sharing platform with autopublish workflow"

# Get GitHub username
echo "🔗 Please enter your GitHub username:"
read GITHUB_USERNAME

# Add remote origin
echo "🌐 Adding GitHub remote..."
git remote add origin https://github.com/$GITHUB_USERNAME/recipe-sharing-platform.git

# Set main branch and push
echo "📤 Pushing to GitHub..."
git branch -M main
git push -u origin main

echo "✅ Setup complete! Your project is now on GitHub with automatic publishing enabled."
echo "🔗 Repository URL: https://github.com/$GITHUB_USERNAME/recipe-sharing-platform"
echo ""
echo "📋 Next steps:"
echo "1. Go to your repository on GitHub"
echo "2. Check the Actions tab to see the automatic publishing workflow"
echo "3. Every push to main branch will trigger automatic publishing"
echo "4. Consider setting up Vercel deployment for live hosting"

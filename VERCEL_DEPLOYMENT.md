# Vercel Deployment Guide

## ✅ Fixed: Gemini API Integration

The app is now configured to work on Vercel using serverless functions.

## 📁 Files Created/Modified

1. **`api/gemini.js`** - Vercel serverless function for Gemini API
2. **`api/health.js`** - Health check endpoint
3. **`vercel.json`** - Vercel configuration
4. **`package.json`** - Added `vercel-build` script

## 🚀 Deployment Steps

### 1. Set Environment Variables in Vercel

Go to **Vercel Dashboard** → Your Project → **Settings** → **Environment Variables**

Add these variables:
- **Key:** `GEMINI_API_KEY`
- **Value:** Your actual Gemini API key (from https://makersuite.google.com/app/apikey)
- **Environment:** Production, Preview, Development (select all)

### 2. Deploy to Vercel

**Option A: Via GitHub (Recommended)**
1. Push your code to GitHub
2. Connect repository to Vercel
3. Vercel will auto-detect and deploy

**Option B: Via Vercel CLI**
```bash
npm i -g vercel
vercel login
vercel --prod
```

### 3. Verify Deployment

After deployment, check:
- Frontend loads: `https://your-app.vercel.app`
- Health check: `https://your-app.vercel.app/api/health`
- Gemini API: Should work when you click on the map

## 🔧 How It Works

### Local Development
- Uses Express server (`server/index.js`) on port 5001
- Frontend proxies `/api/*` to `http://localhost:5001`

### Vercel Production
- Uses serverless functions in `api/` folder
- Vercel automatically routes `/api/gemini` → `api/gemini.js`
- No Express server needed

## 🐛 Troubleshooting

### Issue: "Gemini API key not configured"
**Solution:** 
- Go to Vercel Dashboard → Settings → Environment Variables
- Add `GEMINI_API_KEY` with your actual key
- Redeploy the project

### Issue: "Function timeout"
**Solution:**
- The function has 30s timeout (configured in vercel.json)
- If still timing out, check Gemini API response times

### Issue: "CORS errors"
**Solution:**
- CORS is handled in the serverless function
- Should work automatically

### Issue: "404 on /api/gemini"
**Solution:**
- Make sure `api/gemini.js` exists in the root `api/` folder
- Check `vercel.json` routes are correct
- Redeploy after changes

## 📝 Notes

- The `server/index.js` file is kept for local development
- On Vercel, only `api/` folder functions are used
- Environment variables must be set in Vercel Dashboard (not `.env` file)


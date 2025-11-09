# Earth Mining Analyzer - React + Node Version

A full-stack React + Node.js application that provides proactive environmental impact assessment for potential mining sites using AI-powered analysis.

## 🚀 Features

- **React Frontend**: Modern, component-based UI
- **Node.js Backend**: Secure API proxy for Gemini API
- **Interactive Map**: Leaflet map with click-to-analyze
- **AI-Powered Analysis**: Gemini AI generates risk assessments
- **Real-Time Geocoding**: Automatic location name detection
- **Dark Theme**: Professional, modern interface

## 📁 Project Structure

```
earth-mining-analyzer-react/
├── server/
│   └── index.js          # Express backend server
├── src/
│   ├── components/       # React components
│   │   ├── Map.jsx
│   │   ├── InfoPanel.jsx
│   │   ├── Title.jsx
│   │   ├── LoadingState.jsx
│   │   ├── InitialState.jsx
│   │   └── Results.jsx
│   ├── services/         # API services
│   │   └── api.js
│   ├── utils/            # Utility functions
│   │   └── mineralData.js
│   ├── config.js         # Configuration
│   ├── App.jsx           # Main App component
│   ├── main.jsx          # Entry point
│   └── index.css         # Global styles
├── .env.example          # Environment variables template
├── package.json
├── vite.config.js        # Vite configuration
└── README.md
```

## 🛠️ Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

```bash
# Copy the example file
cp .env.example .env

# Edit .env and add your Gemini API key
# GEMINI_API_KEY=your-actual-api-key-here
```

Get your API key from: https://makersuite.google.com/app/apikey

### 3. Run Development Server

```bash
# Runs both frontend (port 3000/3001) and backend (port 5001)
npm run dev
```

Or run separately:

```bash
# Frontend only (port 3000/3001)
npm run dev:client

# Backend only (port 5001)
npm run dev:server
```

### 4. Open in Browser

- Frontend: http://localhost:3000 (or 3001 if 3000 is in use)
- Backend API: http://localhost:5001/api/gemini

## 🏗️ Build for Production

```bash
# Build React app
npm run build

# Start production server
npm start
```

## 🔧 Configuration

### Environment Variables

Edit `.env` file:

```env
GEMINI_API_KEY=your-gemini-api-key-here
PORT=5001
NODE_ENV=production
```

### API Configuration

Edit `src/config.js` to update:
- Map settings
- Gemini model preferences
- API endpoints

## 🎯 Usage

1. Start the development server: `npm run dev`
2. Open http://localhost:3000 (or 3001) in your browser
3. Click anywhere on the map
4. Wait for analysis (2-3 seconds)
5. View AI-generated risk assessment

## 📝 API Endpoints

### POST `/api/gemini`

Analyze a mining location using Gemini AI.

**Request:**
```json
{
  "prompt": "Your analysis prompt...",
  "models": ["gemini-2.5-flash", "gemini-2.5-pro-latest"],
  "config": {
    "temperature": 0.7,
    "maxOutputTokens": 2048
  }
}
```

**Response:**
```json
{
  "candidates": [...],
  "model": "gemini-2.5-flash"
}
```

### GET `/api/health`

Health check endpoint.

## 🔐 Security

- API keys are stored in `.env` file (gitignored)
- Backend proxies Gemini API calls (keeps keys server-side)
- CORS enabled for development

## 🚀 Deployment

### Vercel

1. Push code to GitHub
2. Connect repository to Vercel
3. Add environment variables in Vercel dashboard:
   - `GEMINI_API_KEY`
   - `NODE_ENV=production`
4. Deploy

### Other Platforms

The app can be deployed to any Node.js hosting platform:
- Heroku
- Railway
- Render
- DigitalOcean

## 🛠️ Tech Stack

- **Frontend**: React 18, Vite, React-Leaflet
- **Backend**: Node.js, Express
- **APIs**: Google Gemini, BigDataCloud Geocoding
- **Styling**: CSS (same as original)

## 📄 License

MIT

---

**Built for proactive, sustainable mining exploration** ⛏️🌱

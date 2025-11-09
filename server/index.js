import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files from React app in production
if (process.env.NODE_ENV === 'production') {
    app.use(express.static(join(__dirname, '../dist')));
}

// Gemini API endpoint
app.post('/api/gemini', async (req, res) => {
    try {
        const apiKey = process.env.GEMINI_API_KEY;
        
        if (!apiKey || apiKey === 'YOUR_GEMINI_API_KEY_HERE') {
            console.error('❌ Gemini API key not configured');
            return res.status(500).json({ 
                error: 'Gemini API key not configured. Please set GEMINI_API_KEY in .env file.' 
            });
        }

        const { prompt, models = ['gemini-2.5-flash'], config = {} } = req.body;

        if (!prompt) {
            return res.status(400).json({ error: 'Prompt is required' });
        }

        console.log(`📝 Processing request with models: ${models.join(', ')}`);

    const requestBody = {
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
            temperature: config.temperature || 0.9,
            maxOutputTokens: config.maxOutputTokens || 4096,
            responseMimeType: config.responseMimeType || 'application/json',
            topP: config.topP || 0.95,
            topK: config.topK || 40,
            ...config
        }
    };

    // Try each model in order
    for (let i = 0; i < models.length; i++) {
        const model = models[i];
        
        try {
            let endpoint;
            if (model === 'gemini-pro') {
                // Use v1 API for gemini-pro
                endpoint = `https://generativelanguage.googleapis.com/v1/models/${model}:generateContent?key=${apiKey}`;
            } else {
                // Use v1beta API for other models
                endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
            }
            
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(requestBody)
            });

            if (response.ok) {
                const data = await response.json();
                return res.json({
                    ...data,
                    model: model
                });
            } else {
                const errorData = await response.json().catch(() => ({}));
                const errorText = await response.text().catch(() => '');
                console.error(`Model ${model} failed:`, {
                    status: response.status,
                    statusText: response.statusText,
                    errorData: errorData,
                    errorText: errorText
                });
                if (i === models.length - 1) {
                    // Last model, return error
                    const errorMessage = errorData.error?.message || 
                                       errorData.message || 
                                       errorText || 
                                       `HTTP ${response.status}: ${response.statusText}`;
                    return res.status(response.status >= 400 && response.status < 600 ? response.status : 500).json({ 
                        error: `All models failed. Last error: ${errorMessage}`,
                        model: model,
                        status: response.status
                    });
                }
                // Try next model
                continue;
            }
        } catch (error) {
            console.error(`Error with model ${model}:`, error);
            console.error('Error details:', {
                message: error.message,
                stack: error.stack,
                name: error.name
            });
            if (i === models.length - 1) {
                return res.status(500).json({ 
                    error: error.message || 'Internal server error',
                    details: process.env.NODE_ENV === 'development' ? error.stack : undefined
                });
            }
            continue;
        }
    }
    } catch (error) {
        console.error('❌ Unexpected error in /api/gemini:', error);
        return res.status(500).json({ 
            error: error.message || 'Internal server error',
            details: process.env.NODE_ENV === 'development' ? error.stack : undefined
        });
    }
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Serve React app in production
if (process.env.NODE_ENV === 'production') {
    app.get('*', (req, res) => {
        res.sendFile(join(__dirname, '../dist/index.html'));
    });
}

app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📝 API endpoint: http://localhost:${PORT}/api/gemini`);
    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'YOUR_GEMINI_API_KEY_HERE') {
        console.warn('⚠️  GEMINI_API_KEY not set. Please configure it in .env file.');
    }
}).on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        console.error(`❌ Port ${PORT} is already in use. Please:`);
        console.error(`   1. Kill the process using port ${PORT}: lsof -ti:${PORT} | xargs kill -9`);
        console.error(`   2. Or change the PORT in .env file`);
        process.exit(1);
    } else {
        console.error('❌ Server error:', err);
        process.exit(1);
    }
});

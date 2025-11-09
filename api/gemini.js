// Vercel Serverless Function for Gemini API
// This file handles /api/gemini requests on Vercel

export default async function handler(req, res) {
    // Enable CORS
    res.setHeader('Access-Control-Allow-Credentials', true);
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
    res.setHeader(
        'Access-Control-Allow-Headers',
        'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
    );

    if (req.method === 'OPTIONS') {
        res.status(200).end();
        return;
    }

    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    try {
        const apiKey = process.env.GEMINI_API_KEY;
        
        if (!apiKey || apiKey === 'YOUR_GEMINI_API_KEY_HERE') {
            console.error('❌ Gemini API key not configured');
            return res.status(500).json({ 
                error: 'Gemini API key not configured. Please set GEMINI_API_KEY in Vercel environment variables.' 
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
                        error: error.message || 'Internal server error'
                    });
                }
                continue;
            }
        }
    } catch (error) {
        console.error('❌ Unexpected error in /api/gemini:', error);
        return res.status(500).json({ 
            error: error.message || 'Internal server error'
        });
    }
}


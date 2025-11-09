// Configuration file for Earth Mining Analyzer

export const CONFIG = {
    // Gemini API Models (in order of preference)
    GEMINI_MODELS: [
        'gemini-2.5-flash',
        'gemini-2.5-pro-latest',
        'gemini-pro' // v1 API fallback
    ],
    
    // Map Configuration
    MAP_CONFIG: {
        center: [20, 0],
        zoom: 2,
        minZoom: 2,
        maxZoom: 19
    },
    
    // Tile Layer Configuration
    TILE_LAYER: {
        url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
        attribution: '© OpenStreetMap contributors © CARTO',
        subdomains: 'abcd',
        maxZoom: 19
    },
    
    // Geocoding API
    GEOCODING_API: 'https://api.bigdatacloud.net/data/reverse-geocode-client',
    
    // Gemini API Configuration
    GEMINI_CONFIG: {
        temperature: 0.9, // Higher temperature for more unique, creative responses
        maxOutputTokens: 4096, // Increased for more detailed responses
        responseMimeType: 'application/json',
        topP: 0.95, // Nucleus sampling for diverse outputs
        topK: 40 // Top-k sampling for variety
    }
};

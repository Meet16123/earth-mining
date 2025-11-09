import { CONFIG } from '../config';
import { generateMockReport } from '../utils/mineralData';

/**
 * Get regional context based on coordinates
 * @param {number} lat - Latitude
 * @param {number} lon - Longitude
 * @returns {Object} Regional context information
 */
function getRegionContext(lat, lon) {
    let description = 'Temperate';
    let characteristics = 'Moderate climate with seasonal variations';
    
    if (lat > 60) {
        description = 'Arctic/Subarctic';
        characteristics = 'Cold climate, permafrost, fragile tundra ecosystems, limited growing seasons';
    } else if (lat < -30) {
        description = 'Southern Hemisphere Temperate';
        characteristics = 'Moderate to cool climate, varied ecosystems, seasonal patterns';
    } else if (Math.abs(lat) < 30) {
        if (lon > 60 && lon < 100) {
            description = 'Central/South Asia';
            characteristics = 'Diverse climates from arid to tropical, high elevation regions, monsoonal patterns';
        } else if (lon > 68 && lon < 97 && lat > 6 && lat < 37) {
            description = 'Indian Subcontinent';
            characteristics = 'Tropical to subtropical, monsoonal climate, high biodiversity, dense population';
        } else if (Math.abs(lat) < 23.5) {
            description = 'Tropical';
            characteristics = 'High temperatures year-round, high rainfall, rich biodiversity, rainforest or savanna ecosystems';
        } else {
            description = 'Subtropical';
            characteristics = 'Warm climate, seasonal rainfall, diverse ecosystems';
        }
    } else if (lat > 30 && lat < 60) {
        description = 'Northern Temperate';
        characteristics = 'Four distinct seasons, moderate precipitation, diverse forest and grassland ecosystems';
    }
    
    return { description, characteristics };
}

/**
 * Get mineral-specific context information
 * @param {Array<string>} minerals - Array of mineral names
 * @returns {Object} Mineral context map
 */
function getMineralContext(minerals) {
    const mineralInfo = {
        'Gold': 'Requires cyanide leaching, significant water usage',
        'Diamond': 'Open-pit or underground mining, large land disturbance',
        'Copper': 'Acid mine drainage risk, large tailings ponds',
        'Iron': 'Dust emissions, large-scale surface mining',
        'Coal': 'Air pollution, acid mine drainage, methane emissions',
        'Uranium': 'Radioactive waste, strict containment required',
        'Rare Earth Elements': 'Toxic processing chemicals, radioactive byproducts',
        'Lithium': 'High water consumption, brine extraction impacts',
        'Silver': 'Cyanide usage, similar to gold extraction',
        'Lead': 'Toxic heavy metal, requires careful handling',
        'Zinc': 'Acid generation potential, water contamination risk',
        'Nickel': 'Sulfur dioxide emissions, acid mine drainage',
        'Bauxite': 'Large-scale land clearing, red mud waste',
        'Manganese': 'Dust exposure risks, water contamination',
        'Titanium': 'Heavy mineral sands, coastal ecosystem impacts',
        'Molybdenum': 'Molybdenum toxicity, water quality concerns',
        'Platinum': 'Deep underground mining, energy intensive'
    };
    
    const context = {};
    minerals.forEach(mineral => {
        if (mineralInfo[mineral]) {
            context[mineral] = mineralInfo[mineral];
        }
    });
    
    return context;
}

/**
 * Get location name from coordinates using reverse geocoding
 * @param {number} lat - Latitude
 * @param {number} lon - Longitude
 * @returns {Promise<string>} Location name
 */
export async function getLocationName(lat, lon) {
    try {
        const response = await fetch(
            `${CONFIG.GEOCODING_API}?latitude=${lat}&longitude=${lon}&localityLanguage=en`
        );
        const data = await response.json();
        
        // Build location name from available data
        let locationParts = [];
        if (data.locality) locationParts.push(data.locality);
        if (data.principalSubdivision) locationParts.push(data.principalSubdivision);
        if (data.countryName) locationParts.push(data.countryName);
        
        const locationName = locationParts.length > 0 
            ? locationParts.join(', ') 
            : `${lat.toFixed(2)}°, ${lon.toFixed(2)}°`;
        
        console.log('Location name:', locationName);
        return locationName;
    } catch (error) {
        console.error('Geocoding error:', error);
        return `${lat.toFixed(2)}°, ${lon.toFixed(2)}°`;
    }
}

/**
 * Call Gemini API for AI analysis via backend
 * @param {number} lat - Latitude
 * @param {number} lon - Longitude
 * @param {string} locationName - Location name
 * @param {Array<string>} minerals - Array of mineral names
 * @returns {Promise<Object>} AI-generated report
 */
export async function callGeminiAPI(lat, lon, locationName, minerals) {
    try {
        // Create a more dynamic and contextual prompt for unique responses
        const regionContext = getRegionContext(lat, lon);
        const mineralContext = getMineralContext(minerals);
        
        const prompt = `You are an expert Geospatial and Environmental Mining Analyst with deep knowledge of regional geology, environmental science, and sustainable mining practices. 

Analyze this specific mining location with detailed, unique insights:

**Location Details:**
- Location: ${locationName}
- Coordinates: Latitude ${lat.toFixed(4)}°, Longitude ${lon.toFixed(4)}°
- Geographic Region: ${regionContext.description}
- Regional Characteristics: ${regionContext.characteristics}

**Mineral Deposits Identified:**
${minerals.map((m, i) => `${i + 1}. ${m}${mineralContext[m] ? ` - ${mineralContext[m]}` : ''}`).join('\n')}

**Analysis Requirements:**
Provide a comprehensive, location-specific environmental risk assessment. Consider:
1. The unique geographic and climatic conditions of ${locationName}
2. The specific extraction challenges and environmental impacts of each mineral type
3. Regional water systems, biodiversity, and ecosystem sensitivity
4. Local community and infrastructure considerations
5. Climate change impacts on this specific region

Generate a detailed JSON response with unique, contextual insights (not generic templates):
{
  "locationName": "${locationName}",
  "coordinates": "${lat.toFixed(4)}, ${lon.toFixed(4)}",
  "minerals": [${minerals.map(m => `"${m}"`).join(', ')}],
  "riskLevel": <number between 1-10>,
  "riskCategory": "<Extreme|High|Medium|Low>",
  "environmentalRisks": {
    "waterContamination": {
      "level": "<Extreme|High|Medium|Low>",
      "details": "<Specific, detailed analysis of water contamination risks for this exact location and these specific minerals. Mention local water sources, aquifers, rivers, or watersheds if relevant.>"
    },
    "ecosystemDisruption": {
      "level": "<Extreme|High|Medium|Low>",
      "details": "<Detailed analysis of ecosystem impacts specific to ${locationName}'s biome, native species, and habitat types.>"
    },
    "airQuality": {
      "level": "<Extreme|High|Medium|Low>",
      "details": "<Specific air quality concerns for this region, considering local climate patterns, wind patterns, and existing air quality conditions.>"
    },
    "biodiversityLoss": {
      "level": "<Extreme|High|Medium|Low>",
      "details": "<Detailed assessment of biodiversity impacts, mentioning specific species or ecosystems at risk in ${locationName}.>"
    }
  },
  "recommendations": [
    "<Location-specific recommendation 1>",
    "<Location-specific recommendation 2>",
    "<Location-specific recommendation 3>",
    "<Location-specific recommendation 4>",
    "<Location-specific recommendation 5>"
  ],
  "miningFeasibility": "<Feasible|Conditional|Not Recommended>",
  "additionalInsights": "<Optional: Any unique regional considerations, geological factors, or environmental concerns specific to this location>"
}

IMPORTANT: Make each response unique and specific to this exact location. Do not use generic templates. Consider the regional context, climate, and specific characteristics of ${locationName}.`;

        const response = await fetch('/api/gemini', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                prompt,
                models: CONFIG.GEMINI_MODELS,
                config: CONFIG.GEMINI_CONFIG
            })
        });

        if (response.ok) {
            const data = await response.json();
            
            // Handle different response structures from Gemini API
            let text = '';
            if (data.candidates && data.candidates[0] && data.candidates[0].content) {
                if (data.candidates[0].content.parts && data.candidates[0].content.parts[0]) {
                    text = data.candidates[0].content.parts[0].text || '';
                } else if (data.candidates[0].content.text) {
                    text = data.candidates[0].content.text;
                }
            } else if (data.text) {
                text = data.text;
            } else if (typeof data === 'string') {
                text = data;
            }
            
            if (!text) {
                throw new Error('No text content in Gemini response');
            }
            
            let cleanText = text.trim();
            
            // Remove markdown code blocks if present
            if (cleanText.startsWith('```json')) {
                cleanText = cleanText.replace(/^```json\s*/i, '').replace(/\s*```\s*$/i, '');
            } else if (cleanText.startsWith('```')) {
                cleanText = cleanText.replace(/^```\s*/i, '').replace(/\s*```\s*$/i, '');
            }
            
            // Try to extract JSON if it's embedded in text
            const jsonMatch = cleanText.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                cleanText = jsonMatch[0];
            }
            
            console.log(`✅ Successfully used model: ${data.model || 'unknown'}`);
            const parsedReport = JSON.parse(cleanText);
            
            // Ensure all required fields are present
            if (!parsedReport.locationName) parsedReport.locationName = locationName;
            if (!parsedReport.coordinates) parsedReport.coordinates = `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
            if (!parsedReport.minerals) parsedReport.minerals = minerals;
            if (!parsedReport.riskLevel) parsedReport.riskLevel = 5;
            if (!parsedReport.riskCategory) parsedReport.riskCategory = 'Medium';
            if (!parsedReport.environmentalRisks) {
                parsedReport.environmentalRisks = {
                    waterContamination: { level: 'Medium', details: 'Standard water contamination risks.' },
                    ecosystemDisruption: { level: 'Medium', details: 'Standard ecosystem disruption risks.' },
                    airQuality: { level: 'Medium', details: 'Standard air quality concerns.' },
                    biodiversityLoss: { level: 'Medium', details: 'Standard biodiversity loss risks.' }
                };
            }
            if (!parsedReport.recommendations) parsedReport.recommendations = [];
            if (!parsedReport.miningFeasibility) parsedReport.miningFeasibility = 'Conditional';
            
            return parsedReport;
        } else {
            const errorData = await response.json().catch(() => ({ error: { message: 'Unknown error' } }));
            throw new Error(`API error: ${response.status} - ${errorData.error?.message || 'Unknown error'}`);
        }
    } catch (error) {
        console.error('Gemini API error:', error);
        console.warn('Using mock data');
        return generateMockReport(lat, lon, locationName, minerals);
    }
}

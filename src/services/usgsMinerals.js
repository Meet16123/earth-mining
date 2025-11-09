/**
 * USGS Mineral Data Service
 * Fetches real mineral deposit locations from OpenStreetMap/Overpass API
 * which contains USGS-style mineral deposit data
 */

// All minerals we want to track - Expanded list
export const MINERAL_TYPES = {
    'Gold': { color: '#FFD700', icon: '🟡' },
    'Silver': { color: '#C0C0C0', icon: '⚪' },
    'Copper': { color: '#B87333', icon: '🟠' },
    'Iron': { color: '#8B4513', icon: '🟤' },
    'Coal': { color: '#2F2F2F', icon: '⚫' },
    'Diamond': { color: '#B9F2FF', icon: '💎' },
    'Platinum': { color: '#E5E4E2', icon: '⚪' },
    'Lithium': { color: '#E6E6FA', icon: '🔵' },
    'Bauxite': { color: '#FFA500', icon: '🟠' },
    'Manganese': { color: '#8B008B', icon: '🟣' },
    'Nickel': { color: '#808080', icon: '⚪' },
    'Zinc': { color: '#7B68EE', icon: '🟣' },
    'Lead': { color: '#696969', icon: '⚫' },
    'Uranium': { color: '#00FF00', icon: '🟢' },
    'Tin': { color: '#C0C0C0', icon: '⚪' },
    'Tungsten': { color: '#4B0082', icon: '🟣' },
    'Chromium': { color: '#228B22', icon: '🟢' },
    'Titanium': { color: '#D3D3D3', icon: '⚪' },
    'Rare Earth Elements': { color: '#FF1493', icon: '🔴' },
    'Phosphate': { color: '#FFD700', icon: '🟡' },
    'Potash': { color: '#FFA500', icon: '🟠' },
    'Molybdenum': { color: '#708090', icon: '⚪' },
    'Cobalt': { color: '#0047AB', icon: '🔵' },
    'Vanadium': { color: '#9FA91F', icon: '🟢' },
    'Antimony': { color: '#C0C0C0', icon: '⚪' },
    'Bismuth': { color: '#9E4FB5', icon: '🟣' },
    'Cadmium': { color: '#FF6347', icon: '🔴' },
    'Mercury': { color: '#E5E4E2', icon: '⚪' },
    'Arsenic': { color: '#808080', icon: '⚫' },
    'Selenium': { color: '#FFA500', icon: '🟠' },
    'Tellurium': { color: '#D3D3D3', icon: '⚪' },
    'Indium': { color: '#4B0082', icon: '🟣' },
    'Gallium': { color: '#C0C0C0', icon: '⚪' },
    'Germanium': { color: '#808080', icon: '⚫' },
    'Rhenium': { color: '#708090', icon: '⚪' },
    'Osmium': { color: '#2F2F2F', icon: '⚫' },
    'Iridium': { color: '#E5E4E2', icon: '⚪' },
    'Palladium': { color: '#C0C0C0', icon: '⚪' },
    'Rhodium': { color: '#D3D3D3', icon: '⚪' },
    'Ruthenium': { color: '#808080', icon: '⚫' },
    'Tantalum': { color: '#4B0082', icon: '🟣' },
    'Niobium': { color: '#708090', icon: '⚪' },
    'Beryllium': { color: '#E6E6FA', icon: '🔵' },
    'Magnesium': { color: '#FFD700', icon: '🟡' },
    'Aluminum': { color: '#C0C0C0', icon: '⚪' },
    'Calcium': { color: '#FFFFFF', icon: '⚪' },
    'Sodium': { color: '#FFA500', icon: '🟠' },
    'Potassium': { color: '#FFD700', icon: '🟡' },
    'Sulfur': { color: '#FFFF00', icon: '🟡' },
    'Phosphorus': { color: '#FF1493', icon: '🔴' },
    'Fluorine': { color: '#B9F2FF', icon: '💎' },
    'Chlorine': { color: '#00FF00', icon: '🟢' },
    'Bromine': { color: '#8B4513', icon: '🟤' },
    'Iodine': { color: '#4B0082', icon: '🟣' },
    'Gypsum': { color: '#FFFFFF', icon: '⚪' },
    'Limestone': { color: '#F5F5DC', icon: '🟡' },
    'Marble': { color: '#E6E6FA', icon: '🔵' },
    'Granite': { color: '#696969', icon: '⚫' },
    'Sandstone': { color: '#D2B48C', icon: '🟤' },
    'Quartz': { color: '#E6E6FA', icon: '🔵' },
    'Feldspar': { color: '#FFA500', icon: '🟠' },
    'Mica': { color: '#C0C0C0', icon: '⚪' },
    'Talc': { color: '#F5F5DC', icon: '🟡' },
    'Kaolin': { color: '#FFFFFF', icon: '⚪' },
    'Bentonite': { color: '#8B4513', icon: '🟤' },
    'Barite': { color: '#FFFFFF', icon: '⚪' },
    'Fluorite': { color: '#B9F2FF', icon: '💎' },
    'Graphite': { color: '#2F2F2F', icon: '⚫' },
    'Asbestos': { color: '#808080', icon: '⚫' },
    'Salt': { color: '#FFFFFF', icon: '⚪' },
    'Borax': { color: '#F5F5DC', icon: '🟡' },
    'Nitrate': { color: '#FFD700', icon: '🟡' },
    'Soda Ash': { color: '#FFFFFF', icon: '⚪' },
    'Sulfur': { color: '#FFFF00', icon: '🟡' }
};

/**
 * Get mineral deposits from OpenStreetMap/Overpass API
 * This queries actual mining sites and mineral deposits
 * @param {Object} bounds - Map bounds {north, south, east, west}
 * @param {Array<string>} minerals - Optional array of specific minerals to search for
 * @returns {Promise<Array>} Array of mineral deposit objects
 */
export async function getUSGSMineralDeposits(bounds, minerals = null) {
    try {
        const { north, south, east, west } = bounds;
        
        // Build Overpass query for mining sites in the visible area
        // Bounding box format: (south,west,north,east)
        const overpassQuery = `
[out:json][timeout:30];
(
  node["landuse"="quarry"](${south},${west},${north},${east});
  node["industrial"="mine"](${south},${west},${north},${east});
  node["landuse"="mine"](${south},${west},${north},${east});
  way["landuse"="quarry"](${south},${west},${north},${east});
  way["industrial"="mine"](${south},${west},${north},${east});
  way["landuse"="mine"](${south},${west},${north},${east});
  relation["landuse"="quarry"](${south},${west},${north},${east});
  relation["industrial"="mine"](${south},${west},${north},${east});
  relation["landuse"="mine"](${south},${west},${north},${east});
);
out center;
`;

        const response = await fetch('https://overpass-api.de/api/interpreter', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: `data=${encodeURIComponent(overpassQuery)}`
        });

        if (response.ok) {
            const data = await response.json();
            const deposits = [];
            
            if (data.elements) {
                data.elements.forEach(element => {
                    if (element.tags) {
                        const tags = element.tags;
                        
                        // Extract coordinates based on element type
                        let lat, lon;
                        if (element.type === 'node') {
                            lat = element.lat;
                            lon = element.lon;
                        } else if (element.center) {
                            lat = element.center.lat;
                            lon = element.center.lon;
                        } else if (element.geometry && element.geometry.length > 0) {
                            // For ways/relations, use first point or calculate centroid
                            const firstPoint = element.geometry[0];
                            lat = firstPoint.lat;
                            lon = firstPoint.lon;
                        }
                        
                        // Skip if no valid coordinates
                        if (!lat || !lon) return;
                        
                        const deposit = {
                            id: element.id,
                            type: element.type,
                            lat: lat,
                            lon: lon,
                            name: tags.name || 'Unnamed Mine',
                            minerals: [],
                            description: tags.description || ''
                        };
                        
                        // Extract minerals from various tag fields
                        const mineralSources = [
                            tags.commodity,
                            tags.resource,
                            tags.mineral,
                            tags.product,
                            tags.raw_material
                        ];
                        
                        mineralSources.forEach(source => {
                            if (source) {
                                const minerals = source.split(/[;,|]/).map(m => m.trim());
                                minerals.forEach(mineral => {
                                    if (mineral) {
                                        // Normalize mineral name
                                        const normalized = normalizeMineralName(mineral);
                                        if (normalized && (!minerals || minerals.includes(normalized))) {
                                            if (!deposit.minerals.includes(normalized)) {
                                                deposit.minerals.push(normalized);
                                            }
                                        }
                                    }
                                });
                            }
                        });
                        
                        // Also check name and description for mineral keywords
                        const nameDesc = `${tags.name || ''} ${tags.description || ''}`.toLowerCase();
                        Object.keys(MINERAL_TYPES).forEach(mineral => {
                            if (nameDesc.includes(mineral.toLowerCase()) || 
                                nameDesc.includes(mineral.split(' ')[0].toLowerCase())) {
                                if (!deposit.minerals.includes(mineral)) {
                                    deposit.minerals.push(mineral);
                                }
                            }
                        });
                        
                        // Only add if we have valid coordinates and at least one mineral
                        if (deposit.lat && deposit.lon && deposit.minerals.length > 0) {
                            deposits.push(deposit);
                        }
                    }
                });
            }
            
            console.log(`✅ Found ${deposits.length} mineral deposits from USGS/OSM data`);
            return deposits;
        }
        
        return [];
    } catch (error) {
        console.error('Error fetching USGS mineral deposits:', error);
        return [];
    }
}

/**
 * Normalize mineral name to match our standard list
 * @param {string} mineral - Raw mineral name from API
 * @returns {string|null} Normalized mineral name or null
 */
function normalizeMineralName(mineral) {
    const normalized = mineral.trim();
    const lower = normalized.toLowerCase();
    
    // Direct match
    if (MINERAL_TYPES[normalized]) {
        return normalized;
    }
    
    // Common variations and aliases
    const aliases = {
        'gold': 'Gold',
        'silver': 'Silver',
        'copper': 'Copper',
        'iron ore': 'Iron',
        'iron': 'Iron',
        'coal': 'Coal',
        'diamond': 'Diamond',
        'diamonds': 'Diamond',
        'platinum': 'Platinum',
        'lithium': 'Lithium',
        'bauxite': 'Bauxite',
        'manganese': 'Manganese',
        'nickel': 'Nickel',
        'zinc': 'Zinc',
        'lead': 'Lead',
        'uranium': 'Uranium',
        'tin': 'Tin',
        'tungsten': 'Tungsten',
        'wolfram': 'Tungsten',
        'chromium': 'Chromium',
        'chrome': 'Chromium',
        'titanium': 'Titanium',
        'rare earth': 'Rare Earth Elements',
        'rare earth elements': 'Rare Earth Elements',
        'ree': 'Rare Earth Elements',
        'phosphate': 'Phosphate',
        'potash': 'Potash',
        'molybdenum': 'Molybdenum',
        'moly': 'Molybdenum',
        'cobalt': 'Cobalt',
        'vanadium': 'Vanadium',
        'antimony': 'Antimony',
        'bismuth': 'Bismuth',
        'cadmium': 'Cadmium',
        'mercury': 'Mercury',
        'arsenic': 'Arsenic',
        'selenium': 'Selenium',
        'tellurium': 'Tellurium',
        'indium': 'Indium',
        'gallium': 'Gallium',
        'germanium': 'Germanium',
        'rhenium': 'Rhenium',
        'osmium': 'Osmium',
        'iridium': 'Iridium',
        'palladium': 'Palladium',
        'rhodium': 'Rhodium',
        'ruthenium': 'Ruthenium',
        'tantalum': 'Tantalum',
        'niobium': 'Niobium',
        'columbium': 'Niobium',
        'beryllium': 'Beryllium',
        'magnesium': 'Magnesium',
        'aluminum': 'Aluminum',
        'aluminium': 'Aluminum',
        'calcium': 'Calcium',
        'sodium': 'Sodium',
        'potassium': 'Potassium',
        'sulphur': 'Sulfur',
        'phosphorus': 'Phosphorus',
        'fluorine': 'Fluorine',
        'chlorine': 'Chlorine',
        'bromine': 'Bromine',
        'iodine': 'Iodine',
        'gypsum': 'Gypsum',
        'limestone': 'Limestone',
        'marble': 'Marble',
        'granite': 'Granite',
        'sandstone': 'Sandstone',
        'quartz': 'Quartz',
        'feldspar': 'Feldspar',
        'mica': 'Mica',
        'talc': 'Talc',
        'kaolin': 'Kaolin',
        'bentonite': 'Bentonite',
        'barite': 'Barite',
        'baryte': 'Barite',
        'fluorite': 'Fluorite',
        'graphite': 'Graphite',
        'asbestos': 'Asbestos',
        'salt': 'Salt',
        'borax': 'Borax',
        'nitrate': 'Nitrate',
        'soda ash': 'Soda Ash',
        'sodium carbonate': 'Soda Ash'
    };
    
    return aliases[lower] || null;
}

/**
 * Get mineral deposits for a specific area (by center point and zoom level)
 * @param {number} lat - Center latitude
 * @param {number} lon - Center longitude
 * @param {number} zoom - Map zoom level
 * @returns {Promise<Array>} Array of mineral deposits
 */
export async function getMineralDepositsForArea(lat, lon, zoom) {
    // Calculate bounds based on zoom level
    // Higher zoom = smaller area
    // For world view, use larger bounds to get more data
    const degreesPerZoom = {
        1: 180,  // Full world
        2: 90,   // World view
        3: 45,
        4: 22.5,
        5: 11.25,
        6: 5.625,
        7: 2.8125,
        8: 1.40625,
        9: 0.703125,
        10: 0.3515625,
        11: 0.17578125,
        12: 0.087890625,
        13: 0.0439453125,
        14: 0.02197265625,
        15: 0.010986328125
    };
    
    const degrees = degreesPerZoom[zoom] || Math.max(0.1, 180 / Math.pow(2, zoom));
    
    // For low zoom levels, expand the search area to get more comprehensive data
    const searchDegrees = zoom <= 3 ? 180 : degrees;
    
    const bounds = {
        north: zoom <= 3 ? 90 : Math.min(90, lat + searchDegrees / 2),
        south: zoom <= 3 ? -90 : Math.max(-90, lat - searchDegrees / 2),
        east: zoom <= 3 ? 180 : lon + searchDegrees / 2,
        west: zoom <= 3 ? -180 : lon - searchDegrees / 2
    };
    
    return await getUSGSMineralDeposits(bounds);
}

/**
 * Get comprehensive mineral deposits for the entire world
 * This loads a large dataset of known mining sites
 * @returns {Promise<Array>} Array of mineral deposits
 */
export async function getAllMineralDeposits() {
    // Load data in chunks to avoid timeout
    const regions = [
        { north: 90, south: 0, east: 180, west: 0 },      // Northern/Eastern hemisphere
        { north: 90, south: 0, east: 0, west: -180 },      // Northern/Western hemisphere
        { north: 0, south: -90, east: 180, west: 0 },       // Southern/Eastern hemisphere
        { north: 0, south: -90, east: 0, west: -180 }      // Southern/Western hemisphere
    ];
    
    const allDeposits = [];
    
    // Load data for each region
    for (const region of regions) {
        try {
            const deposits = await getUSGSMineralDeposits(region);
            allDeposits.push(...deposits);
            // Small delay to avoid overwhelming the API
            await new Promise(resolve => setTimeout(resolve, 500));
        } catch (error) {
            console.error(`Error loading region ${region}:`, error);
        }
    }
    
    // Remove duplicates based on coordinates
    const uniqueDeposits = [];
    const seen = new Set();
    
    allDeposits.forEach(deposit => {
        const key = `${deposit.lat.toFixed(4)}_${deposit.lon.toFixed(4)}`;
        if (!seen.has(key)) {
            seen.add(key);
            uniqueDeposits.push(deposit);
        }
    });
    
    console.log(`✅ Loaded ${uniqueDeposits.length} unique mineral deposits worldwide`);
    return uniqueDeposits;
}


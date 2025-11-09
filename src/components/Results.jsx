/**
 * Clean and format mineral names for display
 * Removes underscores, splits concatenated words, capitalizes properly
 */
function formatMineralName(mineral) {
    if (!mineral) return '';
    
    // Remove leading/trailing underscores and whitespace
    let cleaned = mineral.trim().replace(/^_+|_+$/g, '');
    
    // Replace underscores with spaces
    cleaned = cleaned.replace(/_/g, ' ');
    
    // Comprehensive list of known mineral names (sorted by length, longest first for better matching)
    const mineralNames = [
        'clinoptilolite', 'phillipsite', 'fluorspar', 'fluorite', 'cryolite', 
        'erionite', 'mordenite', 'zeolites', 'zeolite',
        'bauxite', 'manganese', 'tungsten', 'chromium', 'titanium', 'molybdenum',
        'platinum', 'palladium', 'rhodium', 'ruthenium', 'osmium', 'iridium',
        'beryllium', 'germanium', 'selenium', 'tellurium', 'antimony', 'bismuth',
        'cadmium', 'vanadium', 'rhenium', 'tantalum', 'niobium', 'indium', 'gallium',
        'aluminum', 'aluminium', 'magnesium', 'calcium', 'potassium', 'sodium',
        'phosphate', 'potash', 'borax', 'nitrate', 'gypsum', 'limestone', 'sandstone',
        'feldspar', 'bentonite', 'barite', 'baryte', 'graphite', 'asbestos',
        'diamond', 'diamonds', 'uranium', 'lithium', 'cobalt', 'nickel', 'zinc',
        'copper', 'silver', 'gold', 'iron', 'coal', 'lead', 'tin', 'mercury',
        'arsenic', 'quartz', 'mica', 'talc', 'kaolin', 'marble', 'granite',
        'sulfur', 'sulphur', 'phosphorus', 'fluorine', 'chlorine', 'bromine', 'iodine',
        'salt', 'soda ash', 'natural'
    ];
    
    // Convert to lowercase for processing
    let lower = cleaned.toLowerCase();
    const originalLower = lower;
    
    // Find all mineral names in the string (check longest first to avoid partial matches)
    const foundMinerals = [];
    const usedIndices = new Set();
    
    // Sort by length descending to match longest names first
    const sortedMinerals = [...mineralNames].sort((a, b) => b.length - a.length);
    
    for (const name of sortedMinerals) {
        // Use matchAll or indexOf to find all occurrences
        const nameLower = name.toLowerCase();
        let searchIndex = 0;
        
        while (true) {
            const index = originalLower.indexOf(nameLower, searchIndex);
            if (index === -1) break;
            
            const start = index;
            const end = start + name.length;
            
            // Check if this range overlaps with already found minerals
            let overlaps = false;
            for (let i = start; i < end; i++) {
                if (usedIndices.has(i)) {
                    overlaps = true;
                    break;
                }
            }
            
            if (!overlaps) {
                foundMinerals.push(name);
                // Mark indices as used
                for (let i = start; i < end; i++) {
                    usedIndices.add(i);
                }
                break; // Only take first non-overlapping match per mineral
            }
            
            searchIndex = index + 1;
        }
    }
    
    // If we found minerals, use them; otherwise try to split the original
    if (foundMinerals.length > 0) {
        cleaned = foundMinerals.join(' ');
    } else {
        // Try to split by capital letters
        cleaned = cleaned.replace(/([a-z])([A-Z])/g, '$1 $2');
        // Try to split by common patterns
        cleaned = cleaned.replace(/([a-z]+)([a-z]{3,})/g, (match, p1, p2) => {
            // Check if p1 or p2 matches a known mineral
            const p1Lower = p1.toLowerCase();
            const p2Lower = p2.toLowerCase();
            if (mineralNames.some(m => m.includes(p1Lower) || p1Lower.includes(m))) {
                return p1 + ' ' + p2;
            }
            return match;
        });
    }
    
    // Clean up multiple spaces
    cleaned = cleaned.replace(/\s+/g, ' ').trim();
    
    // Capitalize properly
    cleaned = cleaned.split(' ').map(word => {
        if (!word) return '';
        const lower = word.toLowerCase();
        // Use proper capitalization for known minerals
        const mineralMap = {
            'zeolite': 'Zeolite', 'zeolites': 'Zeolite',
            'erionite': 'Erionite',
            'mordenite': 'Mordenite',
            'clinoptilolite': 'Clinoptilolite',
            'phillipsite': 'Phillipsite',
            'fluorspar': 'Fluorspar',
            'fluorite': 'Fluorite',
            'cryolite': 'Cryolite',
            'gold': 'Gold',
            'mercury': 'Mercury',
            'natural': 'Natural'
        };
        
        if (mineralMap[lower]) {
            return mineralMap[lower];
        }
        
        // Default: capitalize first letter
        return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    }).filter(w => w.length > 0).join(' ');
    
    // Remove "Natural" prefix if it's redundant
    cleaned = cleaned.replace(/^Natural\s+/i, '');
    
    return cleaned;
}

/**
 * Process and clean an array of minerals, removing duplicates and formatting
 */
function processMinerals(minerals) {
    if (!Array.isArray(minerals)) return [];
    
    const processed = new Set();
    
    minerals.forEach(mineral => {
        if (!mineral) return;
        
        // First, try to split by common separators
        const parts = mineral.split(/[_,\s]+/).filter(p => p.trim());
        
        parts.forEach(part => {
            const formatted = formatMineralName(part);
            if (formatted && formatted.length > 0) {
                processed.add(formatted);
            }
        });
    });
    
    return Array.from(processed).sort();
}

export default function Results({ lat, lon, locationName, minerals, report }) {
    const riskNum = report.riskLevel || 5;
    const riskCategory = report.riskCategory || 'Medium';
    const riskClass = riskCategory.toLowerCase();
    
    // Clean and format minerals for display
    const cleanedMinerals = processMinerals(minerals);
    
    const risks = Object.entries(report.environmentalRisks || {}).map(([key, value]) => {
        const level = value.level.toLowerCase();
        const formattedKey = key.replace(/([A-Z])/g, ' $1').trim();
        return (
            <div key={key} style={{ marginBottom: '12px', padding: '12px', background: '#1f2937', borderRadius: '8px' }} className="fade-in">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontSize: '14px', fontWeight: 600, color: '#d1d5db' }}>{formattedKey}</span>
                    <span className={`risk-badge risk-${level}`}>{value.level}</span>
                </div>
                <p style={{ fontSize: '12px', color: '#9ca3af' }}>{value.details}</p>
            </div>
        );
    });

    const feasibilityColor = report.miningFeasibility === 'Feasible' 
        ? 'green' 
        : report.miningFeasibility === 'Conditional' 
            ? 'yellow' 
            : 'red';
    
    const riskColor = riskNum >= 8 ? 'red' : riskNum >= 5 ? 'yellow' : 'green';

    return (
        <div className="fade-in">
            <div style={{ marginBottom: '24px' }}>
                <h2 style={{
                    fontSize: '24px',
                    fontWeight: 700,
                    marginBottom: '8px',
                    background: 'linear-gradient(135deg, #67e8f9 0%, #a78bfa 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                }}>
                    {report.locationName || locationName}
                </h2>
                <p style={{ fontSize: '14px', color: '#9ca3af' }}>
                    {report.coordinates || `${lat.toFixed(4)}°, ${lon.toFixed(4)}°`}
                </p>
            </div>
            
            <div style={{ marginBottom: '24px' }}>
                <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#9ca3af', marginBottom: '8px' }}>DISCOVERED MINERALS</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {cleanedMinerals.length > 0 ? (
                        cleanedMinerals.map((m, i) => (
                            <span 
                                key={i} 
                                className="mineral-chip"
                                style={{
                                    display: 'inline-block',
                                    padding: '6px 12px',
                                    backgroundColor: 'rgba(139, 92, 246, 0.2)',
                                    border: '1px solid rgba(139, 92, 246, 0.4)',
                                    borderRadius: '6px',
                                    fontSize: '13px',
                                    fontWeight: 500,
                                    color: '#c4b5fd',
                                    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
                                    textTransform: 'capitalize',
                                    letterSpacing: '0.3px'
                                }}
                            >
                                {m}
                            </span>
                        ))
                    ) : (
                        <span style={{ color: '#9ca3af', fontSize: '13px', fontStyle: 'italic' }}>
                            No minerals identified
                        </span>
                    )}
                </div>
            </div>
            
            <div style={{
                marginBottom: '24px',
                padding: '16px',
                background: 'linear-gradient(to right, rgba(127, 29, 29, 0.3), rgba(113, 63, 18, 0.3))',
                borderRadius: '8px',
                border: '1px solid rgba(239, 68, 68, 0.3)'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '14px', fontWeight: 600, color: '#d1d5db' }}>RISK LEVEL</span>
                    <span style={{ fontSize: '30px', fontWeight: 700, color: riskColor === 'red' ? '#f87171' : riskColor === 'yellow' ? '#fbbf24' : '#4ade80' }}>
                        {riskNum}/10
                    </span>
                </div>
                <div style={{ marginTop: '8px' }}>
                    <span className={`risk-badge risk-${riskClass}`}>{riskCategory} Risk</span>
                </div>
            </div>
            
            <div style={{ marginBottom: '24px' }}>
                <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#9ca3af', marginBottom: '12px' }}>ENVIRONMENTAL RISKS</h3>
                {risks}
            </div>
            
            <div style={{ marginBottom: '24px' }}>
                <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#9ca3af', marginBottom: '12px' }}>RECOMMENDATIONS</h3>
                <ul style={{ listStyle: 'none', padding: 0 }}>
                    {(report.recommendations || []).map((rec, i) => (
                        <li key={i} style={{ fontSize: '14px', color: '#d1d5db', display: 'flex', alignItems: 'start', marginBottom: '8px' }}>
                            <span style={{ color: '#22d3ee', marginRight: '8px' }}>•</span>
                            <span>{rec}</span>
                        </li>
                    ))}
                </ul>
            </div>
            
            <div style={{
                padding: '16px',
                background: 'rgba(22, 78, 99, 0.2)',
                border: '1px solid rgba(6, 182, 212, 0.3)',
                borderRadius: '8px'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ fontSize: '14px', fontWeight: 600, color: '#22d3ee' }}>MINING FEASIBILITY</span>
                    <span style={{
                        padding: '4px 12px',
                        borderRadius: '4px',
                        fontSize: '12px',
                        fontWeight: 600,
                        background: feasibilityColor === 'green' ? '#16a34a' : feasibilityColor === 'yellow' ? '#ca8a04' : '#dc2626'
                    }}>
                        {report.miningFeasibility}
                    </span>
                </div>
            </div>
            
            {report.additionalInsights && (
                <div style={{
                    marginTop: '24px',
                    padding: '16px',
                    background: 'rgba(139, 92, 246, 0.1)',
                    border: '1px solid rgba(139, 92, 246, 0.3)',
                    borderRadius: '8px'
                }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#a78bfa', marginBottom: '8px' }}>ADDITIONAL INSIGHTS</h3>
                    <p style={{ fontSize: '14px', color: '#d1d5db', lineHeight: '1.6' }}>
                        {report.additionalInsights}
                    </p>
                </div>
            )}
        </div>
    );
}

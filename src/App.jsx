import { useState } from 'react';
import Map from './components/Map';
import InfoPanel from './components/InfoPanel';
import Title from './components/Title';
import LoadingState from './components/LoadingState';
import InitialState from './components/InitialState';
import Results from './components/Results';
import { getLocationName, callGeminiAPI } from './services/api';
import { generateRealMineralData } from './utils/mineralData';

function App() {
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [isPanelActive, setIsPanelActive] = useState(false);
    const [panelContent, setPanelContent] = useState(<InitialState />);
    const [error, setError] = useState(null);

    const handleMapClick = async (lat, lon) => {
        setIsAnalyzing(true);
        setIsPanelActive(true);
        setError(null);
        setPanelContent(<LoadingState lat={lat} lon={lon} />);

        try {
            // Get location name and generate REAL minerals using AI
            const locationName = await getLocationName(lat, lon);
            const minerals = await generateRealMineralData(lat, lon, locationName);

            // Get AI analysis with complete data
            const aiReport = await callGeminiAPI(lat, lon, locationName, minerals);

            // Display results
            setPanelContent(
                <Results
                    lat={lat}
                    lon={lon}
                    locationName={locationName}
                    minerals={minerals}
                    report={aiReport}
                />
            );
        } catch (error) {
            console.error('Analysis error:', error);
            setError('Error analyzing location. Please try again.');
            setPanelContent(
                <div style={{ textAlign: 'center', padding: '32px 0', color: '#f87171' }}>
                    <p>{error.message || 'Error analyzing location. Please try again.'}</p>
                </div>
            );
        } finally {
            setIsAnalyzing(false);
        }
    };

    return (
        <div style={{ width: '100%', height: '100vh', position: 'relative' }}>
            <Map onMapClick={handleMapClick} />
            <Title />
            <InfoPanel isActive={isPanelActive} content={panelContent} />
        </div>
    );
}

export default App;

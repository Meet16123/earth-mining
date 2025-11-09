export default function LoadingState({ lat, lon }) {
    return (
        <div style={{ textAlign: 'center', padding: '32px 0' }}>
            <div className="loading-spinner"></div>
            <p style={{ color: '#9ca3af', marginTop: '16px' }}>Analyzing location...</p>
            <p style={{ fontSize: '14px', color: '#6b7280', marginTop: '8px' }}>
                Lat: {lat.toFixed(4)}°, Lon: {lon.toFixed(4)}°
            </p>
        </div>
    );
}

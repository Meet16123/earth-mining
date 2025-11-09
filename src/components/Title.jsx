export default function Title() {
    return (
        <div style={{
            position: 'fixed',
            top: '20px',
            left: '20px',
            zIndex: 1000,
            pointerEvents: 'none',
        }}>
            <h1 style={{
                fontSize: '32px',
                fontWeight: 700,
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                marginBottom: '8px',
            }}>
                Earth Mining Analyzer
            </h1>
            <p style={{ color: 'rgba(255, 255, 255, 0.6)', fontSize: '14px' }}>
                Click anywhere on the map to analyze
            </p>
        </div>
    );
}

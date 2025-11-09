export default function InfoPanel({ isActive, content }) {
    return (
        <div
            style={{
                position: 'fixed',
                top: '20px',
                right: '20px',
                width: '400px',
                maxHeight: '90vh',
                background: 'rgba(15, 15, 15, 0.95)',
                border: '1px solid rgba(59, 130, 246, 0.3)',
                borderRadius: '16px',
                padding: '24px',
                backdropFilter: 'blur(10px)',
                overflowY: 'auto',
                boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5)',
                transform: isActive ? 'translateX(0)' : 'translateX(450px)',
                transition: 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
                zIndex: 1000,
            }}
        >
            {content}
        </div>
    );
}

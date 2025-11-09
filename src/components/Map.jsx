import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { CONFIG } from '../config';
import 'leaflet/dist/leaflet.css';

function MapClickHandler({ onMapClick }) {
    useMapEvents({
        click: (e) => {
            const lat = e.latlng.lat;
            const lon = e.latlng.lng;
            
            console.log('=== Map Click ===');
            console.log('Latitude:', lat.toFixed(6));
            console.log('Longitude:', lon.toFixed(6));
            console.log('Location:', e.latlng);
            
            onMapClick(lat, lon);
        }
    });
    return null;
}

export default function Map({ onMapClick }) {
    const mapRef = useRef(null);

    useEffect(() => {
        // Fix Leaflet default icon issue
        delete L.Icon.Default.prototype._getIconUrl;
        L.Icon.Default.mergeOptions({
            iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
            iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
            shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
        });
    }, []);

    return (
        <div style={{ width: '100%', height: '100vh', position: 'absolute', top: 0, left: 0, zIndex: 1 }}>
            <MapContainer
                center={CONFIG.MAP_CONFIG.center}
                zoom={CONFIG.MAP_CONFIG.zoom}
                style={{ height: '100%', width: '100%' }}
                zoomControl={false}
                attributionControl={true}
                minZoom={CONFIG.MAP_CONFIG.minZoom}
                maxZoom={CONFIG.MAP_CONFIG.maxZoom}
                ref={mapRef}
            >
                <TileLayer
                    url={CONFIG.TILE_LAYER.url}
                    attribution={CONFIG.TILE_LAYER.attribution}
                    subdomains={CONFIG.TILE_LAYER.subdomains}
                    maxZoom={CONFIG.TILE_LAYER.maxZoom}
                />
                <MapClickHandler onMapClick={onMapClick} />
            </MapContainer>
        </div>
    );
}

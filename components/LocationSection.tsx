import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, GeoJSON, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { ProjectInfo } from '../types';
import { uploadFile } from '../services/storageService';
import { parseKmzFile, parseKmzFromUrl } from '../utils/kmzParser';
import L from 'leaflet';

// Fix for default Leaflet marker icons in React
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: markerIcon2x,
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
});

interface LocationSectionProps {
    projectInfo: ProjectInfo;
    onUpdateInfo: (info: Partial<ProjectInfo>) => void;
}

// Helper to auto-zoom to the GeoJSON bounds
const MapUpdater: React.FC<{ data: any }> = ({ data }) => {
    const map = useMap();
    useEffect(() => {
        if (data) {
            try {
                const geoJsonLayer = L.geoJSON(data);
                const bounds = geoJsonLayer.getBounds();
                if (bounds.isValid()) {
                    map.fitBounds(bounds);
                }
            } catch (e) {
                console.error("Error fitting bounds:", e);
            }
        }
    }, [data, map]);
    return null;
};

const LocationSection: React.FC<LocationSectionProps> = ({ projectInfo, onUpdateInfo }) => {
    const kmzInputRef = useRef<HTMLInputElement>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [geoJsonData, setGeoJsonData] = useState<any>(null);
    const [mapError, setMapError] = useState<string | null>(null);

    // Initial Load of KMZ if URL exists
    useEffect(() => {
        if (projectInfo.kmzUrl && !geoJsonData) {
            parseKmzFromUrl(projectInfo.kmzUrl)
                .then(data => setGeoJsonData(data))
                .catch(err => {
                    setMapError("No se pudo cargar el mapa (posible bloqueo CORS o archivo dañado).");
                });
        }
    }, [projectInfo.kmzUrl]);

    const handleKmzUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsUploading(true);
        setMapError(null);

        try {
            // 1. Parse immediately for preview
            const data = await parseKmzFile(file);
            setGeoJsonData(data);

            // 2. Upload to Storage for persistence
            const path = `maps/${Date.now()}_${file.name}`;
            const url = await uploadFile(file, path);
            
            // 3. Update Project Info
            onUpdateInfo({ kmzUrl: url });
        } catch (error) {
            setMapError("Error al procesar el archivo KMZ.");
        } finally {
            setIsUploading(false);
            if (kmzInputRef.current) kmzInputRef.current.value = '';
        }
    };

    return (
        <section className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-12">
            <div className="p-6 border-b border-gray-200 flex justify-between items-center">
                <div>
                    <h3 className="text-2xl font-bold text-gray-900">Ubicación Geográfica</h3>
                    <p className="text-sm text-gray-500">Georreferenciación y Entorno</p>
                </div>
                <div className="flex gap-2">
                    <button 
                        onClick={() => kmzInputRef.current?.click()}
                        disabled={isUploading}
                        className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 transition flex items-center gap-2"
                    >
                        <i className="ph ph-globe-hemisphere-west text-lg text-propietas-light"></i>
                        {isUploading ? 'Procesando...' : 'Subir KMZ'}
                    </button>
                    <input 
                        type="file" 
                        ref={kmzInputRef} 
                        className="hidden" 
                        accept=".kmz,.kml" 
                        onChange={handleKmzUpload}
                    />
                </div>
            </div>

            <div className="p-6">
                <div className="mb-4">
                     <label className="block text-xs font-medium text-gray-500 mb-1">Dirección / Localidad (Editable)</label>
                     <input 
                        type="text" 
                        value={projectInfo.location}
                        onChange={(e) => onUpdateInfo({ location: e.target.value })}
                        className="w-full text-lg font-medium border-gray-300 rounded-md shadow-sm focus:ring-propietas-light focus:border-propietas-light"
                     />
                </div>

                {mapError && (
                    <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-4 text-sm">
                        <i className="ph ph-warning-circle mr-2"></i>
                        {mapError}
                    </div>
                )}

                <div className="h-[400px] w-full rounded-xl overflow-hidden border border-gray-200 bg-gray-100 relative z-0">
                    {!geoJsonData ? (
                        <div className="w-full h-full flex flex-col items-center justify-center text-gray-400">
                            <i className="ph ph-map-trifold text-6xl mb-4"></i>
                            <p>Sube un archivo .KMZ para visualizar la ubicación</p>
                        </div>
                    ) : (
                        <MapContainer 
                            center={[-43.25, -65.3]} // Default fallback (Trelew approx)
                            zoom={13} 
                            style={{ height: '100%', width: '100%' }}
                        >
                            <TileLayer
                                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                            />
                            <GeoJSON data={geoJsonData} />
                            <MapUpdater data={geoJsonData} />
                        </MapContainer>
                    )}
                </div>
            </div>
        </section>
    );
};

export default LocationSection;
import JSZip from 'jszip';
import * as toGeoJSON from '@tmcw/togeojson';

export const parseKmzFile = async (file: File): Promise<any> => {
    try {
        let kmlString = '';
        
        // Check extension
        if (file.name.toLowerCase().endsWith('.kml')) {
             kmlString = await file.text();
        } else {
            // Assume KMZ (Zip)
            try {
                const zip = await JSZip.loadAsync(file);
                // Find the KML file inside the KMZ
                const kmlFile = Object.keys(zip.files).find(filename => filename.endsWith('.kml'));
                
                if (!kmlFile) {
                     // Fallback: maybe it's a KML renamed to .kmz?
                     throw new Error('No inner KML found');
                }
                kmlString = await zip.files[kmlFile].async('string');
            } catch (zipError) {
                console.warn("Zip parse failed, trying to read as plain KML text:", zipError);
                // Fallback: Try reading as plain text in case it's a KML named .kmz
                kmlString = await file.text();
            }
        }

        if (!kmlString) {
             throw new Error("No se pudo extraer contenido KML válido.");
        }

        const parser = new DOMParser();
        const kmlDom = parser.parseFromString(kmlString, 'text/xml');
        
        // Check for parsing errors
        if (kmlDom.getElementsByTagName('parsererror').length > 0) {
             throw new Error("El archivo no es un XML/KML válido.");
        }

        // Convert to GeoJSON
        const geoJson = toGeoJSON.kml(kmlDom);
        
        if (!geoJson || !geoJson.features || geoJson.features.length === 0) {
             console.warn("GeoJSON is empty. The KML might not contain supported features.");
        }

        return geoJson;
    } catch (error) {
        console.error("Error parsing KMZ/KML:", error);
        throw error;
    }
};

export const parseKmzFromUrl = async (url: string): Promise<any> => {
    try {
        const response = await fetch(url);
        const blob = await response.blob();
        // Determine type from URL if possible, otherwise default to checking content
        const filename = url.split('/').pop() || "temp.kmz";
        const file = new File([blob], filename);
        return await parseKmzFile(file);
    } catch (error) {
        console.error("Error fetching/parsing KMZ URL:", error);
        throw error; // Caller handles this (likely CORS issue)
    }
};
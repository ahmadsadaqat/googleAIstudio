

import React, { useEffect, useRef, useState } from 'react';
import { CheckIn } from '../../types';
import { loadGoogleMaps } from '../../utils/mapsLoader';
import { MapIcon } from '../IconComponents';

// Let TypeScript know that the `google` global variable will exist.
declare const google: any;

interface LocationMapModalProps {
  isOpen: boolean;
  onClose: () => void;
  record: CheckIn | null;
  theme: 'light' | 'dark';
}

const LocationMapModal: React.FC<LocationMapModalProps> = ({ isOpen, onClose, record, theme }) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const [scriptState, setScriptState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [scriptErrorMsg, setScriptErrorMsg] = useState<string>('');
  
  useEffect(() => {
    // Only try to load maps when the modal is open to save resources
    if (isOpen) {
      loadGoogleMaps()
        .then(() => setScriptState('ready'))
        .catch((e: Error) => {
          setScriptErrorMsg(e.message);
          setScriptState('error');
        });
    }
  }, [isOpen]);


  useEffect(() => {
    if (isOpen && scriptState === 'ready' && record && mapRef.current) {
      const parseCoords = (coordStr: string | undefined): { lat: number; lng: number } | null => {
        if (!coordStr || coordStr === 'N/A') return null;
        const parts = coordStr.split(',').map(s => parseFloat(s.trim()));
        if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
          return { lat: parts[0], lng: parts[1] };
        }
        return null;
      };

      const checkInCoords = parseCoords(record.checkInLocation);
      const checkOutCoords = parseCoords(record.checkOutLocation);
      const bounds = new google.maps.LatLngBounds();
      
      const mapOptions = {
        center: { lat: 40.7128, lng: -74.0060 }, // Default center
        zoom: 14,
        disableDefaultUI: true,
        zoomControl: true,
        styles: theme === 'dark' ? [
            { elementType: "geometry", stylers: [{ color: "#242f3e" }] }, { elementType: "labels.text.stroke", stylers: [{ color: "#242f3e" }] }, { elementType: "labels.text.fill", stylers: [{ color: "#746855" }] },
            { featureType: "administrative.locality", elementType: "labels.text.fill", stylers: [{ color: "#d59563" }] }, { featureType: "poi", elementType: "labels.text.fill", stylers: [{ color: "#d59563" }] },
            { featureType: "poi.park", elementType: "geometry", stylers: [{ color: "#263c3f" }] }, { featureType: "poi.park", elementType: "labels.text.fill", stylers: [{ color: "#6b9a76" }] },
            { featureType: "road", elementType: "geometry", stylers: [{ color: "#38414e" }] }, { featureType: "road", elementType: "geometry.stroke", stylers: [{ color: "#212a37" }] },
            { featureType: "road", elementType: "labels.text.fill", stylers: [{ color: "#9ca5b3" }] }, { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#746855" }] },
            { featureType: "road.highway", elementType: "geometry.stroke", stylers: [{ color: "#1f2835" }] }, { featureType: "road.highway", elementType: "labels.text.fill", stylers: [{ color: "#f3d19c" }] },
            { featureType: "transit", elementType: "geometry", stylers: [{ color: "#2f3948" }] }, { featureType: "transit.station", elementType: "labels.text.fill", stylers: [{ color: "#d59563" }] },
            { featureType: "water", elementType: "geometry", stylers: [{ color: "#17263c" }] }, { featureType: "water", elementType: "labels.text.fill", stylers: [{ color: "#515c6d" }] }, { featureType: "water", elementType: "labels.text.stroke", stylers: [{ color: "#17263c" }] },
        ] : [],
      };
      
      const map = new google.maps.Map(mapRef.current, mapOptions);

      if (checkInCoords) {
        new google.maps.Marker({
          position: checkInCoords,
          map,
          title: `Check-in: ${record.checkInLocationName || 'Location'}`,
          icon: {
            path: google.maps.SymbolPath.CIRCLE,
            scale: 8,
            fillColor: "#10B981", // Green
            fillOpacity: 1,
            strokeWeight: 2,
            strokeColor: "#FFFFFF"
          }
        });
        bounds.extend(checkInCoords);
      }

      if (checkOutCoords) {
        new google.maps.Marker({
          position: checkOutCoords,
          map,
          title: `Check-out: ${record.checkOutLocationName || 'Location'}`,
          icon: {
            path: google.maps.SymbolPath.CIRCLE,
            scale: 8,
            fillColor: "#EF4444", // Red
            fillOpacity: 1,
            strokeWeight: 2,
            strokeColor: "#FFFFFF"
          }
        });
        bounds.extend(checkOutCoords);
      }
      
      if (checkInCoords && checkOutCoords) {
        const path = new google.maps.Polyline({
            path: [checkInCoords, checkOutCoords],
            geodesic: true,
            strokeColor: theme === 'dark' ? '#63A3AB' : '#4A7C85',
            strokeOpacity: 0.8,
            strokeWeight: 2,
            icons: [{
              icon: { path: 'M 0,-1 0,1', strokeOpacity: 1, scale: 2 },
              offset: '0',
              repeat: '10px'
            }],
        });
        path.setMap(map);
      }

      if (!bounds.isEmpty()) {
        map.fitBounds(bounds);
        if (bounds.getNorthEast().equals(bounds.getSouthWest())) {
            map.setZoom(15);
        } else {
             map.panToBounds(bounds);
             const listener = google.maps.event.addListener(map, "idle", function() { 
                if (map.getZoom() > 16) map.setZoom(16); 
                google.maps.event.removeListener(listener); 
            });
        }
      }

    }
  }, [isOpen, record, theme, scriptState]);

  if (!isOpen || !record) return null;

  const renderContent = () => {
    if (scriptState === 'loading') {
      return (
        <div className="flex items-center justify-center h-full text-gray-500">
           <svg className="animate-spin -ml-1 mr-2 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          Loading map service...
        </div>
      );
    }
    if (scriptState === 'error') {
      return (
        <div className="flex flex-col items-center justify-center text-center h-full p-4">
            <MapIcon className={`w-12 h-12 mb-4 ${theme === 'dark' ? 'text-slate-600' : 'text-slate-400'}`} />
            <p className={`text-lg font-semibold ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>Map Unavailable</p>
            <p className={`text-sm mt-1 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-600'}`}>
                The map service could not be loaded at this time.
            </p>
        </div>
      );
    }
    return null; // The map will be rendered in the div ref
  };


  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex justify-center items-center z-50">
      <div className={`rounded-lg shadow-xl p-6 w-full max-w-xl m-4 border ${theme === 'dark' ? 'bg-nexo-dark-card border-slate-800' : 'bg-white border-slate-200'}`}>
        <div className="flex justify-between items-center mb-4">
          {/* Fix: Corrected a typo in the toLocaleDateString method name. */}
          <h2 className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Location Map for {new Date(record.date + 'T00:00:00').toLocaleDateString()}</h2>
          <button onClick={onClose} className={`text-2xl font-bold ${theme === 'dark' ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-800'}`}>&times;</button>
        </div>

        <div ref={mapRef} className="w-full h-80 rounded-md bg-slate-200 dark:bg-slate-800 flex items-center justify-center">
            {renderContent()}
        </div>
        
        <div className="flex justify-end mt-6">
          <button onClick={onClose} className={`px-4 py-2 rounded-md transition ${theme === 'dark' ? 'text-white bg-slate-600 hover:bg-slate-500' : 'text-slate-700 bg-slate-200 hover:bg-slate-300'}`}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default LocationMapModal;

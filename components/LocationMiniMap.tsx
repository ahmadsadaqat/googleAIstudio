
import React, { useEffect, useRef, useState } from 'react';
import { LocationMarkerIcon, MapIcon } from './IconComponents';
import { loadGoogleMaps } from '../utils/mapsLoader';

// Let TypeScript know that the `google` global variable will exist.
declare const google: any;

interface LocationMiniMapProps {
  latitude: number | null;
  longitude: number | null;
  error: string | null;
  theme: 'light' | 'dark';
}

const darkMapStyles = [
    { elementType: "geometry", stylers: [{ color: "#242f3e" }] }, { elementType: "labels.text.stroke", stylers: [{ color: "#242f3e" }] }, { elementType: "labels.text.fill", stylers: [{ color: "#746855" }] },
    { featureType: "administrative.locality", elementType: "labels.text.fill", stylers: [{ color: "#d59563" }] }, { featureType: "poi", elementType: "labels.text.fill", stylers: [{ color: "#d59563" }] },
    { featureType: "poi.park", elementType: "geometry", stylers: [{ color: "#263c3f" }] }, { featureType: "poi.park", elementType: "labels.text.fill", stylers: [{ color: "#6b9a76" }] },
    { featureType: "road", elementType: "geometry", stylers: [{ color: "#38414e" }] }, { featureType: "road", elementType: "geometry.stroke", stylers: [{ color: "#212a37" }] },
    { featureType: "road", elementType: "labels.text.fill", stylers: [{ color: "#9ca5b3" }] }, { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#746855" }] },
    { featureType: "road.highway", elementType: "geometry.stroke", stylers: [{ color: "#1f2835" }] }, { featureType: "road.highway", elementType: "labels.text.fill", stylers: [{ color: "#f3d19c" }] },
    { featureType: "transit", elementType: "geometry", stylers: [{ color: "#2f3948" }] }, { featureType: "transit.station", elementType: "labels.text.fill", stylers: [{ color: "#d59563" }] },
    { featureType: "water", elementType: "geometry", stylers: [{ color: "#17263c" }] }, { featureType: "water", elementType: "labels.text.fill", stylers: [{ color: "#515c6d" }] }, { featureType: "water", elementType: "labels.text.stroke", stylers: [{ color: "#17263c" }] },
];


const LocationMiniMap: React.FC<LocationMiniMapProps> = ({ latitude, longitude, error, theme }) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<any | null>(null);
  const [scriptState, setScriptState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [scriptErrorMsg, setScriptErrorMsg] = useState<string>('');

  useEffect(() => {
    loadGoogleMaps()
      .then(() => setScriptState('ready'))
      .catch((e: Error) => {
        setScriptErrorMsg(e.message);
        setScriptState('error');
      });
  }, []);
  
  // Initialize map
  useEffect(() => {
    if (scriptState === 'ready' && latitude !== null && longitude !== null && mapRef.current && !map) {
      const location = { lat: latitude, lng: longitude };
      const mapOptions = {
        center: location,
        zoom: 15,
        disableDefaultUI: true,
        styles: theme === 'dark' ? darkMapStyles : [],
      };
      const newMap = new google.maps.Map(mapRef.current, mapOptions);
      
      new google.maps.Marker({
        position: location,
        map: newMap,
        title: "Your current location",
        icon: {
            path: google.maps.SymbolPath.CIRCLE,
            scale: 8,
            fillColor: "#4A7C85", // nexo-teal
            fillOpacity: 1,
            strokeWeight: 2,
            strokeColor: "#FFFFFF"
        }
      });
      setMap(newMap);
    }
  }, [scriptState, latitude, longitude, map, theme]);

  // Update map theme
  useEffect(() => {
    if (map) {
        map.setOptions({ styles: theme === 'dark' ? darkMapStyles : [] });
    }
  }, [theme, map]);


  const renderContent = () => {
    if (scriptState === 'error') {
      return (
        <div className="flex flex-col items-center justify-center text-center p-2 h-full">
            <MapIcon className={`w-10 h-10 mb-2 ${theme === 'dark' ? 'text-slate-600' : 'text-slate-400'}`} />
            <p className={`text-sm font-semibold ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>Map Unavailable</p>
            <p className={`text-xs mt-1 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-600'}`}>Could not load map service.</p>
        </div>
      );
    }
    
    if (error) { // This is the geolocation error prop
        return (
            <div className="text-center p-4">
                <LocationMarkerIcon className="w-8 h-8 mx-auto text-red-400" />
                <p className={`mt-2 text-sm font-semibold ${theme === 'dark' ? 'text-red-400' : 'text-red-600'}`}>
                    Location Error
                </p>
                <p className={`mt-1 text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                    {error}
                </p>
            </div>
        );
    }

    if (latitude === null || longitude === null || scriptState === 'loading') {
      return (
        <div className={`flex items-center justify-center h-full text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
            <svg className="animate-spin -ml-1 mr-2 h-4 w-4" xmlns="http://www.w.3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span>{scriptState === 'loading' ? 'Loading map service...' : 'Fetching location...'}</span>
        </div>
      );
    }
    
    return <div ref={mapRef} className="w-full h-full rounded-md" />;
  }

  return (
    <div className={`p-6 rounded-lg shadow-lg flex flex-col h-full bg-[radial-gradient(circle_at_top_left,rgba(74,124,133,0.1),transparent_30%)] transition-all duration-300 hover:border-nexo-teal/50 hover:shadow-xl hover:shadow-nexo-teal/10 ${
        theme === 'dark' ? 'bg-nexo-dark-card border border-slate-800' : 'bg-white border border-slate-200'
    }`}>
      <div className="flex items-center mb-4">
        <LocationMarkerIcon className="w-6 h-6 text-nexo-teal mr-3" />
        <h3 className={`text-xl font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Your Location</h3>
      </div>
      <div className={`flex-grow w-full h-48 rounded-md flex items-center justify-center ${theme === 'dark' ? 'bg-slate-800' : 'bg-slate-100'}`}>
        {renderContent()}
      </div>
    </div>
  );
};

export default LocationMiniMap;

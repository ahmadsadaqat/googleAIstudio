import React, { useState, useEffect } from 'react';
import { LocationMarkerIcon } from '../IconComponents';

interface CheckInOutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (location: string, locationName: string) => void;
  action: 'in' | 'out';
  theme: 'light' | 'dark';
  isConfirming: boolean;
}

const CheckInOutModal: React.FC<CheckInOutModalProps> = ({ isOpen, onClose, onConfirm, action, theme, isConfirming }) => {
  const [isFetchingLocation, setIsFetchingLocation] = useState(true);
  const [coordinates, setCoordinates] = useState<string | null>(null);
  const [locationName, setLocationName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [accuracy, setAccuracy] = useState<number | null>(null);

  useEffect(() => {
    if (isOpen) {
      // Reset state on open
      setIsFetchingLocation(true);
      setCoordinates(null);
      setLocationName('');
      setError(null);
      setAccuracy(null);

      // Options to request high accuracy
      const positionOptions: PositionOptions = {
        enableHighAccuracy: true,
        timeout: 10000, // Wait up to 10 seconds
        maximumAge: 0, // Don't use a cached position
      };

      if ("geolocation" in navigator) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const { latitude, longitude, accuracy } = position.coords;
            setCoordinates(`${latitude.toFixed(6)}, ${longitude.toFixed(6)}`); // Increased precision
            setAccuracy(accuracy);
            setIsFetchingLocation(false);
          },
          (geoError) => {
            console.error("Geolocation error:", geoError);
            let message = "Could not get location. Please enable location services in your browser/system settings.";
            if (geoError.code === geoError.PERMISSION_DENIED) {
              message = "Location access was denied. Please grant permission to use this feature.";
            } else if (geoError.code === geoError.POSITION_UNAVAILABLE) {
              message = "Location information is currently unavailable.";
            } else if (geoError.code === geoError.TIMEOUT) {
              message = "Getting your location took too long. Please try again.";
            }
            setError(message);
            setCoordinates('N/A');
            setIsFetchingLocation(false);
          },
          positionOptions // Request high accuracy
        );
      } else {
        setError("Geolocation is not supported by your browser.");
        setCoordinates('N/A');
        setIsFetchingLocation(false);
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleConfirm = () => {
    if (!locationName.trim()) {
      setError('Location name is required.');
      return;
    }
    setError(null);
    onConfirm(coordinates || 'N/A', locationName.trim());
  };
  
  const title = action === 'in' ? 'Confirm Check-In' : 'Confirm Check-Out';
  const buttonLabel = action === 'in' ? 'Check In' : 'Check Out';

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex justify-center items-center z-50">
      <div className={`rounded-lg shadow-xl p-6 w-full max-w-sm m-4 border ${theme === 'dark' ? 'bg-nexo-dark-card border-slate-800' : 'bg-white border-slate-200'}`}>
        <h2 className={`text-2xl font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{title}</h2>
        
        <div className="space-y-4">
            <div>
                <label className={`block text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Your Location Coordinates</label>
                <div className={`w-full border rounded-md p-2 flex items-center min-h-[42px] ${theme === 'dark' ? 'bg-slate-700 text-white border-slate-600' : 'bg-slate-100 text-slate-800 border-slate-300'}`}>
                    <LocationMarkerIcon className="w-5 h-5 mr-2 text-nexo-teal flex-shrink-0" />
                    {isFetchingLocation && (
                        <div className="flex items-center text-sm">
                             <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-nexo-teal" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            <span>Fetching...</span>
                        </div>
                    )}
                    {!isFetchingLocation && coordinates && <span>{coordinates}</span>}
                    {!isFetchingLocation && error && !coordinates && <span className="text-red-400 text-sm">Location not available</span>}
                </div>
                 {accuracy !== null && !isFetchingLocation && (
                    <p className={`text-xs mt-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                        Location accurate to within {accuracy.toFixed(0)} meters.
                        {accuracy > 50 && <span className="font-semibold text-yellow-500"> (Low accuracy. Consider moving to a more open area.)</span>}
                    </p>
                )}
            </div>
            <div>
                 <label htmlFor="locationName" className={`block text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Location Name <span className="text-red-500">*</span></label>
                 <input
                    type="text"
                    id="locationName"
                    value={locationName}
                    onChange={(e) => setLocationName(e.target.value)}
                    placeholder={"e.g., Main Office, Client Site"}
                    className={`w-full border rounded-md p-2 focus:ring-2 focus:ring-nexo-teal focus:outline-none disabled:opacity-70 ${
                        theme === 'dark' ? 'bg-slate-700 text-white border-slate-600' : 'bg-white text-slate-800 border-slate-300'
                    }`}
                />
            </div>
        </div>

        {error && <p className="text-red-400 text-sm mt-4">{error}</p>}
        
        <div className="flex justify-end gap-4 mt-6">
          <button type="button" onClick={onClose} className={`px-4 py-2 rounded-md transition ${theme === 'dark' ? 'text-white bg-slate-600 hover:bg-slate-500' : 'text-slate-700 bg-slate-200 hover:bg-slate-300'}`} disabled={isConfirming}>
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={isFetchingLocation || isConfirming || !locationName.trim()}
            className="px-4 py-2 rounded-md text-white bg-nexo-teal hover:bg-nexo-teal-light transition disabled:opacity-50 disabled:cursor-wait"
          >
            {isConfirming ? 'Processing...' : `Confirm ${buttonLabel}`}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CheckInOutModal;
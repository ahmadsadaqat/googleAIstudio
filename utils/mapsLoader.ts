import { GOOGLE_MAPS_API_KEY } from '../config';

// This lets us use the `google` global variable without TypeScript errors
declare const google: any;

let mapsPromise: Promise<typeof google> | null = null;
const isGoogleDefined = () => typeof google !== 'undefined' && typeof google.maps !== 'undefined';

export const loadGoogleMaps = (): Promise<typeof google> => {
  if (mapsPromise) {
    return mapsPromise;
  }

  mapsPromise = new Promise((resolve, reject) => {
    // If google.maps is already loaded, just resolve.
    if (isGoogleDefined()) {
      resolve(google);
      return;
    }

    // Check for placeholder key before attempting to load
    if (!GOOGLE_MAPS_API_KEY || GOOGLE_MAPS_API_KEY === 'YOUR_GOOGLE_MAPS_API_KEY') {
      const errorMsg = 'Missing Google Maps API Key. Please update it in the `config.ts` file.';
      reject(new Error(errorMsg));
      // Reset promise so we can try again if the key is updated elsewhere
      mapsPromise = null; 
      return;
    }

    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_API_KEY}`;
    script.async = true;
    script.defer = true;

    script.onload = () => {
      if (isGoogleDefined()) {
        resolve(google);
      } else {
        // This can happen if the script loads but the API is not initialized for some reason
        reject(new Error('Google Maps script loaded but `google.maps` is not available.'));
        mapsPromise = null;
      }
    };

    script.onerror = (error) => {
      reject(new Error(`Failed to load the Google Maps script: ${error instanceof ErrorEvent ? error.message : 'Check API key restrictions or billing status.'}`));
      mapsPromise = null;
    };

    document.head.appendChild(script);
  });

  return mapsPromise;
};

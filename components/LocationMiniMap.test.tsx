import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
// Fix: Import Jest globals to resolve TypeScript errors about undefined test functions.
import { describe, test, expect, beforeEach, jest } from '@jest/globals';
import LocationMiniMap from './LocationMiniMap';
import { loadGoogleMaps } from '../utils/mapsLoader';

// Mock the mapsLoader utility
jest.mock('../utils/mapsLoader', () => ({
  loadGoogleMaps: jest.fn(),
}));

// Cast the mock to a type that Jest understands
const mockedLoadGoogleMaps = loadGoogleMaps as jest.Mock;

// --- Mock Google Maps API ---
const mockMapInstance = {
  setOptions: jest.fn(),
};
const mockMarkerInstance = jest.fn();

const setupGoogleMock = () => {
  // Fix: Use `(self as any)` to attach the mock google object to the global scope in the test environment, resolving TypeScript errors.
  (self as any).google = {
    maps: {
      Map: jest.fn().mockImplementation(() => mockMapInstance),
      Marker: jest.fn().mockImplementation(() => mockMarkerInstance),
      SymbolPath: {
        CIRCLE: 'test_circle_path',
      },
    },
  } as any;
};

// --- Test Suite ---
describe('LocationMiniMap', () => {
  beforeEach(() => {
    // Reset mocks before each test
    jest.clearAllMocks();
    setupGoogleMock();
  });

  test('displays loading state for map service initially', () => {
    mockedLoadGoogleMaps.mockReturnValue(new Promise(() => {})); // Never resolves
    render(<LocationMiniMap latitude={null} longitude={null} error={null} theme="dark" />);
    expect(screen.getByText(/Loading map service.../i)).toBeInTheDocument();
  });

  test('displays fetching location state when script is ready but location is not', async () => {
    // Fix: Use `(self as any)` to access the mock google object.
    mockedLoadGoogleMaps.mockResolvedValue((self as any).google);
    render(<LocationMiniMap latitude={null} longitude={null} error={null} theme="dark" />);
    
    await waitFor(() => {
        expect(screen.getByText(/Fetching location.../i)).toBeInTheDocument();
    });
  });

  test('displays a dummy map when Google Maps script fails to load', async () => {
    mockedLoadGoogleMaps.mockRejectedValue(new Error('API Key Invalid'));
    render(<LocationMiniMap latitude={40.7128} longitude={-74.0060} error={null} theme="dark" />);
    
    await waitFor(() => {
      expect(screen.getByText('Map Unavailable')).toBeInTheDocument();
      expect(screen.getByText('Could not load map service.')).toBeInTheDocument();
    });
  });

  test('displays geolocation error message when passed as a prop', async () => {
    // Fix: Use `(self as any)` to access the mock google object.
    mockedLoadGoogleMaps.mockResolvedValue((self as any).google);
    const errorMessage = 'Please enable location services.';
    render(<LocationMiniMap latitude={null} longitude={null} error={errorMessage} theme="light" />);

    await waitFor(() => {
        expect(screen.getByText('Location Error')).toBeInTheDocument();
        expect(screen.getByText(errorMessage)).toBeInTheDocument();
    });
  });

  test('initializes map and marker when script and location are ready', async () => {
    // Fix: Use `(self as any)` to access the mock google object.
    mockedLoadGoogleMaps.mockResolvedValue((self as any).google);
    const testLatitude = 34.0522;
    const testLongitude = -118.2437;
    
    render(<LocationMiniMap latitude={testLatitude} longitude={testLongitude} error={null} theme="dark" />);
    
    await waitFor(() => {
      // Check if Map constructor was called correctly
      // Fix: Use `(self as any)` to access the mock google object.
      expect((self as any).google.maps.Map).toHaveBeenCalledTimes(1);
      // Fix: Use `(self as any)` to access the mock google object.
      expect((self as any).google.maps.Map).toHaveBeenCalledWith(
        expect.any(HTMLDivElement),
        expect.objectContaining({
          center: { lat: testLatitude, lng: testLongitude },
          zoom: 15,
          disableDefaultUI: true,
        })
      );
      // Check if Marker constructor was called correctly
      // Fix: Use `(self as any)` to access the mock google object.
      expect((self as any).google.maps.Marker).toHaveBeenCalledTimes(1);
      // Fix: Use `(self as any)` to access the mock google object.
      expect((self as any).google.maps.Marker).toHaveBeenCalledWith(
        expect.objectContaining({
          position: { lat: testLatitude, lng: testLongitude },
          map: mockMapInstance,
          title: 'Your current location',
        })
      );
    });
  });

  test('applies dark theme styles to the map', async () => {
    // Fix: Use `(self as any)` to access the mock google object.
    mockedLoadGoogleMaps.mockResolvedValue((self as any).google);
    // Fix: Corrected comma operator in numeric props to use a decimal point.
    render(<LocationMiniMap latitude={1.1} longitude={1.1} error={null} theme="dark" />);
    
    await waitFor(() => {
      // Fix: Use `(self as any)` to access the mock google object.
      const mapOptions = ((self as any).google.maps.Map as jest.Mock).mock.calls[0][1];
      expect(mapOptions.styles).toBeDefined();
      expect(mapOptions.styles.length).toBeGreaterThan(0);
    });
  });

  test('applies light theme styles (empty array) to the map', async () => {
    // Fix: Use `(self as any)` to access the mock google object.
    mockedLoadGoogleMaps.mockResolvedValue((self as any).google);
    // Fix: Corrected comma operator in numeric props to use a decimal point.
    render(<LocationMiniMap latitude={1.1} longitude={1.1} error={null} theme="light" />);
    
    await waitFor(() => {
      // Fix: Use `(self as any)` to access the mock google object.
      const mapOptions = ((self as any).google.maps.Map as jest.Mock).mock.calls[0][1];
      expect(mapOptions.styles).toEqual([]);
    });
  });
});
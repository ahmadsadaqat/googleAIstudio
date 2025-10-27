import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
// Fix: Import Jest globals to resolve TypeScript errors about undefined test functions.
import { describe, test, expect, beforeEach, jest } from '@jest/globals';
import LocationMapModal from './LocationMapModal';
import { loadGoogleMaps } from '../../utils/mapsLoader';
import { CheckIn } from '../../types';

// Mock the mapsLoader utility
jest.mock('../../utils/mapsLoader', () => ({
  loadGoogleMaps: jest.fn(),
}));

const mockedLoadGoogleMaps = loadGoogleMaps as jest.Mock;

// --- Mock Google Maps API ---
const mockMapInstance = {
  fitBounds: jest.fn(),
  panToBounds: jest.fn(),
  setZoom: jest.fn(),
  getZoom: jest.fn(() => 16), // Mock a default zoom
};
const mockPolylineInstance = {
  setMap: jest.fn(),
};
const mockLatLngBoundsInstance = {
  extend: jest.fn(),
  isEmpty: jest.fn(() => false),
  getNorthEast: jest.fn(() => ({ equals: () => false })),
  getSouthWest: jest.fn(() => ({ equals: () => false })),
};

const setupGoogleMock = () => {
  // Fix: Use `(self as any)` to attach the mock google object to the global scope in the test environment, resolving TypeScript errors.
  (self as any).google = {
    maps: {
      Map: jest.fn().mockImplementation(() => mockMapInstance),
      Marker: jest.fn(),
      Polyline: jest.fn().mockImplementation(() => mockPolylineInstance),
      LatLngBounds: jest.fn().mockImplementation(() => mockLatLngBoundsInstance),
      SymbolPath: { CIRCLE: 'test_circle_path' },
      event: {
        addListener: jest.fn((_map, event, cb) => {
          if (event === 'idle') cb(); // Auto-fire idle event for testing
          return { remove: () => {} };
        }),
        removeListener: jest.fn(),
      },
    },
  } as any;
};

// --- Mock Data ---
const MOCK_RECORD_FULL: CheckIn = {
  employeeId: 'EMP-001',
  date: '2024-07-30',
  status: 'Present',
  checkInTime: new Date('2024-07-30T09:00:00'),
  checkOutTime: new Date('2024-07-30T17:00:00'),
  checkInLocation: '40.7128, -74.0060',
  checkOutLocation: '40.7580, -73.9855',
  checkInLocationName: 'NEXO HQ',
  checkOutLocationName: 'Times Square Office',
};

const MOCK_RECORD_CHECK_IN_ONLY: CheckIn = {
    ...MOCK_RECORD_FULL,
    checkOutTime: undefined,
    checkOutLocation: undefined,
    checkOutLocationName: undefined,
};


// --- Test Suite ---
describe('LocationMapModal', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    setupGoogleMock();
  });

  test('does not render when isOpen is false', () => {
    const { container } = render(
      <LocationMapModal isOpen={false} onClose={() => {}} record={MOCK_RECORD_FULL} theme="dark" />
    );
    expect(container.firstChild).toBeNull();
  });

  test('renders and shows loading state when opened', () => {
    mockedLoadGoogleMaps.mockReturnValue(new Promise(() => {})); // Pending promise
    render(<LocationMapModal isOpen={true} onClose={() => {}} record={MOCK_RECORD_FULL} theme="dark" />);
    expect(screen.getByText(/Loading map service.../i)).toBeInTheDocument();
  });

  test('shows an error state if maps script fails to load', async () => {
    mockedLoadGoogleMaps.mockRejectedValue(new Error('Invalid Key'));
    render(<LocationMapModal isOpen={true} onClose={() => {}} record={MOCK_RECORD_FULL} theme="dark" />);

    await waitFor(() => {
      expect(screen.getByText('Map Unavailable')).toBeInTheDocument();
    });
  });

  test('renders the map, two markers, and a polyline for a full record', async () => {
    // Fix: Use `(self as any)` to access the mock google object.
    mockedLoadGoogleMaps.mockResolvedValue((self as any).google);
    render(<LocationMapModal isOpen={true} onClose={() => {}} record={MOCK_RECORD_FULL} theme="dark" />);

    await waitFor(() => {
      // Fix: Use `(self as any)` to access the mock google object.
      expect((self as any).google.maps.Map).toHaveBeenCalledTimes(1);
      // Two markers: one for check-in, one for check-out
      // Fix: Use `(self as any)` to access the mock google object.
      expect((self as any).google.maps.Marker).toHaveBeenCalledTimes(2);
      // A polyline connecting the two points
      // Fix: Use `(self as any)` to access the mock google object.
      expect((self as any).google.maps.Polyline).toHaveBeenCalledTimes(1);
      expect(mockPolylineInstance.setMap).toHaveBeenCalledWith(mockMapInstance);
      // Bounds should be extended for both markers
      expect(mockLatLngBoundsInstance.extend).toHaveBeenCalledTimes(2);
      expect(mockMapInstance.fitBounds).toHaveBeenCalledTimes(1);
    });
  });
  
  test('renders only one marker for a record with only check-in data', async () => {
    // Fix: Use `(self as any)` to access the mock google object.
    mockedLoadGoogleMaps.mockResolvedValue((self as any).google);
    render(<LocationMapModal isOpen={true} onClose={() => {}} record={MOCK_RECORD_CHECK_IN_ONLY} theme="light" />);

    await waitFor(() => {
      // Fix: Use `(self as any)` to access the mock google object.
      expect((self as any).google.maps.Map).toHaveBeenCalledTimes(1);
      // Only one marker for check-in
      // Fix: Use `(self as any)` to access the mock google object.
      expect((self as any).google.maps.Marker).toHaveBeenCalledTimes(1);
      // No polyline should be created
      // Fix: Use `(self as any)` to access the mock google object.
      expect((self as any).google.maps.Polyline).not.toHaveBeenCalled();
      // Bounds extended once
      expect(mockLatLngBoundsInstance.extend).toHaveBeenCalledTimes(1);
      expect(mockMapInstance.fitBounds).toHaveBeenCalledTimes(1);
    });
  });

  test('displays the correct date in the modal title', async () => {
    // Fix: Use `(self as any)` to access the mock google object.
    mockedLoadGoogleMaps.mockResolvedValue((self as any).google);
    render(<LocationMapModal isOpen={true} onClose={() => {}} record={MOCK_RECORD_FULL} theme="dark" />);
    
    // The date formatting depends on the test environment's locale.
    // We check for the presence of the expected date components.
    const expectedDateString = new Date(MOCK_RECORD_FULL.date + 'T00:00:00').toLocaleDateString();
    
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: `Location Map for ${expectedDateString}` })).toBeInTheDocument();
    });
  });
});
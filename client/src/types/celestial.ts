export interface CelestialObject {
  id: string;
  name: string;
  emoji: string;
  type: 'sun' | 'moon' | 'star';
}

export interface Coordinates {
  latitude: number;
  longitude: number;
  latDirection: 'N' | 'S';
  lonDirection: 'E' | 'W';
}

export interface CalculationInput {
  celestialObject: string;
  utcDate: string;
  utcTime: string;
  coordinates: Coordinates;
  magneticVariation: number;
  variationDirection: 'E' | 'W';
}

export interface CalculationResult {
  trueBearing: number;
  magneticBearing: number;
  azimuth: number;
  elevation: number;
  localHourAngle: string;
  declination: string;
  calculatedAt: string;
}

export interface LogbookEntry {
  id: string;
  celestialObject: string;
  result: CalculationResult;
  input: CalculationInput;
  timestamp: string;
}

export interface PWAStatus {
  isOnline: boolean;
  isInstalled: boolean;
  hasUpdate: boolean;
  cacheSize: string;
}

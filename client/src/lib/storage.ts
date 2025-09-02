import { LogbookEntry, CalculationInput, CalculationResult } from "@/types/celestial";

const LOGBOOK_KEY = 'sunbearing_logbook';
const PREFERENCES_KEY = 'sunbearing_preferences';

export interface UserPreferences {
  lastLocation?: {
    latitude: number;
    longitude: number;
    latDirection: 'N' | 'S';
    lonDirection: 'E' | 'W';
  };
  lastMagneticVariation?: {
    value: number;
    direction: 'E' | 'W';
  };
  installPromptDismissed?: boolean;
}

export function saveToLogbook(
  celestialObject: string,
  input: CalculationInput,
  result: CalculationResult
): void {
  try {
    const logbook = getLogbook();
    const entry: LogbookEntry = {
      id: Date.now().toString(),
      celestialObject,
      input,
      result,
      timestamp: new Date().toISOString()
    };
    
    logbook.unshift(entry); // Add to beginning
    
    // Keep only last 50 entries
    if (logbook.length > 50) {
      logbook.splice(50);
    }
    
    localStorage.setItem(LOGBOOK_KEY, JSON.stringify(logbook));
  } catch (error) {
    console.error('Failed to save to logbook:', error);
    throw new Error('Failed to save calculation to logbook');
  }
}

export function getLogbook(): LogbookEntry[] {
  try {
    const data = localStorage.getItem(LOGBOOK_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Failed to load logbook:', error);
    return [];
  }
}

export function clearLogbook(): void {
  try {
    localStorage.removeItem(LOGBOOK_KEY);
  } catch (error) {
    console.error('Failed to clear logbook:', error);
    throw new Error('Failed to clear logbook');
  }
}

export function exportLogbook(): string {
  const logbook = getLogbook();
  
  if (logbook.length === 0) {
    return 'No logbook entries to export';
  }
  
  let csv = 'Date,Time,Object,Latitude,Longitude,True Bearing,Magnetic Bearing,Azimuth,Elevation,Local Hour Angle,Declination\n';
  
  logbook.forEach(entry => {
    const date = new Date(entry.timestamp);
    const row = [
      date.toISOString().split('T')[0],
      date.toISOString().split('T')[1].split('.')[0],
      entry.celestialObject,
      `${entry.input.coordinates.latitude}${entry.input.coordinates.latDirection}`,
      `${entry.input.coordinates.longitude}${entry.input.coordinates.lonDirection}`,
      entry.result.trueBearing,
      entry.result.magneticBearing,
      entry.result.azimuth,
      entry.result.elevation,
      entry.result.localHourAngle,
      entry.result.declination
    ].join(',');
    csv += row + '\n';
  });
  
  return csv;
}

export function savePreferences(preferences: UserPreferences): void {
  try {
    localStorage.setItem(PREFERENCES_KEY, JSON.stringify(preferences));
  } catch (error) {
    console.error('Failed to save preferences:', error);
  }
}

export function getPreferences(): UserPreferences {
  try {
    const data = localStorage.getItem(PREFERENCES_KEY);
    return data ? JSON.parse(data) : {};
  } catch (error) {
    console.error('Failed to load preferences:', error);
    return {};
  }
}

export function getCurrentUTCDateTime(): { date: string; time: string } {
  const now = new Date();
  return {
    date: now.toISOString().split('T')[0],
    time: now.toISOString().split('T')[1].substring(0, 5)
  };
}

export function estimateCacheSize(): Promise<string> {
  if ('storage' in navigator && 'estimate' in navigator.storage) {
    return navigator.storage.estimate().then(estimate => {
      const usage = estimate.usage || 0;
      if (usage < 1024 * 1024) {
        return `${Math.round(usage / 1024)} KB`;
      } else {
        return `${Math.round(usage / (1024 * 1024) * 10) / 10} MB`;
      }
    });
  }
  return Promise.resolve('Unknown');
}

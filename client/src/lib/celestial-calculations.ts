import { CalculationInput, CalculationResult, CelestialObject } from "@/types/celestial";

export const CELESTIAL_OBJECTS: CelestialObject[] = [
  { id: 'sun', name: 'Sun', emoji: '🌞', type: 'sun' },
  { id: 'moon', name: 'Moon', emoji: '🌙', type: 'moon' },
  { id: 'polaris', name: 'Polaris', emoji: '🌟', type: 'star' },
  { id: 'sirius', name: 'Sirius', emoji: '🌟', type: 'star' },
  { id: 'vega', name: 'Vega', emoji: '🌟', type: 'star' },
  { id: 'capella', name: 'Capella', emoji: '🌟', type: 'star' },
  { id: 'aldebaran', name: 'Aldebaran', emoji: '🌟', type: 'star' },
  { id: 'arcturus', name: 'Arcturus', emoji: '🌟', type: 'star' },
  { id: 'antares', name: 'Antares', emoji: '🌟', type: 'star' },
];

// Star catalog with coordinates (RA/Dec for J2000.0 epoch)
const STAR_CATALOG: Record<string, { ra: number; dec: number }> = {
  polaris: { ra: 2.530, dec: 89.264 }, // RA in hours, Dec in degrees
  sirius: { ra: 6.752, dec: -16.716 },
  vega: { ra: 18.615, dec: 38.784 },
  capella: { ra: 5.278, dec: 45.998 },
  aldebaran: { ra: 4.598, dec: 16.509 },
  arcturus: { ra: 14.261, dec: 19.182 },
  antares: { ra: 16.490, dec: -26.432 },
};

// Convert degrees to radians
function toRadians(degrees: number): number {
  return degrees * Math.PI / 180;
}

// Convert radians to degrees
function toDegrees(radians: number): number {
  return radians * 180 / Math.PI;
}

// Normalize angle to 0-360 degrees
function normalizeAngle(angle: number): number {
  while (angle < 0) angle += 360;
  while (angle >= 360) angle -= 360;
  return angle;
}

// Convert decimal degrees to degrees/minutes format
function toDMS(decimal: number): string {
  const absDecimal = Math.abs(decimal);
  const degrees = Math.floor(absDecimal);
  const minutes = Math.floor((absDecimal - degrees) * 60);
  const sign = decimal >= 0 ? '' : '-';
  return `${sign}${degrees}°${minutes.toString().padStart(2, '0')}'`;
}

// Julian Day calculation
function getJulianDay(date: Date): number {
  const a = Math.floor((14 - (date.getUTCMonth() + 1)) / 12);
  const y = date.getUTCFullYear() + 4800 - a;
  const m = (date.getUTCMonth() + 1) + 12 * a - 3;
  
  return date.getUTCDate() + Math.floor((153 * m + 2) / 5) + 365 * y + 
         Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045 +
         (date.getUTCHours() - 12) / 24 + date.getUTCMinutes() / 1440 + date.getUTCSeconds() / 86400;
}

// Greenwich Mean Sidereal Time
function getGMST(jd: number): number {
  const T = (jd - 2451545.0) / 36525.0;
  let gmst = 280.46061837 + 360.98564736629 * (jd - 2451545.0) + 
             0.000387933 * T * T - T * T * T / 38710000.0;
  return normalizeAngle(gmst);
}

// Local Sidereal Time
function getLST(jd: number, longitude: number): number {
  const gmst = getGMST(jd);
  return normalizeAngle(gmst + longitude);
}

// Sun position calculation using VSOP87 simplified
function getSunPosition(jd: number): { ra: number; dec: number } {
  const n = jd - 2451545.0;
  const L = normalizeAngle(280.460 + 0.9856474 * n);
  const g = toRadians(normalizeAngle(357.528 + 0.9856003 * n));
  const lambda = toRadians(normalizeAngle(L + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)));
  
  const epsilon = toRadians(23.439 - 0.0000004 * n);
  
  const ra = toDegrees(Math.atan2(Math.cos(epsilon) * Math.sin(lambda), Math.cos(lambda))) / 15;
  const dec = toDegrees(Math.asin(Math.sin(epsilon) * Math.sin(lambda)));
  
  return { ra: normalizeAngle(ra * 15) / 15, dec };
}

// Moon position calculation (simplified)
function getMoonPosition(jd: number): { ra: number; dec: number } {
  const n = jd - 2451545.0;
  const L = normalizeAngle(218.316 + 13.176396 * n);
  const M = normalizeAngle(134.963 + 13.064993 * n);
  const F = normalizeAngle(93.272 + 13.229350 * n);
  
  const lambda = toRadians(normalizeAngle(L + 6.289 * Math.sin(toRadians(M))));
  const beta = toRadians(5.128 * Math.sin(toRadians(F)));
  
  const epsilon = toRadians(23.439);
  
  const ra = toDegrees(Math.atan2(
    Math.cos(epsilon) * Math.sin(lambda) - Math.sin(epsilon) * Math.tan(beta),
    Math.cos(lambda)
  )) / 15;
  
  const dec = toDegrees(Math.asin(
    Math.sin(epsilon) * Math.sin(lambda) + Math.cos(epsilon) * Math.sin(beta)
  ));
  
  return { ra: normalizeAngle(ra * 15) / 15, dec };
}

// Calculate azimuth and elevation from RA/Dec
function calculateHorizontalCoordinates(
  ra: number, // Right Ascension in hours
  dec: number, // Declination in degrees
  lst: number, // Local Sidereal Time in degrees
  latitude: number // Observer latitude in degrees
): { azimuth: number; elevation: number; hourAngle: number } {
  const hourAngle = normalizeAngle(lst - ra * 15); // Convert RA to degrees
  
  const ha = toRadians(hourAngle);
  const lat = toRadians(latitude);
  const d = toRadians(dec);
  
  const elevation = Math.asin(
    Math.sin(lat) * Math.sin(d) + Math.cos(lat) * Math.cos(d) * Math.cos(ha)
  );
  
  const azimuth = Math.atan2(
    -Math.sin(ha),
    Math.tan(d) * Math.cos(lat) - Math.sin(lat) * Math.cos(ha)
  );
  
  return {
    azimuth: normalizeAngle(toDegrees(azimuth)),
    elevation: toDegrees(elevation),
    hourAngle
  };
}

export function calculateCelestialBearing(input: CalculationInput): CalculationResult {
  try {
    // Parse input coordinates
    const lat = input.coordinates.latDirection === 'S' ? 
      -Math.abs(input.coordinates.latitude) : Math.abs(input.coordinates.latitude);
    const lon = input.coordinates.lonDirection === 'W' ? 
      -Math.abs(input.coordinates.longitude) : Math.abs(input.coordinates.longitude);
    
    // Parse date and time
    const datetime = new Date(`${input.utcDate}T${input.utcTime}:00.000Z`);
    const jd = getJulianDay(datetime);
    const lst = getLST(jd, lon);
    
    // Get celestial object position
    let position: { ra: number; dec: number };
    
    if (input.celestialObject === 'sun') {
      position = getSunPosition(jd);
    } else if (input.celestialObject === 'moon') {
      position = getMoonPosition(jd);
    } else {
      // Star position from catalog
      const starData = STAR_CATALOG[input.celestialObject];
      if (!starData) {
        throw new Error(`Unknown celestial object: ${input.celestialObject}`);
      }
      position = starData;
    }
    
    // Calculate horizontal coordinates
    const horizontal = calculateHorizontalCoordinates(position.ra, position.dec, lst, lat);
    
    // True bearing is the azimuth
    const trueBearing = horizontal.azimuth;
    
    // Apply magnetic variation
    const magVar = input.variationDirection === 'W' ? 
      -Math.abs(input.magneticVariation) : Math.abs(input.magneticVariation);
    const magneticBearing = normalizeAngle(trueBearing + magVar);
    
    // Local Hour Angle
    const hourAngleDegrees = normalizeAngle(lst - position.ra * 15);
    const lha = toDMS(hourAngleDegrees);
    
    return {
      trueBearing: Math.round(trueBearing * 10) / 10,
      magneticBearing: Math.round(magneticBearing * 10) / 10,
      azimuth: Math.round(horizontal.azimuth * 10) / 10,
      elevation: Math.round(horizontal.elevation * 10) / 10,
      localHourAngle: lha,
      declination: toDMS(position.dec),
      calculatedAt: datetime.toISOString()
    };
  } catch (error) {
    console.error('Calculation error:', error);
    throw new Error('Failed to calculate celestial bearing. Please check your inputs.');
  }
}

export function formatCoordinate(decimal: number, type: 'lat' | 'lon'): string {
  const absDecimal = Math.abs(decimal);
  const degrees = Math.floor(absDecimal);
  const minutes = Math.floor((absDecimal - degrees) * 60);
  const seconds = Math.round(((absDecimal - degrees) * 60 - minutes) * 60 * 10) / 10;
  
  const direction = type === 'lat' ? (decimal >= 0 ? 'N' : 'S') : (decimal >= 0 ? 'E' : 'W');
  
  return `${degrees}°${minutes.toString().padStart(2, '0')}'${seconds.toString().padStart(4, '0')}"${direction}`;
}

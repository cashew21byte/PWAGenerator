import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { MapPin, Clock, Trash2 } from "lucide-react";

import PWAStatusBar from "./pwa-status";
import LogbookModal from "./logbook-modal";
import InstallationPrompt from "./installation-prompt";

import { CELESTIAL_OBJECTS, calculateCelestialBearing, formatCoordinate } from "@/lib/celestial-calculations";
import { saveToLogbook, getLogbook, getCurrentUTCDateTime, getPreferences, savePreferences } from "@/lib/storage";
import { getCurrentPosition, shouldShowInstallPrompt, applyServiceWorkerUpdate } from "@/lib/pwa-utils";
import { CalculationInput, CalculationResult, LogbookEntry, Coordinates } from "@/types/celestial";

export default function CelestialCalculator() {
  const { toast } = useToast();
  
  // Form state
  const [selectedObject, setSelectedObject] = useState('sun');
  const [utcDate, setUtcDate] = useState('');
  const [utcTime, setUtcTime] = useState('');
  const [coordinates, setCoordinates] = useState<Coordinates>({
    latitude: 0,
    longitude: 0,
    latDirection: 'N',
    lonDirection: 'W'
  });
  const [magneticVariation, setMagneticVariation] = useState(0);
  const [variationDirection, setVariationDirection] = useState<'E' | 'W'>('W');
  
  // Results and UI state
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [logbookEntries, setLogbookEntries] = useState<LogbookEntry[]>([]);
  const [showLogbook, setShowLogbook] = useState(false);
  const [showInstallPrompt, setShowInstallPrompt] = useState(false);
  const [hasUpdate, setHasUpdate] = useState(false);

  // Initialize form with current time and saved preferences
  useEffect(() => {
    const currentDateTime = getCurrentUTCDateTime();
    setUtcDate(currentDateTime.date);
    setUtcTime(currentDateTime.time);
    
    const preferences = getPreferences();
    if (preferences.lastLocation) {
      setCoordinates(preferences.lastLocation);
    }
    if (preferences.lastMagneticVariation) {
      setMagneticVariation(preferences.lastMagneticVariation.value);
      setVariationDirection(preferences.lastMagneticVariation.direction);
    }
    
    setLogbookEntries(getLogbook());
    setShowInstallPrompt(shouldShowInstallPrompt());
    
    // Listen for SW updates
    const handleUpdate = () => setHasUpdate(true);
    window.addEventListener('sw-update-available', handleUpdate);
    
    return () => {
      window.removeEventListener('sw-update-available', handleUpdate);
    };
  }, []);

  const handleCalculate = async () => {
    if (!utcDate || !utcTime || coordinates.latitude === 0 || coordinates.longitude === 0) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields before calculating.",
        variant: "destructive",
      });
      return;
    }

    setIsCalculating(true);
    
    try {
      const input: CalculationInput = {
        celestialObject: selectedObject,
        utcDate,
        utcTime,
        coordinates,
        magneticVariation,
        variationDirection
      };

      const calculationResult = calculateCelestialBearing(input);
      setResult(calculationResult);
      
      // Save preferences
      savePreferences({
        lastLocation: coordinates,
        lastMagneticVariation: { value: magneticVariation, direction: variationDirection }
      });

      toast({
        title: "Calculation Complete",
        description: `Bearing calculated for ${CELESTIAL_OBJECTS.find(o => o.id === selectedObject)?.name}`,
      });
    } catch (error) {
      toast({
        title: "Calculation Error",
        description: error instanceof Error ? error.message : "An error occurred during calculation",
        variant: "destructive",
      });
    } finally {
      setIsCalculating(false);
    }
  };

  const handleSaveToLogbook = () => {
    if (!result) {
      toast({
        title: "No Results",
        description: "Please calculate a bearing first before saving to logbook.",
        variant: "destructive",
      });
      return;
    }

    try {
      const input: CalculationInput = {
        celestialObject: selectedObject,
        utcDate,
        utcTime,
        coordinates,
        magneticVariation,
        variationDirection
      };

      saveToLogbook(selectedObject, input, result);
      setLogbookEntries(getLogbook());
      
      toast({
        title: "Saved to Logbook",
        description: "Calculation has been saved to your navigation logbook.",
      });
    } catch (error) {
      toast({
        title: "Save Failed",
        description: "Failed to save calculation to logbook. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleUseCurrentLocation = async () => {
    try {
      const position = await getCurrentPosition();
      const { latitude, longitude } = position.coords;
      
      setCoordinates({
        latitude: Math.abs(latitude),
        longitude: Math.abs(longitude),
        latDirection: latitude >= 0 ? 'N' : 'S',
        lonDirection: longitude >= 0 ? 'E' : 'W'
      });
      
      toast({
        title: "Location Updated",
        description: "Current GPS coordinates have been set.",
      });
    } catch (error) {
      toast({
        title: "Location Error",
        description: "Failed to get current location. Please enter coordinates manually.",
        variant: "destructive",
      });
    }
  };

  const handleUseCurrentTime = () => {
    const currentDateTime = getCurrentUTCDateTime();
    setUtcDate(currentDateTime.date);
    setUtcTime(currentDateTime.time);
    
    toast({
      title: "Time Updated",
      description: "Current UTC time and date have been set.",
    });
  };

  const handleClearAll = () => {
    setCoordinates({ latitude: 0, longitude: 0, latDirection: 'N', lonDirection: 'W' });
    setMagneticVariation(0);
    setResult(null);
    
    toast({
      title: "Inputs Cleared",
      description: "All input fields have been reset.",
    });
  };

  const handleApplyUpdate = () => {
    applyServiceWorkerUpdate();
  };

  const getLatitudeParsed = () => {
    if (coordinates.latitude === 0) return "";
    return formatCoordinate(
      coordinates.latDirection === 'S' ? -coordinates.latitude : coordinates.latitude, 
      'lat'
    );
  };

  const getLongitudeParsed = () => {
    if (coordinates.longitude === 0) return "";
    return formatCoordinate(
      coordinates.lonDirection === 'W' ? -coordinates.longitude : coordinates.longitude, 
      'lon'
    );
  };

  return (
    <>
      {/* Update Notification */}
      {hasUpdate && (
        <div className="fixed top-4 left-4 right-4 bg-accent text-accent-foreground p-3 rounded-lg shadow-lg z-40">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <span className="text-lg mr-2">🔄</span>
              <div>
                <div className="font-semibold text-sm">Update Available</div>
                <div className="text-xs opacity-90">New version ready to install</div>
              </div>
            </div>
            <Button 
              size="sm"
              onClick={handleApplyUpdate}
              className="px-3 py-1 text-xs"
              data-testid="button-apply-update">
              Update
            </Button>
          </div>
        </div>
      )}

      {/* PWA Status Bar */}
      <PWAStatusBar onShowInstallPrompt={() => setShowInstallPrompt(true)} />

      {/* Main Calculator */}
      <div className="flex-1 max-w-md mx-auto w-full p-4">
        
        {/* App Header */}
        <div className="text-center mb-6">
          <h1 className="sailor-moon-title text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-pink-400 via-purple-500 to-blue-400 mb-2 tracking-wide drop-shadow-lg">Sailor Moon</h1>
          <p className="text-sm text-purple-300 font-semibold tracking-wider">✨ Celestial Navigation Magic ✨</p>
        </div>

        {/* Celestial Object Selection */}
        <div className="mb-6">
          <Label className="block text-sm font-semibold text-foreground mb-2">Celestial Object</Label>
          <Select value={selectedObject} onValueChange={setSelectedObject}>
            <SelectTrigger 
              className="celestial-selector w-full h-12 text-center text-lg font-medium text-accent"
              data-testid="select-celestial-object">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CELESTIAL_OBJECTS.map(obj => (
                <SelectItem key={obj.id} value={obj.id} data-testid={`option-${obj.id}`}>
                  {obj.emoji} {obj.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Date and Time Input Card */}
        <Card className="mb-4">
          <CardContent className="p-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="block text-sm font-semibold text-card-foreground mb-2">UTC Time</Label>
                <Input 
                  type="time" 
                  value={utcTime}
                  onChange={(e) => setUtcTime(e.target.value)}
                  className="h-11 text-center focus:ring-2 focus:ring-ring"
                  data-testid="input-utc-time"
                />
              </div>
              
              <div>
                <Label className="block text-sm font-semibold text-card-foreground mb-2">UTC Date</Label>
                <Input 
                  type="date" 
                  value={utcDate}
                  onChange={(e) => setUtcDate(e.target.value)}
                  className="h-11 text-center focus:ring-2 focus:ring-ring"
                  data-testid="input-utc-date"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Position Input Card */}
        <Card className="mb-4">
          <CardContent className="p-4">
            {/* Latitude Input */}
            <div className="mb-4">
              <Label className="block text-sm font-semibold text-card-foreground mb-2">Latitude</Label>
              <div className="flex items-center gap-2">
                <Input 
                  type="number" 
                  placeholder="40.7128"
                  value={coordinates.latitude || ''}
                  onChange={(e) => setCoordinates(prev => ({ ...prev, latitude: parseFloat(e.target.value) || 0 }))}
                  className="flex-1 h-11 focus:ring-2 focus:ring-ring"
                  step="0.000001"
                  data-testid="input-latitude"
                />
                <Select 
                  value={coordinates.latDirection} 
                  onValueChange={(value: 'N' | 'S') => setCoordinates(prev => ({ ...prev, latDirection: value }))}>
                  <SelectTrigger className="w-16 h-11 text-center font-bold" data-testid="select-lat-direction">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="N">N</SelectItem>
                    <SelectItem value="S">S</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {getLatitudeParsed() && (
                <div className="text-sm text-muted-foreground mt-1 italic" data-testid="text-latitude-parsed">
                  {getLatitudeParsed()}
                </div>
              )}
            </div>

            {/* Longitude Input */}
            <div className="mb-4">
              <Label className="block text-sm font-semibold text-card-foreground mb-2">Longitude</Label>
              <div className="flex items-center gap-2">
                <Input 
                  type="number" 
                  placeholder="74.0060"
                  value={coordinates.longitude || ''}
                  onChange={(e) => setCoordinates(prev => ({ ...prev, longitude: parseFloat(e.target.value) || 0 }))}
                  className="flex-1 h-11 focus:ring-2 focus:ring-ring"
                  step="0.000001"
                  data-testid="input-longitude"
                />
                <Select 
                  value={coordinates.lonDirection} 
                  onValueChange={(value: 'E' | 'W') => setCoordinates(prev => ({ ...prev, lonDirection: value }))}>
                  <SelectTrigger className="w-16 h-11 text-center font-bold" data-testid="select-lon-direction">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="E">E</SelectItem>
                    <SelectItem value="W">W</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {getLongitudeParsed() && (
                <div className="text-sm text-muted-foreground mt-1 italic" data-testid="text-longitude-parsed">
                  {getLongitudeParsed()}
                </div>
              )}
            </div>

            {/* Magnetic Variation */}
            <div>
              <Label className="block text-sm font-semibold text-card-foreground mb-2">Magnetic Variation</Label>
              <div className="flex items-center gap-2">
                <Input 
                  type="number" 
                  placeholder="12.5"
                  value={magneticVariation || ''}
                  onChange={(e) => setMagneticVariation(parseFloat(e.target.value) || 0)}
                  className="flex-1 h-11 text-orange-400 font-bold focus:ring-2 focus:ring-ring"
                  step="0.1"
                  data-testid="input-magnetic-variation"
                />
                <Select 
                  value={variationDirection} 
                  onValueChange={setVariationDirection}>
                  <SelectTrigger className="w-16 h-11 text-orange-400 text-center font-bold" data-testid="select-variation-direction">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="E">E</SelectItem>
                    <SelectItem value="W">W</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Calculate Button */}
        <Button 
          onClick={handleCalculate}
          disabled={isCalculating}
          className="w-full h-12 bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500 hover:from-pink-400 hover:via-purple-400 hover:to-blue-400 text-white font-bold rounded-lg transition-all duration-300 active:scale-95 focus:ring-2 focus:ring-pink-400 shadow-lg hover:shadow-xl transform hover:-translate-y-1"
          data-testid="button-calculate">
          {isCalculating ? '✨ Calculating Magic...' : '🌙 Cast Celestial Spell'}
        </Button>

        {/* Results Card */}
        {result && (
          <Card className="mt-4">
            <CardContent className="p-4">
              <div className="space-y-3">
                <div className="flex justify-between items-center py-2 border-b border-border/30">
                  <span className="text-card-foreground font-semibold">True Bearing</span>
                  <span className="text-accent text-lg font-bold" data-testid="result-true-bearing">
                    {result.trueBearing}°
                  </span>
                </div>
                
                <div className="flex justify-between items-center py-2 border-b border-border/30">
                  <span className="text-card-foreground font-semibold">Magnetic Bearing</span>
                  <span className="text-accent text-lg font-bold" data-testid="result-magnetic-bearing">
                    {result.magneticBearing}°
                  </span>
                </div>
                
                <div className="flex justify-between items-center py-2 border-b border-border/30">
                  <span className="text-card-foreground font-semibold">Azimuth</span>
                  <span className="text-accent text-lg font-bold" data-testid="result-azimuth">
                    {result.azimuth}°
                  </span>
                </div>
                
                <div className="flex justify-between items-center py-2 border-b border-border/30">
                  <span className="text-card-foreground font-semibold">Elevation</span>
                  <span className="text-accent text-lg font-bold" data-testid="result-elevation">
                    {result.elevation}°
                  </span>
                </div>
                
                <div className="flex justify-between items-center py-2 border-b border-border/30">
                  <span className="text-card-foreground font-semibold">Local Hour Angle</span>
                  <span className="text-accent text-lg font-bold" data-testid="result-local-hour-angle">
                    {result.localHourAngle}
                  </span>
                </div>
                
                <div className="flex justify-between items-center py-2">
                  <span className="text-card-foreground font-semibold">Declination</span>
                  <span className="text-accent text-lg font-bold" data-testid="result-declination">
                    {result.declination}
                  </span>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-border/30 text-center">
                <span className="text-xs text-muted-foreground" data-testid="calculation-timestamp">
                  Calculated: {new Date(result.calculatedAt).toLocaleString()}
                </span>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-3 mt-4">
          <Button 
            variant="secondary"
            onClick={handleSaveToLogbook}
            disabled={!result}
            className="h-11 font-semibold bg-gradient-to-r from-purple-600/20 to-pink-600/20 border-purple-400/30 hover:from-purple-500/30 hover:to-pink-500/30 transition-all duration-200"
            data-testid="button-save-logbook">
            📜 Save Spell
          </Button>
          
          <Button 
            variant="secondary"
            onClick={() => setShowLogbook(true)}
            className="h-11 font-semibold bg-gradient-to-r from-blue-600/20 to-purple-600/20 border-blue-400/30 hover:from-blue-500/30 hover:to-purple-500/30 transition-all duration-200"
            data-testid="button-view-logbook">
            📚 Spell Book ({logbookEntries.length})
          </Button>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-3 gap-2 mt-4">
          <Button 
            variant="outline"
            size="sm"
            onClick={handleUseCurrentLocation}
            className="h-10 text-sm font-medium border-pink-400/40 hover:bg-pink-400/10 hover:border-pink-300 transition-all duration-200"
            data-testid="button-use-gps">
            <MapPin className="w-4 h-4 mr-1" />
            🌍 GPS
          </Button>
          <Button 
            variant="outline"
            size="sm"
            onClick={handleUseCurrentTime}
            className="h-10 text-sm font-medium border-purple-400/40 hover:bg-purple-400/10 hover:border-purple-300 transition-all duration-200"
            data-testid="button-use-current-time">
            <Clock className="w-4 h-4 mr-1" />
            ⏰ Now
          </Button>
          <Button 
            variant="outline"
            size="sm"
            onClick={handleClearAll}
            className="h-10 text-sm font-medium border-blue-400/40 hover:bg-blue-400/10 hover:border-blue-300 transition-all duration-200"
            data-testid="button-clear-all">
            <Trash2 className="w-4 h-4 mr-1" />
            ✨ Clear
          </Button>
        </div>

        {/* Offline Status Info */}
        <Card className="mt-6 bg-gradient-to-r from-purple-900/20 to-pink-900/20 border-purple-400/20">
          <CardContent className="p-3">
            <div className="text-center">
              <div className="text-sm font-semibold text-purple-300 mb-1">✨ Magical Powers Offline ✨</div>
              <div className="text-xs text-purple-200">
                All celestial magic works without internet connection!
              </div>
            </div>
          </CardContent>
        </Card>

        {/* App Info Footer */}
        <div className="mt-8 text-center space-y-2">
          <div className="text-xs text-purple-400">
            Sailor Moon Magic v2.0 • Updated: {new Date().toLocaleDateString()}
          </div>
          <div className="text-xs text-pink-400">
            🌙 Ready for celestial adventures ✨ Powered by moonlight 🌙
          </div>
        </div>
      </div>

      {/* Logbook Modal */}
      <LogbookModal 
        isOpen={showLogbook}
        onClose={() => setShowLogbook(false)}
        entries={logbookEntries}
        onEntriesChange={() => setLogbookEntries(getLogbook())}
      />

      {/* Installation Prompt */}
      <InstallationPrompt 
        isVisible={showInstallPrompt}
        onClose={() => setShowInstallPrompt(false)}
      />
    </>
  );
}

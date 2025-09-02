import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { getPWAStatus, shouldShowInstallPrompt } from "@/lib/pwa-utils";
import { PWAStatus } from "@/types/celestial";

interface PWAStatusProps {
  onShowInstallPrompt: () => void;
}

export default function PWAStatusBar({ onShowInstallPrompt }: PWAStatusProps) {
  const [status, setStatus] = useState<PWAStatus>({
    isOnline: navigator.onLine,
    isInstalled: false,
    hasUpdate: false,
    cacheSize: 'Unknown'
  });

  useEffect(() => {
    // Update PWA status
    getPWAStatus().then(setStatus);
    
    // Listen for online/offline changes
    const handleOnline = () => setStatus(prev => ({ ...prev, isOnline: true }));
    const handleOffline = () => setStatus(prev => ({ ...prev, isOnline: false }));
    
    // Listen for SW updates
    const handleUpdate = () => setStatus(prev => ({ ...prev, hasUpdate: true }));
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('sw-update-available', handleUpdate);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('sw-update-available', handleUpdate);
    };
  }, []);

  const getConnectionStatus = () => {
    if (status.isOnline) {
      return { class: 'status-online', text: 'Online' };
    } else {
      return { class: 'status-offline', text: 'Offline Ready' };
    }
  };

  const connectionStatus = getConnectionStatus();

  return (
    <div className="flex justify-between items-center p-4 bg-card border-b border-border">
      <div className="flex items-center text-sm text-muted-foreground">
        <span className={`status-indicator ${connectionStatus.class}`} data-testid="status-indicator"></span>
        <span data-testid="connection-status">{connectionStatus.text}</span>
      </div>
      
      {shouldShowInstallPrompt() && (
        <Button 
          onClick={onShowInstallPrompt}
          className="install-prompt px-3 py-1 text-xs font-medium"
          data-testid="button-install">
          📱 Install App
        </Button>
      )}
    </div>
  );
}

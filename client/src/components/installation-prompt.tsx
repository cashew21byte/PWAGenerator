import { useState } from "react";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import { dismissInstallPrompt } from "@/lib/pwa-utils";

interface InstallationPromptProps {
  isVisible: boolean;
  onClose: () => void;
}

export default function InstallationPrompt({ isVisible, onClose }: InstallationPromptProps) {
  const [isClosing, setIsClosing] = useState(false);

  const handleDismiss = () => {
    setIsClosing(true);
    dismissInstallPrompt();
    setTimeout(() => {
      onClose();
      setIsClosing(false);
    }, 300);
  };

  const handleInstall = () => {
    // For iOS Safari, we can only provide instructions
    // The actual installation must be done manually by the user
    handleDismiss();
  };

  if (!isVisible) return null;

  return (
    <div 
      className={`fixed bottom-0 left-0 right-0 bg-gradient-to-t from-card to-card/95 p-4 border-t border-border transform transition-transform duration-300 z-50 ${
        isClosing ? 'translate-y-full' : 'translate-y-0'
      }`}
      data-testid="installation-prompt">
      
      <div className="max-w-sm mx-auto">
        <div className="text-center mb-3">
          <div className="text-lg font-bold text-foreground mb-1">📱 Install Sun Bearing</div>
          <div className="text-sm text-muted-foreground">Use offline anywhere, anytime</div>
        </div>
        
        <div className="bg-secondary rounded-lg p-3 mb-3 text-sm text-secondary-foreground">
          <div className="font-semibold mb-2">To install on iOS Safari:</div>
          <ol className="space-y-1 text-xs">
            <li>1. Tap the Share button (□↗) below</li>
            <li>2. Select "Add to Home Screen"</li>
            <li>3. Tap "Add" to install</li>
          </ol>
        </div>
        
        <div className="flex gap-2">
          <Button 
            variant="secondary"
            onClick={handleDismiss}
            className="flex-1 h-10 text-sm"
            data-testid="button-dismiss-install">
            Maybe Later
          </Button>
          <Button 
            onClick={handleInstall}
            className="flex-1 h-10 text-sm"
            data-testid="button-install-now">
            Install Now
          </Button>
        </div>
      </div>
    </div>
  );
}

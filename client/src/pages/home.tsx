import { useEffect } from "react";
import CelestialCalculator from "@/components/celestial-calculator";
import { registerServiceWorker } from "@/lib/pwa-utils";

export default function Home() {
  useEffect(() => {
    // Register service worker for PWA functionality
    registerServiceWorker();
  }, []);

  return (
    <div className="app-container min-h-screen flex flex-col bg-background">
      <CelestialCalculator />
    </div>
  );
}

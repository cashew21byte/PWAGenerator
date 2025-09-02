import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Trash2, Download } from "lucide-react";
import { LogbookEntry } from "@/types/celestial";
import { CELESTIAL_OBJECTS } from "@/lib/celestial-calculations";
import { clearLogbook, exportLogbook } from "@/lib/storage";
import { useToast } from "@/hooks/use-toast";

interface LogbookModalProps {
  isOpen: boolean;
  onClose: () => void;
  entries: LogbookEntry[];
  onEntriesChange: () => void;
}

export default function LogbookModal({ isOpen, onClose, entries, onEntriesChange }: LogbookModalProps) {
  const { toast } = useToast();

  const handleClearLogbook = () => {
    if (window.confirm('Are you sure you want to clear all logbook entries? This action cannot be undone.')) {
      try {
        clearLogbook();
        onEntriesChange();
        toast({
          title: "Logbook Cleared",
          description: "All entries have been removed from the logbook.",
        });
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to clear logbook. Please try again.",
          variant: "destructive",
        });
      }
    }
  };

  const handleExportLogbook = () => {
    try {
      const csvData = exportLogbook();
      
      if (csvData === 'No logbook entries to export') {
        toast({
          title: "No Data",
          description: "No logbook entries to export.",
        });
        return;
      }

      const blob = new Blob([csvData], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sunbearing_logbook_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast({
        title: "Export Complete",
        description: "Logbook data has been downloaded as CSV.",
      });
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Failed to export logbook data. Please try again.",
        variant: "destructive",
      });
    }
  };

  const getCelestialObjectDisplay = (objectId: string) => {
    const obj = CELESTIAL_OBJECTS.find(o => o.id === objectId);
    return obj ? `${obj.emoji} ${obj.name}` : objectId;
  };

  const formatDateTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return `${date.toLocaleDateString()} ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-sm max-h-[80vh] overflow-hidden" data-testid="logbook-modal">
        <DialogHeader className="bg-secondary p-4 -m-6 mb-4 border-b border-border">
          <DialogTitle className="text-lg font-bold text-secondary-foreground">
            Navigation Logbook
          </DialogTitle>
          <div className="text-sm text-secondary-foreground/70">
            {entries.length} {entries.length === 1 ? 'entry' : 'entries'} saved
          </div>
        </DialogHeader>
        
        <ScrollArea className="max-h-96 -mx-6 px-6">
          {entries.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground" data-testid="empty-logbook">
              <div className="text-4xl mb-2">📋</div>
              <div className="text-sm">No calculations saved yet</div>
              <div className="text-xs mt-1">Save calculations to build your logbook</div>
            </div>
          ) : (
            <div className="space-y-3">
              {entries.map((entry) => (
                <div 
                  key={entry.id} 
                  className="p-3 bg-secondary rounded-lg border border-border"
                  data-testid={`logbook-entry-${entry.id}`}>
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-sm font-semibold text-secondary-foreground">
                      {getCelestialObjectDisplay(entry.celestialObject)}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {formatDateTime(entry.timestamp)}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">True:</span>
                      <span className="text-accent font-semibold" data-testid={`true-bearing-${entry.id}`}>
                        {entry.result.trueBearing}°
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Mag:</span>
                      <span className="text-accent font-semibold" data-testid={`magnetic-bearing-${entry.id}`}>
                        {entry.result.magneticBearing}°
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Elev:</span>
                      <span className="text-accent font-semibold" data-testid={`elevation-${entry.id}`}>
                        {entry.result.elevation}°
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Az:</span>
                      <span className="text-accent font-semibold" data-testid={`azimuth-${entry.id}`}>
                        {entry.result.azimuth}°
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
        
        <div className="flex justify-between items-center pt-4 border-t border-border -mx-6 px-6 -mb-6 pb-6 bg-secondary/50">
          <Button 
            variant="destructive"
            size="sm"
            onClick={handleClearLogbook}
            disabled={entries.length === 0}
            data-testid="button-clear-logbook">
            <Trash2 className="w-4 h-4 mr-1" />
            Clear All
          </Button>
          <Button 
            onClick={handleExportLogbook}
            disabled={entries.length === 0}
            size="sm"
            data-testid="button-export-logbook">
            <Download className="w-4 h-4 mr-1" />
            Export
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { CloudOff, Wifi } from "lucide-react";

export function OfflineIndicator() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [showIndicator, setShowIndicator] = useState(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setShowIndicator(true);
      setTimeout(() => setShowIndicator(false), 3000);
    };

    const handleOffline = () => {
      setIsOnline(false);
      setShowIndicator(true);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Show indicator initially if offline
    if (!navigator.onLine) {
      setShowIndicator(true);
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (!showIndicator) return null;

  return (
    <div className="fixed top-4 left-4 right-4 z-50 max-w-md mx-auto">
      <Card className={`${isOnline ? 'bg-green-50 border-green-200' : 'bg-orange-50 border-orange-200'}`}>
        <CardContent className="flex items-center justify-center p-3">
          {isOnline ? (
            <>
              <Wifi className="text-green-600 mr-2" size={16} />
              <span className="text-sm text-green-700">Back online - Data will sync automatically</span>
            </>
          ) : (
            <>
              <CloudOff className="text-orange-600 mr-2" size={16} />
              <span className="text-sm text-orange-700">Offline mode - Data will sync when connection returns</span>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useState, useEffect } from "react";
import Login from "@/pages/login";
import DataCollection from "@/pages/data-collection";
import Dashboard from "@/pages/dashboard";
import NotFound from "@/pages/not-found";
import { OfflineIndicator } from "@/components/ui/offline-indicator";

function Router() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    // Check for stored authentication
    const stored = localStorage.getItem('volunteer-auth');
    if (stored) {
      try {
        const data = JSON.parse(stored);
        setCurrentUser(data.volunteer);
        setIsAuthenticated(true);
      } catch (e) {
        localStorage.removeItem('volunteer-auth');
      }
    }
  }, []);

  const handleLogin = (volunteerData: any) => {
    setCurrentUser(volunteerData);
    setIsAuthenticated(true);
    localStorage.setItem('volunteer-auth', JSON.stringify({ volunteer: volunteerData }));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('volunteer-auth');
  };

  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <Switch>
      <Route path="/" component={() => <DataCollection currentUser={currentUser} onLogout={handleLogout} />} />
      <Route path="/dashboard" component={() => <Dashboard currentUser={currentUser} onLogout={handleLogout} />} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="max-w-md mx-auto bg-white min-h-screen relative">
          <OfflineIndicator />
          <Toaster />
          <Router />
        </div>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LogOut, Filter, Plus, Download, FolderSync, Search } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { getOfflineRecords, clearOfflineRecords } from "@/lib/offline-storage";
import { apiRequest } from "@/lib/queryClient";
import { GoogleSheetsSync } from "@/components/ui/google-sheets-sync";

interface DashboardProps {
  currentUser: any;
  onLogout: () => void;
}

export default function Dashboard({ currentUser, onLogout }: DashboardProps) {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch statistics
  const { data: stats } = useQuery({
    queryKey: ["/api/stats"],
    enabled: true,
  });

  // Fetch all clients
  const { data: clients = [], isLoading } = useQuery({
    queryKey: ["/api/clients"],
    enabled: true,
  });

  // Search clients
  const { data: searchResults } = useQuery({
    queryKey: ["/api/clients/search", { q: searchQuery }],
    enabled: searchQuery.length > 2,
  });

  const displayedClients = searchQuery.length > 2 ? searchResults || [] : clients;

  // FolderSync offline records
  const syncMutation = useMutation({
    mutationFn: async () => {
      const offlineRecords = await getOfflineRecords();
      if (offlineRecords.length === 0) {
        throw new Error("No offline records to sync");
      }
      
      const response = await apiRequest("POST", "/api/clients/sync", {
        records: offlineRecords,
      });
      return response.json();
    },
    onSuccess: async (data) => {
      await clearOfflineRecords();
      queryClient.invalidateQueries({ queryKey: ["/api/clients"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      
      toast({
        title: "FolderSync successful",
        description: `${data.synced} records synchronized`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "FolderSync failed",
        description: error.message || "Failed to sync offline records",
        variant: "destructive",
      });
    },
  });

  const exportData = () => {
    // Create CSV export
    const headers = ["Name", "Age", "Gender", "Location", "Date Added", "Volunteer"];
    const csvContent = [
      headers.join(","),
      ...displayedClients.map((client: any) => [
        client.fullName,
        client.age || "",
        client.gender || "",
        client.currentLocation || "",
        new Date(client.createdAt).toLocaleDateString(),
        currentUser.name,
      ].join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `street-rehabilitation-data-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);

    toast({
      title: "Export successful",
      description: "Data exported to CSV file",
    });
  };

  const formatDuration = (duration: string) => {
    const durationMap: { [key: string]: string } = {
      "less-than-month": "< 1 month",
      "1-6-months": "1-6 months",
      "6-12-months": "6-12 months",
      "1-2-years": "1-2 years",
      "2-5-years": "2-5 years",
      "more-than-5-years": "5+ years",
    };
    return durationMap[duration] || duration;
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="bg-primary text-white p-4">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-medium">Leadership Dashboard</h1>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={onLogout}
            className="p-2 hover:bg-primary-dark rounded-full text-white"
          >
            <LogOut size={20} />
          </Button>
        </div>
        
        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-4 text-center">
          <div className="bg-white/20 rounded-lg p-3">
            <div className="text-2xl font-bold">{stats?.totalRecords || 0}</div>
            <div className="text-sm opacity-90">Total Records</div>
          </div>
          <div className="bg-white/20 rounded-lg p-3">
            <div className="text-2xl font-bold">{stats?.thisWeek || 0}</div>
            <div className="text-sm opacity-90">This Week</div>
          </div>
          <div className="bg-white/20 rounded-lg p-3">
            <div className="text-2xl font-bold">{stats?.pendingSync || 0}</div>
            <div className="text-sm opacity-90">Pending FolderSync</div>
          </div>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="p-4 bg-white border-b border-gray-200 space-y-3">
        <div className="flex space-x-2">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
            <Input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, ID, or location"
              className="pl-10"
            />
          </div>
          <Button variant="outline" size="sm">
            <Filter size={16} />
          </Button>
        </div>
        
        {/* Google Sheets Sync */}
        <GoogleSheetsSync />
      </div>

      {/* Records List */}
      <div className="flex-1 overflow-y-auto pb-20">
        {isLoading ? (
          <div className="p-4 text-center text-gray-500">Loading records...</div>
        ) : displayedClients.length === 0 ? (
          <div className="p-4 text-center text-gray-500">
            {searchQuery ? "No matching records found" : "No records yet"}
          </div>
        ) : (
          displayedClients.map((client: any) => (
            <Card key={client.id} className="border-b border-gray-100 rounded-none hover:bg-gray-50">
              <CardContent className="p-4">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="font-medium text-gray-900">{client.fullName}</h3>
                    <p className="text-sm text-gray-600">{client.currentLocation || "Location not specified"}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-gray-500">
                      {new Date(client.createdAt).toLocaleDateString()}
                    </span>
                    <div className="flex items-center mt-1">
                      <span 
                        className={`w-2 h-2 rounded-full mr-1 ${
                          client.syncedAt ? "bg-secondary" : "bg-warning"
                        }`}
                      />
                      <span className={`text-xs ${client.syncedAt ? "text-secondary" : "text-warning"}`}>
                        {client.syncedAt ? "Synced" : "Pending"}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex space-x-2">
                    {client.age && (
                      <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                        {client.age} years
                      </Badge>
                    )}
                    {client.homelessDuration && (
                      <Badge 
                        variant="secondary" 
                        className={`${
                          client.homelessDuration.includes('5') || client.homelessDuration.includes('more')
                            ? "bg-red-100 text-red-800"
                            : client.homelessDuration.includes('1-2') || client.homelessDuration.includes('2-5')
                            ? "bg-orange-100 text-orange-800"
                            : "bg-green-100 text-green-800"
                        }`}
                      >
                        {formatDuration(client.homelessDuration)}
                      </Badge>
                    )}
                  </div>
                  <Button variant="ghost" size="sm" className="text-primary">
                    View Details
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Floating Action Button */}
      <Button
        onClick={() => setLocation("/")}
        className="fixed bottom-24 right-6 w-14 h-14 bg-secondary text-white rounded-full material-shadow-lg"
        size="icon"
      >
        <Plus size={24} />
      </Button>

      {/* Bottom Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white border-t border-gray-200 p-4">
        <div className="flex space-x-2">
          <Button 
            variant="outline" 
            onClick={exportData}
            className="flex-1"
          >
            <Download size={16} className="mr-1" />
            Export
          </Button>
          <Button 
            onClick={() => syncMutation.mutate()}
            disabled={syncMutation.isPending || (stats?.pendingSync || 0) === 0}
            className="flex-1 bg-primary text-white"
          >
            <FolderSync size={16} className="mr-1" />
            {syncMutation.isPending ? "Syncing..." : `FolderSync (${stats?.pendingSync || 0})`}
          </Button>
        </div>
      </div>
    </div>
  );
}

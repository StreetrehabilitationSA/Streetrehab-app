import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Cloud, CheckCircle } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export function GoogleSheetsSync() {
  const { toast } = useToast();

  const syncMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/sync-to-google-sheets");
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Data synced to Google Sheets",
        description: `${data.syncedCount} of ${data.totalRecords} records synced successfully`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Sync failed",
        description: "Could not sync data to Google Sheets. Check your credentials.",
        variant: "destructive",
      });
    },
  });

  return (
    <Card className="bg-blue-50 border-blue-200">
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Cloud className="text-blue-600" size={20} />
            <div>
              <h3 className="font-medium text-blue-900">Google Sheets Backup</h3>
              <p className="text-sm text-blue-700">Sync all data to your Google account</p>
            </div>
          </div>
          <Button
            onClick={() => syncMutation.mutate()}
            disabled={syncMutation.isPending}
            className="bg-blue-600 text-white hover:bg-blue-700"
            size="sm"
          >
            {syncMutation.isPending ? "Syncing..." : "Sync Now"}
          </Button>
        </div>
        
        {syncMutation.isSuccess && (
          <div className="mt-3 flex items-center text-green-700">
            <CheckCircle size={16} className="mr-1" />
            <span className="text-sm">Last sync completed successfully</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
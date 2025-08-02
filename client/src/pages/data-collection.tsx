import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Save, Camera, Info } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { MultiStepForm } from "@/components/ui/multi-step-form";
import { PhotoCapture } from "@/components/ui/photo-capture";
import { useLocation } from "wouter";
import { saveOfflineRecord } from "@/lib/offline-storage";

interface DataCollectionProps {
  currentUser: any;
  onLogout: () => void;
}

export default function DataCollection({ currentUser, onLogout }: DataCollectionProps) {
  const [, setLocation] = useLocation();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<any>({});
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const { toast } = useToast();

  const totalSteps = 4;
  const progress = (currentStep / totalSteps) * 100;

  const createClientMutation = useMutation({
    mutationFn: async (clientData: any) => {
      const response = await apiRequest("POST", "/api/clients", {
        ...clientData,
        volunteerId: currentUser.id,
      });
      return response.json();
    },
    onSuccess: async (client) => {
      if (photoFile) {
        const photoData = new FormData();
        photoData.append('photo', photoFile);
        try {
          await apiRequest("POST", `/api/clients/${client.id}/photo`, photoData);
        } catch (error) {
          console.error("Failed to upload photo:", error);
        }
      }

      toast({
        title: "Record saved successfully",
        description: "Client data has been recorded and synced.",
      });
      
      // Reset form
      setFormData({});
      setPhotoFile(null);
      setCurrentStep(1);
    },
    onError: async () => {
      // Save offline if online submission fails
      const offlineRecord = {
        ...formData,
        volunteerId: currentUser.id,
        offlineId: `offline-${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      
      await saveOfflineRecord(offlineRecord);
      
      toast({
        title: "Saved offline",
        description: "No internet connection. Record saved locally and will sync when online.",
        variant: "default",
      });
      
      // Reset form
      setFormData({});
      setPhotoFile(null);
      setCurrentStep(1);
    },
  });

  const handleNext = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = () => {
    // Validate required fields
    if (!formData.fullName || !formData.consentPersonalInfo || !formData.consentMethod) {
      toast({
        title: "Missing required information",
        description: "Please fill in all required fields and consent information.",
        variant: "destructive",
      });
      return;
    }

    createClientMutation.mutate(formData);
  };

  const handleSaveOffline = async () => {
    const offlineRecord = {
      ...formData,
      volunteerId: currentUser.id,
      offlineId: `offline-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    
    await saveOfflineRecord(offlineRecord);
    
    toast({
      title: "Saved offline",
      description: "Record saved locally. It will sync when you're back online.",
    });
  };

  return (
    <div>
      {/* Header with Progress */}
      <div className="bg-white border-b border-gray-200 p-4 sticky top-0 z-10">
        <div className="flex items-center justify-between mb-3">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => setLocation("/dashboard")}
            className="p-2 hover:bg-gray-100 rounded-full"
          >
            <ArrowLeft className="text-gray-600" size={20} />
          </Button>
          <h2 className="text-lg font-medium">New Client Record</h2>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={handleSaveOffline}
            className="p-2 hover:bg-gray-100 rounded-full"
          >
            <Save className="text-gray-600" size={20} />
          </Button>
        </div>
        
        {/* Progress Bar */}
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="step-indicator h-2 rounded-full transition-all duration-300" 
            style={{ '--progress': `${progress}%` } as React.CSSProperties}
          />
        </div>
        <div className="flex justify-between text-xs text-gray-500 mt-1">
          <span>Step {currentStep} of {totalSteps}</span>
          <span>{Math.round(progress)}% Complete</span>
        </div>
      </div>

      {/* Form Content */}
      <div className="p-4 pb-20">
        <MultiStepForm
          currentStep={currentStep}
          formData={formData}
          onFormDataChange={setFormData}
          onPhotoCapture={setPhotoFile}
        />
      </div>

      {/* Fixed Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white border-t border-gray-200 p-4">
        <div className="flex justify-between space-x-4">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={currentStep === 1}
            className="flex-1"
          >
            <ArrowLeft className="mr-1" size={16} />
            Previous
          </Button>
          
          {currentStep < totalSteps ? (
            <Button
              onClick={handleNext}
              className="flex-1 bg-primary text-white material-shadow"
            >
              Next
              <ArrowLeft className="ml-1 rotate-180" size={16} />
            </Button>
          ) : (
            <Button
              onClick={handleSubmit}
              disabled={createClientMutation.isPending}
              className="flex-1 bg-secondary text-white material-shadow"
            >
              <Save className="mr-1" size={16} />
              {createClientMutation.isPending ? "Saving..." : "Submit"}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

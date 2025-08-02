import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Camera, Upload, X } from "lucide-react";

interface PhotoCaptureProps {
  onPhotoCapture: (file: File | null) => void;
}

export function PhotoCapture({ onPhotoCapture }: PhotoCaptureProps) {
  const [preview, setPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
      onPhotoCapture(file);
    }
  };

  const handleCameraCapture = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleRemovePhoto = () => {
    setPreview(null);
    onPhotoCapture(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileSelect}
        className="hidden"
      />
      
      {preview ? (
        <Card className="border-2 border-dashed border-gray-300">
          <CardContent className="p-4">
            <div className="relative">
              <img 
                src={preview} 
                alt="Captured photo" 
                className="w-full h-48 object-cover rounded-lg"
              />
              <Button
                variant="destructive"
                size="sm"
                onClick={handleRemovePhoto}
                className="absolute top-2 right-2"
              >
                <X size={16} />
              </Button>
            </div>
            <p className="text-xs text-gray-500 mt-2 text-center">
              Photo captured successfully
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-2 border-dashed border-gray-300">
          <CardContent className="p-6 text-center">
            <Camera className="text-gray-400 mx-auto mb-2" size={32} />
            <p className="text-sm text-gray-600 mb-4">Capture photo (with consent only)</p>
            <div className="space-y-2">
              <Button
                type="button"
                onClick={handleCameraCapture}
                className="w-full bg-primary text-white material-shadow"
              >
                <Camera size={16} className="mr-2" />
                Take Photo
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                className="w-full"
              >
                <Upload size={16} className="mr-2" />
                Upload Photo
              </Button>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Photo will be stored securely and only accessible to authorized personnel
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

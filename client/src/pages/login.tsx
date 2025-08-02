import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle, Users } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface LoginProps {
  onLogin: (volunteerData: any) => void;
}

export default function Login({ onLogin }: LoginProps) {
  const [volunteerId, setVolunteerId] = useState("");
  const [accessCode, setAccessCode] = useState("");
  const { toast } = useToast();

  const loginMutation = useMutation({
    mutationFn: async (credentials: { volunteerId: string; accessCode: string }) => {
      const response = await apiRequest("POST", "/api/auth/login", credentials);
      return response.json();
    },
    onSuccess: (data) => {
      onLogin(data.volunteer);
      toast({
        title: "Login successful",
        description: `Welcome back, ${data.volunteer.name}!`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Login failed",
        description: "Invalid volunteer ID or access code",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!volunteerId || !accessCode) {
      toast({
        title: "Missing information",
        description: "Please enter both volunteer ID and access code",
        variant: "destructive",
      });
      return;
    }
    loginMutation.mutate({ volunteerId, accessCode });
  };

  return (
    <div className="p-6 min-h-screen flex flex-col justify-center">
      <div className="text-center mb-8">
        <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center mx-auto mb-4 material-shadow">
          <Users className="text-white text-3xl" size={32} />
        </div>
        <h1 className="text-2xl font-medium text-gray-900 mb-2">Street Rehabilitation</h1>
        <p className="text-gray-600">Data Collection for Volunteers</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 mb-6">
        <div>
          <Label htmlFor="volunteerId" className="block text-sm font-medium text-gray-700 mb-2">
            Volunteer ID
          </Label>
          <Input
            id="volunteerId"
            type="text"
            value={volunteerId}
            onChange={(e) => setVolunteerId(e.target.value)}
            placeholder="Enter your volunteer ID"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            required
          />
        </div>
        <div>
          <Label htmlFor="accessCode" className="block text-sm font-medium text-gray-700 mb-2">
            Access Code
          </Label>
          <Input
            id="accessCode"
            type="password"
            value={accessCode}
            onChange={(e) => setAccessCode(e.target.value)}
            placeholder="Enter access code"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            required
          />
        </div>

        <Button
          type="submit"
          disabled={loginMutation.isPending}
          className="w-full bg-primary text-white py-3 rounded-lg font-medium material-shadow hover:bg-primary/90 transition-colors"
        >
          {loginMutation.isPending ? "Signing In..." : "Sign In"}
        </Button>
      </form>

      {/* Offline Status Indicator */}
      <Card className="bg-warning/10 border-warning/20">
        <CardContent className="flex items-center justify-center p-4">
          <AlertCircle className="text-warning mr-2" size={16} />
          <span className="text-sm text-warning">Offline Mode Available</span>
        </CardContent>
      </Card>
    </div>
  );
}

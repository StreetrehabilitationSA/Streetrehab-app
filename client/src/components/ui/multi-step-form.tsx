import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card, CardContent } from "@/components/ui/card";
import { PhotoCapture } from "./photo-capture";
import { Info, User, MapPin, Users, Camera, Shield } from "lucide-react";

interface MultiStepFormProps {
  currentStep: number;
  formData: any;
  onFormDataChange: (data: any) => void;
  onPhotoCapture: (file: File | null) => void;
}

export function MultiStepForm({ currentStep, formData, onFormDataChange, onPhotoCapture }: MultiStepFormProps) {
  const updateField = (field: string, value: any) => {
    onFormDataChange({ ...formData, [field]: value });
  };

  const renderStep1 = () => (
    <div className="space-y-6">
      <Card className="bg-blue-50 border-l-4 border-primary">
        <CardContent className="pt-6">
          <div className="flex items-center">
            <Info className="text-primary mr-2" size={20} />
            <p className="text-sm text-primary">All information will be kept confidential and used only for rehabilitation support.</p>
          </div>
        </CardContent>
      </Card>

      <Card className="material-shadow">
        <CardContent className="pt-6">
          <h3 className="text-lg font-medium mb-4 flex items-center">
            <User className="mr-2 text-primary" size={20} />
            Personal Information
          </h3>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="fullName" className="text-sm font-medium text-gray-700">Full Name *</Label>
              <Input
                id="fullName"
                value={formData.fullName || ""}
                onChange={(e) => updateField("fullName", e.target.value)}
                placeholder="Enter full name"
                required
                className="mt-1"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="age" className="text-sm font-medium text-gray-700">Age</Label>
                <Input
                  id="age"
                  type="number"
                  value={formData.age || ""}
                  onChange={(e) => updateField("age", parseInt(e.target.value) || null)}
                  placeholder="Age"
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-700">Gender</Label>
                <Select value={formData.gender || ""} onValueChange={(value) => updateField("gender", value)}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                    <SelectItem value="prefer-not-to-say">Prefer not to say</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="idNumber" className="text-sm font-medium text-gray-700">ID Number</Label>
              <Input
                id="idNumber"
                value={formData.idNumber || ""}
                onChange={(e) => updateField("idNumber", e.target.value)}
                placeholder="SA ID Number or other identification"
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="origin" className="text-sm font-medium text-gray-700">Place of Origin</Label>
              <Input
                id="origin"
                value={formData.origin || ""}
                onChange={(e) => updateField("origin", e.target.value)}
                placeholder="Where are they from originally?"
                className="mt-1"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="material-shadow">
        <CardContent className="pt-6">
          <h3 className="text-lg font-medium mb-4 flex items-center">
            <MapPin className="mr-2 text-primary" size={20} />
            Current Situation
          </h3>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="currentLocation" className="text-sm font-medium text-gray-700">Current Location/Area</Label>
              <Input
                id="currentLocation"
                value={formData.currentLocation || ""}
                onChange={(e) => updateField("currentLocation", e.target.value)}
                placeholder="Where were they found/met?"
                className="mt-1"
              />
            </div>

            <div>
              <Label className="text-sm font-medium text-gray-700">How long homeless/on the street?</Label>
              <Select value={formData.homelessDuration || ""} onValueChange={(value) => updateField("homelessDuration", value)}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select duration" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="less-than-month">Less than 1 month</SelectItem>
                  <SelectItem value="1-6-months">1-6 months</SelectItem>
                  <SelectItem value="6-12-months">6-12 months</SelectItem>
                  <SelectItem value="1-2-years">1-2 years</SelectItem>
                  <SelectItem value="2-5-years">2-5 years</SelectItem>
                  <SelectItem value="more-than-5-years">More than 5 years</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="primarySubstance" className="text-sm font-medium text-gray-700">Primary substance of choice</Label>
              <Input
                id="primarySubstance"
                value={formData.primarySubstance || ""}
                onChange={(e) => updateField("primarySubstance", e.target.value)}
                placeholder="e.g., Alcohol, Tik, Heroin, etc."
                className="mt-1"
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      <Card className="material-shadow">
        <CardContent className="pt-6">
          <h3 className="text-lg font-medium mb-4 flex items-center">
            <Users className="mr-2 text-secondary" size={20} />
            Family & Support System
          </h3>
          
          <div className="space-y-4">
            <div>
              <Label className="text-sm font-medium text-gray-700 mb-3 block">Do they have parents or family members?</Label>
              <RadioGroup value={formData.hasFamily || ""} onValueChange={(value) => updateField("hasFamily", value)}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="yes" id="family-yes" />
                  <Label htmlFor="family-yes">Yes</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="no" id="family-no" />
                  <Label htmlFor="family-no">No</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="unknown" id="family-unknown" />
                  <Label htmlFor="family-unknown">Unknown</Label>
                </div>
              </RadioGroup>
            </div>

            <div>
              <Label htmlFor="familyContacts" className="text-sm font-medium text-gray-700">Family contact details (if available)</Label>
              <Textarea
                id="familyContacts"
                value={formData.familyContacts || ""}
                onChange={(e) => updateField("familyContacts", e.target.value)}
                placeholder="Names, phone numbers, addresses if known"
                rows={3}
                className="mt-1"
              />
            </div>

            <div>
              <Label className="text-sm font-medium text-gray-700">Relationship with family</Label>
              <Select value={formData.familyRelationship || ""} onValueChange={(value) => updateField("familyRelationship", value)}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select relationship status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="good">Good relationship</SelectItem>
                  <SelectItem value="strained">Strained relationship</SelectItem>
                  <SelectItem value="no-contact">No contact</SelectItem>
                  <SelectItem value="estranged">Estranged</SelectItem>
                  <SelectItem value="unknown">Unknown</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-sm font-medium text-gray-700">Education background</Label>
              <Select value={formData.education || ""} onValueChange={(value) => updateField("education", value)}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select education level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No formal education</SelectItem>
                  <SelectItem value="primary">Primary school</SelectItem>
                  <SelectItem value="secondary">Secondary school</SelectItem>
                  <SelectItem value="matric">Matric/Grade 12</SelectItem>
                  <SelectItem value="tertiary">Tertiary education</SelectItem>
                  <SelectItem value="unknown">Unknown</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-6">
      <Card className="material-shadow">
        <CardContent className="pt-6">
          <h3 className="text-lg font-medium mb-4 flex items-center">
            <Camera className="mr-2 text-warning" size={20} />
            Physical Description & Identification
          </h3>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="physicalDescription" className="text-sm font-medium text-gray-700">Physical description</Label>
              <Textarea
                id="physicalDescription"
                value={formData.physicalDescription || ""}
                onChange={(e) => updateField("physicalDescription", e.target.value)}
                placeholder="Height, build, hair, distinctive features, etc."
                rows={3}
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="identifyingMarks" className="text-sm font-medium text-gray-700">Identifying tattoos or scars</Label>
              <Textarea
                id="identifyingMarks"
                value={formData.identifyingMarks || ""}
                onChange={(e) => updateField("identifyingMarks", e.target.value)}
                placeholder="Describe any tattoos, scars, or distinctive marks"
                rows={3}
                className="mt-1"
              />
            </div>

            <PhotoCapture onPhotoCapture={onPhotoCapture} />

            <div>
              <Label htmlFor="clothing" className="text-sm font-medium text-gray-700">Current clothing/belongings</Label>
              <Textarea
                id="clothing"
                value={formData.clothing || ""}
                onChange={(e) => updateField("clothing", e.target.value)}
                placeholder="Description of clothing or belongings that might help identify them"
                rows={2}
                className="mt-1"
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderStep4 = () => (
    <div className="space-y-6">
      <Card className="material-shadow">
        <CardContent className="pt-6">
          <h3 className="text-lg font-medium mb-4 flex items-center">
            <Shield className="mr-2 text-secondary" size={20} />
            Consent & Data Protection (POPI Act)
          </h3>
          
          <div className="space-y-4">
            <Card className="bg-green-50 border border-green-200">
              <CardContent className="pt-4">
                <h4 className="font-medium text-green-800 mb-2">Information Usage Consent</h4>
                <p className="text-sm text-green-700 mb-3">
                  This information will be used solely for the purpose of providing rehabilitation and support services. 
                  It will be stored securely and only accessed by authorized personnel.
                </p>
                
                <div className="space-y-3">
                  <div className="flex items-start space-x-2">
                    <Checkbox 
                      id="consentPersonalInfo"
                      checked={formData.consentPersonalInfo || false}
                      onCheckedChange={(checked) => updateField("consentPersonalInfo", checked)}
                      className="mt-1"
                    />
                    <Label htmlFor="consentPersonalInfo" className="text-sm text-green-700">
                      Client consents to collection and storage of personal information for rehabilitation support purposes *
                    </Label>
                  </div>
                  
                  <div className="flex items-start space-x-2">
                    <Checkbox 
                      id="consentPhoto"
                      checked={formData.consentPhoto || false}
                      onCheckedChange={(checked) => updateField("consentPhoto", checked)}
                      className="mt-1"
                    />
                    <Label htmlFor="consentPhoto" className="text-sm text-green-700">
                      Client consents to photo being taken and stored (optional)
                    </Label>
                  </div>
                  
                  <div className="flex items-start space-x-2">
                    <Checkbox 
                      id="consentContact"
                      checked={formData.consentContact || false}
                      onCheckedChange={(checked) => updateField("consentContact", checked)}
                      className="mt-1"
                    />
                    <Label htmlFor="consentContact" className="text-sm text-green-700">
                      Client consents to being contacted for follow-up support (optional)
                    </Label>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div>
              <Label className="text-sm font-medium text-gray-700">Consent method *</Label>
              <Select value={formData.consentMethod || ""} onValueChange={(value) => updateField("consentMethod", value)}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="How was consent obtained?" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="verbal">Verbal consent</SelectItem>
                  <SelectItem value="written">Written consent</SelectItem>
                  <SelectItem value="digital">Digital signature</SelectItem>
                  <SelectItem value="guardian">Guardian consent (if minor)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="additionalNotes" className="text-sm font-medium text-gray-700">Additional notes</Label>
              <Textarea
                id="additionalNotes"
                value={formData.additionalNotes || ""}
                onChange={(e) => updateField("additionalNotes", e.target.value)}
                placeholder="Any additional relevant information or observations..."
                rows={3}
                className="mt-1"
              />
            </div>

            <Card className="bg-blue-50 border border-blue-200">
              <CardContent className="pt-4">
                <div className="flex items-center mb-2">
                  <Info className="text-blue-600 mr-2" size={16} />
                  <h4 className="font-medium text-blue-800">Data Retention Policy</h4>
                </div>
                <p className="text-sm text-blue-700">
                  This data will be retained for the purpose of ongoing support and may be shared with other authorized support organizations. 
                  The client has the right to request access, correction, or deletion of their data at any time.
                </p>
              </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  switch (currentStep) {
    case 1:
      return renderStep1();
    case 2:
      return renderStep2();
    case 3:
      return renderStep3();
    case 4:
      return renderStep4();
    default:
      return null;
  }
}

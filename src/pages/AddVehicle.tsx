import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { ChevronLeft, Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useToast } from "@/hooks/use-toast";

const AddVehicle = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    makeId: "",
    modelId: "",
    yearId: "",
    trimId: "",
    nickname: "",
    mileage: "",
    isPrimary: false,
  });

  // Queries for each step
  const { data: makes, isLoading: makesLoading } = trpc.vehicle.getMakes.useQuery();
  const { data: models, isLoading: modelsLoading } = trpc.vehicle.getModels.useQuery(
    { makeId: formData.makeId },
    { enabled: !!formData.makeId }
  );
  const { data: years, isLoading: yearsLoading } = trpc.vehicle.getYears.useQuery(
    { modelId: formData.modelId },
    { enabled: !!formData.modelId }
  );
  const { data: trims, isLoading: trimsLoading } = trpc.vehicle.getTrims.useQuery(
    { yearId: formData.yearId },
    { enabled: !!formData.yearId }
  );

  const addVehicleMutation = trpc.vehicle.addToGarage.useMutation({
    onSuccess: () => {
      toast({
        title: "Vehicle added!",
        description: "Your vehicle has been added to your garage.",
      });
      navigate("/garage");
    },
    onError: (error) => {
      toast({
        title: "Failed to add vehicle",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const progress = (step / 5) * 100;

  const handleNext = () => {
    if (step < 5) {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleSubmit = () => {
    addVehicleMutation.mutate({
      trimId: formData.trimId,
      nickname: formData.nickname || undefined,
      mileage: formData.mileage ? parseInt(formData.mileage) : undefined,
      isPrimary: formData.isPrimary,
    });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 py-8">
        <div className="container max-w-3xl">
          {/* Progress */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-sm font-medium text-muted-foreground">
                Step {step} of 5
              </h2>
              <span className="text-sm font-medium text-muted-foreground">
                {Math.round(progress)}%
              </span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>

          <Card>
            <CardHeader>
              <CardTitle>
                {step === 1 && "What's your vehicle make?"}
                {step === 2 && "Which model?"}
                {step === 3 && "What year?"}
                {step === 4 && "Select your trim level"}
                {step === 5 && "Almost done! Add some details"}
              </CardTitle>
              <CardDescription>
                {step === 1 && "Select your vehicle's manufacturer"}
                {step === 2 && "Choose the model of your vehicle"}
                {step === 3 && "Select the year of manufacture"}
                {step === 4 && "Pick the trim that matches your vehicle"}
                {step === 5 && "Optional: Add a nickname and mileage"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {/* Step 1: Make */}
              {step === 1 && (
                <>
                  {makesLoading ? (
                    <div className="flex justify-center py-12">
                      <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      {makes?.map((make) => (
                        <button
                          key={make.id}
                          onClick={() => {
                            setFormData({ ...formData, makeId: make.id });
                            handleNext();
                          }}
                          className="border rounded-lg p-6 hover:border-primary hover:bg-accent transition-all text-center"
                        >
                          <div className="text-4xl mb-2">🚗</div>
                          <p className="font-medium">{make.name}</p>
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}

              {/* Step 2: Model */}
              {step === 2 && formData.makeId && (
                <>
                  {modelsLoading ? (
                    <div className="flex justify-center py-12">
                      <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {models?.map((model) => (
                        <button
                          key={model.id}
                          onClick={() => {
                            setFormData({ ...formData, modelId: model.id });
                            handleNext();
                          }}
                          className="w-full border rounded-lg p-4 hover:border-primary hover:bg-accent transition-all text-left font-medium"
                        >
                          {model.name}
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}

              {/* Step 3: Year */}
              {step === 3 && (
                <>
                  {yearsLoading ? (
                    <div className="flex justify-center py-12">
                      <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 md:grid-cols-5 gap-4">
                      {years?.map((year) => (
                        <button
                          key={year.id}
                          onClick={() => {
                            setFormData({ ...formData, yearId: year.id });
                            handleNext();
                          }}
                          className="border rounded-lg p-4 hover:border-primary hover:bg-accent transition-all font-medium"
                        >
                          {year.year}
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}

              {/* Step 4: Trim */}
              {step === 4 && (
                <>
                  {trimsLoading ? (
                    <div className="flex justify-center py-12">
                      <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                    </div>
                  ) : (
                    <RadioGroup
                      onValueChange={(value) => {
                        setFormData({ ...formData, trimId: value });
                      }}
                      className="space-y-3"
                    >
                      {trims?.map((trim) => (
                        <div key={trim.id} className="border rounded-lg p-4">
                          <div className="flex items-start gap-3">
                            <RadioGroupItem value={trim.id} id={trim.id} className="mt-1" />
                            <Label htmlFor={trim.id} className="flex-1 cursor-pointer">
                              <div className="font-semibold mb-1">{trim.name}</div>
                              <div className="text-sm text-muted-foreground space-y-1">
                                {trim.engine && <p>Engine: {trim.engine}</p>}
                                {trim.transmission && <p>Transmission: {trim.transmission}</p>}
                                {trim.drivetrain && <p>Drivetrain: {trim.drivetrain}</p>}
                              </div>
                            </Label>
                          </div>
                        </div>
                      ))}
                    </RadioGroup>
                  )}
                </>
              )}

              {/* Step 5: Details */}
              {step === 5 && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="nickname">Nickname (Optional)</Label>
                    <Input
                      id="nickname"
                      placeholder="e.g., My Daily Driver"
                      value={formData.nickname}
                      onChange={(e) => setFormData({ ...formData, nickname: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="mileage">Current Mileage (Optional)</Label>
                    <Input
                      id="mileage"
                      type="number"
                      placeholder="e.g., 45230"
                      value={formData.mileage}
                      onChange={(e) => setFormData({ ...formData, mileage: e.target.value })}
                    />
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="primary"
                      checked={formData.isPrimary}
                      onCheckedChange={(checked) =>
                        setFormData({ ...formData, isPrimary: checked as boolean })
                      }
                    />
                    <Label htmlFor="primary" className="cursor-pointer">
                      Make this my primary vehicle
                    </Label>
                  </div>
                </div>
              )}

              {/* Navigation */}
              <div className="flex gap-3 mt-6">
                {step > 1 && (
                  <Button variant="outline" onClick={handleBack}>
                    <ChevronLeft className="mr-2 h-4 w-4" />
                    Back
                  </Button>
                )}
                {step < 5 && step !== 1 && step !== 2 && step !== 3 && (
                  <Button onClick={handleNext} disabled={!formData.trimId} className="ml-auto">
                    Continue
                  </Button>
                )}
                {step === 5 && (
                  <Button 
                    onClick={handleSubmit} 
                    disabled={addVehicleMutation.isPending}
                    className="ml-auto"
                  >
                    {addVehicleMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Add to Garage
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default AddVehicle;

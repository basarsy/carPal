import { Link } from "react-router-dom";
import { Plus, Car, Edit, Trash2, Loader2 } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";

const Garage = () => {
  // Fetch user's vehicles from the API
  const { data: vehicles, isLoading, error } = trpc.vehicle.getGarage.useQuery();
  
  const hasVehicles = vehicles && vehicles.length > 0;

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 py-8">
        <div className="container">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold mb-2">My Garage</h1>
              <p className="text-muted-foreground">Manage your vehicles</p>
            </div>
            <Button asChild>
              <Link to="/garage/add">
                <Plus className="mr-2 h-4 w-4" />
                Add Vehicle
              </Link>
            </Button>
          </div>

          {/* Loading State */}
          {isLoading && (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className="text-center py-12">
              <p className="text-destructive mb-2">Failed to load vehicles</p>
              <p className="text-sm text-muted-foreground">{error.message}</p>
            </div>
          )}

          {/* Empty State */}
          {!isLoading && !error && !hasVehicles && (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="h-24 w-24 rounded-full bg-muted flex items-center justify-center mb-6">
                <Car className="h-12 w-12 text-muted-foreground" />
              </div>
              <h2 className="text-2xl font-bold mb-2">Your garage is empty</h2>
              <p className="text-muted-foreground mb-6 max-w-md">
                Add your first vehicle to get started with personalized maintenance guides
              </p>
              <Button size="lg" asChild>
                <Link to="/garage/add">
                  <Plus className="mr-2 h-5 w-5" />
                  Add Vehicle
                </Link>
              </Button>
            </div>
          )}

          {/* Vehicle List */}
          {!isLoading && !error && hasVehicles && (
            <div className="grid md:grid-cols-2 gap-6">
              {vehicles.map((vehicle) => (
                <Card key={vehicle.id} className="hover:shadow-lg transition-all">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="text-xl font-bold">
                            {vehicle.trim.year.year} {vehicle.trim.year.model.make.name}{" "}
                            {vehicle.trim.year.model.name} {vehicle.trim.name}
                          </h3>
                          {vehicle.isPrimary && (
                            <Badge className="bg-primary text-primary-foreground">Primary</Badge>
                          )}
                        </div>
                        {vehicle.nickname && (
                          <p className="text-sm text-muted-foreground mb-2">"{vehicle.nickname}"</p>
                        )}
                        {vehicle.mileage && (
                          <p className="text-sm text-muted-foreground">{vehicle.mileage.toLocaleString()} miles</p>
                        )}
                      </div>
                      <div className="h-16 w-16 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <Car className="h-8 w-8 text-primary" />
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" className="flex-1">
                        <Edit className="mr-2 h-4 w-4" />
                        Edit
                      </Button>
                      <Button variant="outline" size="sm" className="flex-1">
                        <Trash2 className="mr-2 h-4 w-4" />
                        Remove
                      </Button>
                    </div>
                    <Button variant="secondary" className="w-full mt-2" asChild>
                      <Link to="/tasks">View Compatible Tasks</Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Garage;

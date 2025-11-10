import { Link } from "react-router-dom";
import { Plus, List, Search, Car, Loader2 } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { TaskCard } from "@/components/TaskCard";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/hooks/useAuth";

const Dashboard = () => {
  const { user } = useAuth();
  const { data: tasks, isLoading: tasksLoading } = trpc.task.getAll.useQuery();
  const { data: vehicles, isLoading: vehiclesLoading } = trpc.vehicle.getGarage.useQuery();

  const recentTasks = tasks?.slice(0, 3) || [];
  const recommendedTasks = tasks?.slice(0, 3) || [];
  const primaryVehicle = vehicles?.find((v) => v.isPrimary) || vehicles?.[0];

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 py-8">
        <div className="container">
          {/* Welcome Section */}
          <div className="mb-8">
            <h1 className="text-3xl md:text-4xl font-bold mb-2">
              Welcome back{user ? `, ${user.name}` : ''}!
            </h1>
            {vehiclesLoading ? (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Loading vehicle...</span>
              </div>
            ) : primaryVehicle ? (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Car className="h-5 w-5" />
                <span>
                  {primaryVehicle.trim.year.year} {primaryVehicle.trim.year.model.make.name}{" "}
                  {primaryVehicle.trim.year.model.name} {primaryVehicle.trim.name}
                </span>
                <Button variant="link" size="sm" className="h-auto p-0 text-primary" asChild>
                  <Link to="/garage">Manage garage</Link>
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-muted-foreground">
                <span>No vehicles in your garage</span>
                <Button variant="link" size="sm" className="h-auto p-0 text-primary" asChild>
                  <Link to="/garage/add">Add a vehicle</Link>
                </Button>
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="grid md:grid-cols-3 gap-6 mb-12">
            <Card className="hover:shadow-lg transition-all cursor-pointer group border-primary/20 hover:border-primary/40">
              <CardHeader>
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                  <Plus className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>Add Vehicle</CardTitle>
                <CardDescription>
                  Add another vehicle to your garage
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button asChild className="w-full">
                  <Link to="/garage/add">Add Now</Link>
                </Button>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-all cursor-pointer group border-secondary/20 hover:border-secondary/40">
              <CardHeader>
                <div className="h-12 w-12 rounded-lg bg-secondary/10 flex items-center justify-center mb-4 group-hover:bg-secondary/20 transition-colors">
                  <List className="h-6 w-6 text-secondary" />
                </div>
                <CardTitle>Browse Tasks</CardTitle>
                <CardDescription>
                  Explore all maintenance tasks
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button asChild variant="secondary" className="w-full">
                  <Link to="/tasks">Browse</Link>
                </Button>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-all cursor-pointer group">
              <CardHeader>
                <div className="h-12 w-12 rounded-lg bg-accent flex items-center justify-center mb-4 group-hover:bg-accent/80 transition-colors">
                  <Search className="h-6 w-6 text-foreground" />
                </div>
                <CardTitle>Search Guides</CardTitle>
                <CardDescription>
                  Find specific maintenance guides
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button asChild variant="outline" className="w-full">
                  <Link to="/search">Search</Link>
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Recently Viewed Tasks */}
          <section className="mb-12">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold">Popular Tasks</h2>
                <p className="text-muted-foreground">Get started with these guides</p>
              </div>
            </div>
            {tasksLoading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : recentTasks.length > 0 ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {recentTasks.map((task) => (
                  <TaskCard key={task.id} task={task} isCompatible={true} />
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="py-12 text-center text-muted-foreground">
                  No tasks available yet.
                </CardContent>
              </Card>
            )}
          </section>

          {/* Recommended Section */}
          <section>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold">
                  {primaryVehicle
                    ? `Recommended for Your ${primaryVehicle.trim.year.model.make.name} ${primaryVehicle.trim.year.model.name}`
                    : "Recommended Tasks"}
                </h2>
                <p className="text-muted-foreground">Popular maintenance guides</p>
              </div>
              <Button variant="outline" asChild className="hidden sm:flex">
                <Link to="/tasks">View All</Link>
              </Button>
            </div>
            {tasksLoading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : recommendedTasks.length > 0 ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {recommendedTasks.map((task) => (
                  <TaskCard key={task.id} task={task} isCompatible={true} />
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="py-12 text-center text-muted-foreground">
                  No tasks available yet.
                </CardContent>
              </Card>
            )}
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Dashboard;


import { Link } from "react-router-dom";
import { Search, Plus, List, CheckCircle, Clock, Wrench, ChevronRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { TaskCard } from "@/components/TaskCard";
import { trpc } from "@/lib/trpc";
import heroImage from "@/assets/hero-image.jpg";

const Landing = () => {
  const { data: tasks, isLoading } = trpc.task.getAll.useQuery();
  const popularTasks = tasks?.slice(0, 3) || [];

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative py-20 lg:py-32 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-secondary/10" />
          <div className="container relative z-10">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-6">
                  Master Your Car Maintenance
                </h1>
                <p className="text-xl text-muted-foreground mb-8">
                  Step-by-step guides, exact parts, and video tutorials - all for your specific vehicle
                </p>
                <div className="flex flex-col sm:flex-row gap-3 mb-8">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input 
                      placeholder="Search for a task or your vehicle..." 
                      className="pl-10 h-12"
                    />
                  </div>
                  <Button size="lg" asChild>
                    <Link to="/search">Search</Link>
                  </Button>
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                  <Button size="lg" asChild>
                    <Link to="/register">Get Started Free</Link>
                  </Button>
                  <Button size="lg" variant="outline" asChild>
                    <Link to="/tasks">Browse Tasks</Link>
                  </Button>
                </div>
              </div>
              <div className="relative">
                <div className="aspect-video rounded-xl overflow-hidden shadow-2xl">
                  <img 
                    src={heroImage} 
                    alt="Person confidently working on car maintenance"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section className="py-20 bg-muted/30">
          <div className="container">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">How It Works</h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Get started with CarPal in three simple steps
              </p>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <Plus className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">1. Add Your Vehicle</h3>
                <p className="text-muted-foreground">
                  Tell us your car's make, model, year, and trim to get personalized recommendations
                </p>
              </div>
              <div className="text-center">
                <div className="h-16 w-16 rounded-full bg-secondary/10 flex items-center justify-center mx-auto mb-4">
                  <List className="h-8 w-8 text-secondary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">2. Choose a Task</h3>
                <p className="text-muted-foreground">
                  Browse our comprehensive library of maintenance tasks compatible with your vehicle
                </p>
              </div>
              <div className="text-center">
                <div className="h-16 w-16 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="h-8 w-8 text-success" />
                </div>
                <h3 className="text-xl font-semibold mb-2">3. Follow the Guide</h3>
                <p className="text-muted-foreground">
                  Get step-by-step instructions, parts lists, tool requirements, and video tutorials
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Popular Tasks Section */}
        <section className="py-20">
          <div className="container">
            <div className="flex items-center justify-between mb-12">
              <div>
                <h2 className="text-3xl md:text-4xl font-bold mb-2">Popular Tasks</h2>
                <p className="text-muted-foreground">Start with these commonly performed maintenance tasks</p>
              </div>
              <Button variant="outline" asChild className="hidden sm:flex">
                <Link to="/tasks">
                  View All Tasks
                  <ChevronRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
            {isLoading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : (
              <>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {popularTasks.map((task) => (
                    <TaskCard key={task.id} task={task} />
                  ))}
                </div>
                <div className="mt-8 text-center sm:hidden">
                  <Button variant="outline" asChild>
                    <Link to="/tasks">View All Tasks</Link>
                  </Button>
                </div>
              </>
            )}
          </div>
        </section>

        {/* Featured Vehicles Section */}
        <section className="py-20 bg-muted/30">
          <div className="container">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">We Support These Popular Models and More</h2>
              <p className="text-muted-foreground">Compatible with hundreds of makes and models</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
              {["Honda", "Toyota", "Ford", "Chevrolet", "Nissan", "Subaru"].map((brand) => (
                <div key={brand} className="bg-background rounded-lg p-6 text-center shadow-sm hover:shadow-md transition-shadow">
                  <div className="text-4xl mb-2">🚗</div>
                  <p className="font-medium">{brand}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20">
          <div className="container">
            <div className="bg-gradient-to-br from-primary to-primary/80 rounded-2xl p-12 text-center text-primary-foreground">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Ready to Save Hundreds on Car Maintenance?
              </h2>
              <p className="text-lg mb-8 opacity-90 max-w-2xl mx-auto">
                Join thousands of DIY car owners who are maintaining their vehicles with confidence
              </p>
              <Button size="lg" variant="secondary" asChild>
                <Link to="/register">Create Free Account</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Landing;

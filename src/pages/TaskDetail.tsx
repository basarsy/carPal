import { useParams, Link } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Clock, Wrench, CheckCircle, AlertTriangle, ChevronRight, Heart, Share2, Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/hooks/useAuth";

const difficultyColors = {
  EASY: "bg-success text-success-foreground",
  MEDIUM: "bg-warning text-warning-foreground",
  HARD: "bg-secondary text-secondary-foreground",
  PROFESSIONAL: "bg-destructive text-destructive-foreground",
};

const TaskDetail = () => {
  const { slug } = useParams();
  const { isAuthenticated } = useAuth();
  const { data: task, isLoading, error } = trpc.task.getBySlug.useQuery({ slug: slug || "" });
  const { data: vehicles } = trpc.vehicle.getGarage.useQuery(undefined, { enabled: isAuthenticated });
  
  const primaryVehicle = vehicles?.find((v) => v.isPrimary) || vehicles?.[0];

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !task) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-2">Task not found</h2>
            <p className="text-muted-foreground mb-4">The task you're looking for doesn't exist.</p>
            <Button asChild>
              <Link to="/tasks">Browse Tasks</Link>
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 py-8">
        <div className="container max-w-5xl">
          {/* Breadcrumbs */}
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
            <Link to="/" className="hover:text-primary">Home</Link>
            <ChevronRight className="h-4 w-4" />
            <Link to="/tasks" className="hover:text-primary">Tasks</Link>
            <ChevronRight className="h-4 w-4" />
            <span className="text-foreground">{task.title}</span>
          </div>

          {/* Hero Section */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold mb-4">{task.title}</h1>
            <div className="flex flex-wrap items-center gap-4 mb-6">
              <Badge className={difficultyColors[task.difficulty]}>{task.difficulty}</Badge>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Clock className="h-4 w-4" />
                <span>{task.estimatedTime} minutes</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Wrench className="h-4 w-4" />
                <span>{task.parts?.length || 0} parts required</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Wrench className="h-4 w-4" />
                <span>{task.tools?.length || 0} tools required</span>
              </div>
            </div>
            {primaryVehicle && (
              <div className="flex items-center gap-2 mb-6">
                <CheckCircle className="h-5 w-5 text-success" />
                <span className="text-success font-medium">
                  Compatible with your {primaryVehicle.trim.year.year}{" "}
                  {primaryVehicle.trim.year.model.make.name}{" "}
                  {primaryVehicle.trim.year.model.name}
                </span>
              </div>
            )}
            <div className="flex gap-3">
              <Button size="lg">Start Task</Button>
              <Button size="lg" variant="outline">
                <Heart className="h-4 w-4 mr-2" />
                Save
              </Button>
              <Button size="lg" variant="outline">
                <Share2 className="h-4 w-4 mr-2" />
                Share
              </Button>
            </div>
          </div>

          {/* Safety Warning */}
          {task.safetyWarning && (
            <Alert className="mb-8 border-warning bg-warning/10">
              <AlertTriangle className="h-5 w-5 text-warning" />
              <AlertDescription className="ml-2">
                <span className="font-semibold">Safety Warning: </span>
                {task.safetyWarning}
              </AlertDescription>
            </Alert>
          )}

          {/* Tabs */}
          <Tabs defaultValue="overview" className="mb-12">
            <TabsList className="grid w-full grid-cols-3 lg:grid-cols-5">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="parts">Parts</TabsTrigger>
              <TabsTrigger value="tools">Tools</TabsTrigger>
              <TabsTrigger value="guide">Step-by-Step</TabsTrigger>
              <TabsTrigger value="videos">Videos</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              <Card>
                <CardContent className="pt-6">
                  <h3 className="text-xl font-semibold mb-4">What You'll Learn</h3>
                  <p className="text-muted-foreground leading-relaxed">{task.overview}</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <h3 className="text-xl font-semibold mb-4">When to Do This</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    This maintenance task should be performed regularly according to your vehicle's maintenance schedule.
                  </p>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="parts">
              <Card>
                <CardContent className="pt-6">
                  <h3 className="text-xl font-semibold mb-6">Parts Needed</h3>
                  {task.parts && task.parts.length > 0 ? (
                    <div className="space-y-4">
                      {task.parts.map((taskPart) => (
                        <div key={taskPart.id} className="border rounded-lg p-4">
                          <div className="flex items-start justify-between">
                            <div>
                              <h4 className="font-semibold mb-1">{taskPart.part.name}</h4>
                              <p className="text-sm text-muted-foreground mb-2">{taskPart.part.description}</p>
                              <p className="text-sm text-muted-foreground mb-2">Quantity: {taskPart.quantity}</p>
                              <Badge variant={taskPart.required ? "secondary" : "outline"}>
                                {taskPart.required ? "Required" : "Optional"}
                              </Badge>
                            </div>
                          </div>
                          {taskPart.part.brands && taskPart.part.brands.length > 0 && (
                            <div className="mt-4 space-y-2">
                              <p className="text-sm font-medium">Available brands:</p>
                              <div className="space-y-2">
                                {taskPart.part.brands.map((brand) => (
                                  <div key={brand.id} className="flex items-center justify-between">
                                    <div>
                                      <p className="text-sm font-medium">{brand.name}</p>
                                      <p className="text-sm text-muted-foreground">{brand.partNumber}</p>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted-foreground">No parts information available.</p>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="tools">
              <Card>
                <CardContent className="pt-6">
                  <h3 className="text-xl font-semibold mb-6">Tools Needed</h3>
                  {task.tools && task.tools.length > 0 ? (
                    <div className="grid gap-4">
                      {task.tools.map((taskTool) => (
                        <div key={taskTool.id} className="border rounded-lg p-4">
                          <div className="flex items-start justify-between">
                            <div>
                              <h4 className="font-semibold mb-1">{taskTool.tool.name}</h4>
                              <p className="text-sm text-muted-foreground mb-2">{taskTool.tool.description}</p>
                              <Badge variant={taskTool.required ? "secondary" : "outline"}>
                                {taskTool.required ? "Essential" : "Optional"}
                              </Badge>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted-foreground">No tools information available.</p>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="guide">
              {task.steps && task.steps.length > 0 ? (
                <div className="space-y-6">
                  {task.steps.map((step) => (
                    <Card key={step.stepNumber}>
                      <CardContent className="pt-6">
                        <div className="flex gap-4">
                          <div className="flex-shrink-0 h-10 w-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                            {step.stepNumber}
                          </div>
                          <div className="flex-1">
                            <h3 className="text-lg font-semibold mb-2">{step.title}</h3>
                            <p className="text-muted-foreground mb-4">{step.description}</p>
                            {step.warning && (
                              <Alert className="border-warning bg-warning/10">
                                <AlertTriangle className="h-4 w-4 text-warning" />
                                <AlertDescription className="ml-2 text-sm">
                                  <span className="font-semibold">Warning: </span>
                                  {step.warning}
                                </AlertDescription>
                              </Alert>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="pt-6">
                    <p className="text-muted-foreground">No step-by-step guide available yet.</p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="videos">
              <Card>
                <CardContent className="pt-6">
                  <h3 className="text-xl font-semibold mb-6">Video Tutorials</h3>
                  {task.videos && task.videos.length > 0 ? (
                    <div className="grid md:grid-cols-2 gap-6">
                      {task.videos.map((taskVideo) => (
                        <div key={taskVideo.id} className="border rounded-lg overflow-hidden">
                          <div className="aspect-video bg-muted flex items-center justify-center">
                            <a
                              href={taskVideo.video.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-center hover:opacity-80 transition"
                            >
                              <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-2">
                                <svg className="h-8 w-8 text-primary" fill="currentColor" viewBox="0 0 24 24">
                                  <path d="M8 5v14l11-7z" />
                                </svg>
                              </div>
                              <p className="text-sm text-muted-foreground">Watch on YouTube</p>
                            </a>
                          </div>
                          <div className="p-4">
                            <h4 className="font-medium mb-1">{taskVideo.video.title}</h4>
                            <p className="text-sm text-muted-foreground">{taskVideo.video.channelName}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted-foreground">No video tutorials available yet.</p>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default TaskDetail;

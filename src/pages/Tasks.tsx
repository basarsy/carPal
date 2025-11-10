import { useState, useMemo } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { TaskCard } from "@/components/TaskCard";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Filter, Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";

const Tasks = () => {
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const { data: tasks, isLoading, error } = trpc.task.getAll.useQuery();
  
  // Filter states
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedDifficulties, setSelectedDifficulties] = useState<string[]>([]);
  const [selectedTimeRanges, setSelectedTimeRanges] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<string>("popular");

  // Toggle filter selection
  const toggleCategory = (category: string) => {
    setSelectedCategories((prev) =>
      prev.includes(category) ? prev.filter((c) => c !== category) : [...prev, category]
    );
  };

  const toggleDifficulty = (difficulty: string) => {
    setSelectedDifficulties((prev) =>
      prev.includes(difficulty) ? prev.filter((d) => d !== difficulty) : [...prev, difficulty]
    );
  };

  const toggleTimeRange = (range: string) => {
    setSelectedTimeRanges((prev) =>
      prev.includes(range) ? prev.filter((r) => r !== range) : [...prev, range]
    );
  };

  const clearAllFilters = () => {
    setSelectedCategories([]);
    setSelectedDifficulties([]);
    setSelectedTimeRanges([]);
  };

  // Filter and sort tasks
  const filteredAndSortedTasks = useMemo(() => {
    if (!tasks) return [];

    let filtered = [...tasks];

    // Apply category filter
    if (selectedCategories.length > 0) {
      filtered = filtered.filter((task) =>
        selectedCategories.includes(task.category.name)
      );
    }

    // Apply difficulty filter
    if (selectedDifficulties.length > 0) {
      filtered = filtered.filter((task) =>
        selectedDifficulties.map(d => d.toUpperCase()).includes(task.difficulty)
      );
    }

    // Apply time range filter
    if (selectedTimeRanges.length > 0) {
      filtered = filtered.filter((task) => {
        const time = task.estimatedTime;
        return selectedTimeRanges.some((range) => {
          if (range === "0-30 min") return time <= 30;
          if (range === "30-60 min") return time > 30 && time <= 60;
          if (range === "1-2 hours") return time > 60 && time <= 120;
          if (range === "2+ hours") return time > 120;
          return false;
        });
      });
    }

    // Apply sorting
    const sorted = [...filtered];
    switch (sortBy) {
      case "az":
        sorted.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case "difficulty":
        const difficultyOrder = { EASY: 1, MEDIUM: 2, HARD: 3, PROFESSIONAL: 4 };
        sorted.sort((a, b) => difficultyOrder[a.difficulty] - difficultyOrder[b.difficulty]);
        break;
      case "time":
        sorted.sort((a, b) => a.estimatedTime - b.estimatedTime);
        break;
      default:
        // "popular" - keep original order
        break;
    }

    return sorted;
  }, [tasks, selectedCategories, selectedDifficulties, selectedTimeRanges, sortBy]);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 py-8">
        <div className="container">
          <div className="mb-8">
            <h1 className="text-3xl md:text-4xl font-bold mb-2">Maintenance Tasks</h1>
            <p className="text-muted-foreground">Browse all available maintenance guides</p>
          </div>

          <div className="flex gap-6">
            {/* Filters Sidebar - Desktop */}
            <aside className="hidden lg:block w-64 flex-shrink-0">
              <div className="sticky top-24">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold">Filters</h3>
                  <Button 
                    variant="link" 
                    size="sm" 
                    className="h-auto p-0"
                    onClick={clearAllFilters}
                  >
                    Clear All
                  </Button>
                </div>

                <div className="space-y-6">
                  {/* Category Filter */}
                  <div>
                    <h4 className="font-medium mb-3">Category</h4>
                    <div className="space-y-2">
                      {["Engine", "Brakes", "Electrical", "Tires", "HVAC", "Fluids"].map((category) => (
                        <div key={category} className="flex items-center space-x-2">
                          <Checkbox 
                            id={`cat-${category}`}
                            checked={selectedCategories.includes(category)}
                            onCheckedChange={() => toggleCategory(category)}
                          />
                          <Label htmlFor={`cat-${category}`} className="cursor-pointer">
                            {category}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Difficulty Filter */}
                  <div>
                    <h4 className="font-medium mb-3">Difficulty</h4>
                    <div className="space-y-2">
                      {["Easy", "Medium", "Hard", "Professional"].map((difficulty) => (
                        <div key={difficulty} className="flex items-center space-x-2">
                          <Checkbox 
                            id={`diff-${difficulty}`}
                            checked={selectedDifficulties.includes(difficulty)}
                            onCheckedChange={() => toggleDifficulty(difficulty)}
                          />
                          <Label htmlFor={`diff-${difficulty}`} className="cursor-pointer">
                            {difficulty}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Time Estimate Filter */}
                  <div>
                    <h4 className="font-medium mb-3">Time Estimate</h4>
                    <div className="space-y-2">
                      {["0-30 min", "30-60 min", "1-2 hours", "2+ hours"].map((time) => (
                        <div key={time} className="flex items-center space-x-2">
                          <Checkbox 
                            id={`time-${time}`}
                            checked={selectedTimeRanges.includes(time)}
                            onCheckedChange={() => toggleTimeRange(time)}
                          />
                          <Label htmlFor={`time-${time}`} className="cursor-pointer">
                            {time}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1">
              {/* Controls Bar */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                  <p className="text-sm text-muted-foreground">Showing {filteredAndSortedTasks.length} tasks</p>
                  
                  {/* Mobile Filter Button */}
                  <Sheet>
                    <SheetTrigger asChild className="lg:hidden">
                      <Button variant="outline" size="sm">
                        <Filter className="h-4 w-4 mr-2" />
                        Filters
                      </Button>
                    </SheetTrigger>
                    <SheetContent side="left">
                      <SheetHeader>
                        <SheetTitle>Filters</SheetTitle>
                      </SheetHeader>
                      <div className="mt-6 space-y-6">
                        <div>
                          <h4 className="font-medium mb-3">Category</h4>
                          <div className="space-y-2">
                            {["Engine", "Brakes", "Electrical", "Tires", "HVAC", "Fluids"].map((category) => (
                              <div key={category} className="flex items-center space-x-2">
                                <Checkbox 
                                  id={`mobile-cat-${category}`}
                                  checked={selectedCategories.includes(category)}
                                  onCheckedChange={() => toggleCategory(category)}
                                />
                                <Label htmlFor={`mobile-cat-${category}`} className="cursor-pointer">
                                  {category}
                                </Label>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div>
                          <h4 className="font-medium mb-3">Difficulty</h4>
                          <div className="space-y-2">
                            {["Easy", "Medium", "Hard", "Professional"].map((difficulty) => (
                              <div key={difficulty} className="flex items-center space-x-2">
                                <Checkbox 
                                  id={`mobile-diff-${difficulty}`}
                                  checked={selectedDifficulties.includes(difficulty)}
                                  onCheckedChange={() => toggleDifficulty(difficulty)}
                                />
                                <Label htmlFor={`mobile-diff-${difficulty}`} className="cursor-pointer">
                                  {difficulty}
                                </Label>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div>
                          <h4 className="font-medium mb-3">Time Estimate</h4>
                          <div className="space-y-2">
                            {["0-30 min", "30-60 min", "1-2 hours", "2+ hours"].map((time) => (
                              <div key={time} className="flex items-center space-x-2">
                                <Checkbox 
                                  id={`mobile-time-${time}`}
                                  checked={selectedTimeRanges.includes(time)}
                                  onCheckedChange={() => toggleTimeRange(time)}
                                />
                                <Label htmlFor={`mobile-time-${time}`} className="cursor-pointer">
                                  {time}
                                </Label>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </SheetContent>
                  </Sheet>
                </div>

                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="popular">Most Popular</SelectItem>
                    <SelectItem value="az">A-Z</SelectItem>
                    <SelectItem value="difficulty">Difficulty</SelectItem>
                    <SelectItem value="time">Time</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Loading State */}
              {isLoading && (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
              )}

              {/* Error State */}
              {error && (
                <div className="text-center py-12">
                  <p className="text-destructive mb-2">Failed to load tasks</p>
                  <p className="text-sm text-muted-foreground">{error.message}</p>
                </div>
              )}

              {/* Task Grid */}
              {!isLoading && !error && (
                <div className="grid md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                  {filteredAndSortedTasks.map((task) => (
                    <TaskCard key={task.id} task={task} isCompatible={true} />
                  ))}
                </div>
              )}

              {/* Empty State */}
              {!isLoading && !error && filteredAndSortedTasks.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">
                    {(selectedCategories.length > 0 || selectedDifficulties.length > 0 || selectedTimeRanges.length > 0)
                      ? "No tasks match your filters"
                      : "No tasks found"}
                  </p>
                  {(selectedCategories.length > 0 || selectedDifficulties.length > 0 || selectedTimeRanges.length > 0) && (
                    <Button variant="outline" className="mt-4" onClick={clearAllFilters}>
                      Clear Filters
                    </Button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Tasks;

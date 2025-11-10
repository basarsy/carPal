import { useState } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { TaskCard } from "@/components/TaskCard";
import { Search as SearchIcon, Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";

const Search = () => {
  const [query, setQuery] = useState("");
  const [hasSearched, setHasSearched] = useState(false);
  const { data: tasks, isLoading } = trpc.task.getAll.useQuery();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setHasSearched(true);
  };

  const results = hasSearched && query && tasks
    ? tasks.filter((task) =>
        task.title.toLowerCase().includes(query.toLowerCase()) ||
        task.description.toLowerCase().includes(query.toLowerCase()) ||
        task.category.name.toLowerCase().includes(query.toLowerCase())
      )
    : [];

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 py-8">
        <div className="container max-w-4xl">
          {/* Search Header */}
          <div className="mb-8">
            <h1 className="text-3xl md:text-4xl font-bold mb-6">Search</h1>
            <form onSubmit={handleSearch} className="flex gap-3">
              <div className="relative flex-1">
                <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  placeholder="Search for tasks, parts, or tools..."
                  className="pl-10 h-12"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
              <Button type="submit" size="lg">
                Search
              </Button>
            </form>
          </div>

          {/* Results */}
          {hasSearched && (
            <div>
              {isLoading ? (
                <div className="flex justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
              ) : results.length > 0 ? (
                <>
                  <div className="mb-6">
                    <h2 className="text-xl font-semibold">
                      Found {results.length} result{results.length !== 1 ? 's' : ''} for "{query}"
                    </h2>
                  </div>
                  <div className="grid md:grid-cols-2 gap-6">
                    {results.map((task) => (
                      <TaskCard key={task.id} task={task} isCompatible={true} />
                    ))}
                  </div>
                </>
              ) : (
                <div className="text-center py-20">
                  <div className="h-24 w-24 rounded-full bg-muted flex items-center justify-center mx-auto mb-6">
                    <SearchIcon className="h-12 w-12 text-muted-foreground" />
                  </div>
                  <h2 className="text-2xl font-bold mb-2">No results found</h2>
                  <p className="text-muted-foreground mb-6">
                    We couldn't find any results for "{query}"
                  </p>
                  <div className="space-y-2 text-sm text-muted-foreground">
                    <p>Try:</p>
                    <ul className="space-y-1">
                      <li>• Checking your spelling</li>
                      <li>• Using different keywords</li>
                      <li>• Browsing all tasks instead</li>
                    </ul>
                  </div>
                  <Button className="mt-6" variant="outline" onClick={() => window.location.href = '/tasks'}>
                    Browse All Tasks
                  </Button>
                </div>
              )}
            </div>
          )}

          {/* Default State */}
          {!hasSearched && (
            <div className="text-center py-20">
              <div className="h-24 w-24 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
                <SearchIcon className="h-12 w-12 text-primary" />
              </div>
              <h2 className="text-2xl font-bold mb-2">Start your search</h2>
              <p className="text-muted-foreground">
                Search for maintenance tasks, parts, or tools
              </p>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Search;

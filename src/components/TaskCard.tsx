import { Link } from "react-router-dom";
import { Clock, Wrench, CheckCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
// Difficulty color mapping
const difficultyColors = {
  EASY: "bg-success text-success-foreground",
  MEDIUM: "bg-warning text-warning-foreground",
  HARD: "bg-secondary text-secondary-foreground",
  PROFESSIONAL: "bg-destructive text-destructive-foreground",
};

interface TaskCardProps {
  task: {
    id: string;
    slug: string;
    title: string;
    description: string;
    difficulty: "EASY" | "MEDIUM" | "HARD" | "PROFESSIONAL";
    estimatedTime: number;
    partsCount: number;
    category: string;
  };
  isCompatible?: boolean;
}

export const TaskCard = ({ task, isCompatible = true }: TaskCardProps) => {
  return (
    <Link to={`/tasks/${task.slug}`}>
      <Card className="h-full hover:shadow-lg transition-all duration-300 cursor-pointer group">
        <CardHeader>
          <div className="flex items-start justify-between gap-2 mb-2">
            <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
              <Wrench className="h-6 w-6 text-primary" />
            </div>
            <Badge className={difficultyColors[task.difficulty]}>
              {task.difficulty}
            </Badge>
          </div>
          <CardTitle className="text-lg group-hover:text-primary transition-colors">
            {task.title}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
            {task.description}
          </p>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              <span>{task.estimatedTime} min</span>
            </div>
            <div className="flex items-center gap-1">
              <Wrench className="h-4 w-4" />
              <span>{task.partsCount} parts</span>
            </div>
          </div>
          {isCompatible && (
            <div className="flex items-center gap-1 mt-3 text-sm text-success">
              <CheckCircle className="h-4 w-4" />
              <span>Compatible</span>
            </div>
          )}
        </CardContent>
      </Card>
    </Link>
  );
};

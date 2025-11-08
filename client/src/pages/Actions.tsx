import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useState } from "react";
import { Clock, TrendingUp } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const categoryColors = {
  emotion: "bg-chart-1/10 text-chart-1 border-chart-1/20",
  eco: "bg-chart-2/10 text-chart-2 border-chart-2/20",
  combined: "bg-chart-3/10 text-chart-3 border-chart-3/20",
};

export default function Actions() {
  const [filter, setFilter] = useState<string>("all");
  const { toast } = useToast();

  const { data: actions = [], isLoading } = useQuery({
    queryKey: ["/api/actions"],
  });

  const startActionMutation = useMutation({
    mutationFn: async (actionId: string) => {
      return await apiRequest("POST", "/api/user-actions", { actionId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user-actions"] });
      toast({
        title: "Action started!",
        description: "Keep going, your biome is growing.",
      });
    },
  });

  const filteredActions = filter === "all"
    ? actions
    : actions.filter((action: any) => action.category === filter);

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl md:text-5xl font-handwritten text-foreground mb-2">
            Micro-Actions
          </h1>
          <p className="text-muted-foreground">
            Small steps that create meaningful change in your well-being
          </p>
        </motion.div>

        <div className="flex gap-2 mb-8 flex-wrap">
          <Button
            variant={filter === "all" ? "default" : "outline"}
            onClick={() => setFilter("all")}
            data-testid="button-filter-all"
          >
            All Actions
          </Button>
          <Button
            variant={filter === "emotion" ? "default" : "outline"}
            onClick={() => setFilter("emotion")}
            data-testid="button-filter-emotion"
          >
            Emotion
          </Button>
          <Button
            variant={filter === "eco" ? "default" : "outline"}
            onClick={() => setFilter("eco")}
            data-testid="button-filter-eco"
          >
            Eco
          </Button>
          <Button
            variant={filter === "combined" ? "default" : "outline"}
            onClick={() => setFilter("combined")}
            data-testid="button-filter-combined"
          >
            Combined
          </Button>
        </div>

        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} className="h-64 w-full" />
            ))}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredActions.map((action: any, index: number) => (
              <motion.div
                key={action.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className="hover-elevate h-full flex flex-col" data-testid={`card-action-${action.id}`}>
                  <CardHeader>
                    <div className="flex items-start justify-between mb-2">
                      <Badge
                        variant="outline"
                        className={categoryColors[action.category as keyof typeof categoryColors]}
                        data-testid={`badge-category-${action.id}`}
                      >
                        {action.category}
                      </Badge>
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <Clock className="w-3 h-3" />
                        <span className="text-xs" data-testid={`text-duration-${action.id}`}>
                          {action.duration} min
                        </span>
                      </div>
                    </div>
                    <CardTitle className="font-handwritten text-xl">{action.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="flex-1 flex flex-col">
                    <p className="text-sm text-muted-foreground mb-4">
                      {action.description}
                    </p>
                    <div className="flex items-center gap-2 mb-4 text-sm">
                      <TrendingUp className="w-4 h-4 text-primary" />
                      <span className="text-muted-foreground">+{action.growthValue} growth</span>
                    </div>
                    <div className="flex flex-wrap gap-1 mb-4">
                      {action.tags?.map((tag: string) => (
                        <Badge key={tag} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                    <Button
                      className="mt-auto w-full"
                      onClick={() => startActionMutation.mutate(action.id)}
                      disabled={startActionMutation.isPending}
                      data-testid={`button-start-${action.id}`}
                    >
                      {startActionMutation.isPending ? "Starting..." : "Start Action"}
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

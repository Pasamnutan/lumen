import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Pin, Calendar } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { apiRequest } from "@/lib/queryClient";

export default function Memory() {
  const { data: memories = [], isLoading } = useQuery({
    queryKey: ["/api/memories"],
  });

  const togglePinMutation = useMutation({
    mutationFn: async ({ id, isPinned }: { id: string; isPinned: boolean }) => {
      return await apiRequest("PATCH", `/api/memories/${id}`, {
        isPinned: !isPinned,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/memories"] });
    },
  });

  const sortedMemories = [...memories].sort((a: any, b: any) => {
    if (a.isPinned && !b.isPinned) return -1;
    if (!a.isPinned && b.isPinned) return 1;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl md:text-5xl font-handwritten text-foreground mb-2">
            Memory Journal
          </h1>
          <p className="text-muted-foreground">
            Your personal timeline of growth, reflections, and moments of gratitude
          </p>
        </motion.div>

        {isLoading ? (
          <div className="space-y-6">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-32 w-full" />
            ))}
          </div>
        ) : (
          <div className="space-y-6">
            {sortedMemories.map((memory: any, index) => (
              <motion.div
                key={memory.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card
                  className={`hover-elevate ${memory.isPinned ? "border-primary" : ""}`}
                  data-testid={`card-memory-${memory.id}`}
                >
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <Calendar className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground" data-testid={`text-date-${memory.id}`}>
                          {new Date(memory.createdAt).toLocaleDateString("en-US", {
                            month: "long",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </span>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() =>
                          togglePinMutation.mutate({
                            id: memory.id,
                            isPinned: memory.isPinned,
                          })
                        }
                        className={memory.isPinned ? "text-primary" : "text-muted-foreground"}
                        data-testid={`button-pin-${memory.id}`}
                      >
                        <Pin className={`w-4 h-4 ${memory.isPinned ? "fill-current" : ""}`} />
                      </Button>
                    </div>

                    <p className="text-foreground leading-relaxed mb-4">{memory.content}</p>

                    <div className="flex items-center gap-3 flex-wrap">
                      {memory.mood && (
                        <Badge variant="outline" data-testid={`badge-mood-${memory.id}`}>
                          Mood: {memory.mood}/10
                        </Badge>
                      )}
                      {memory.biomeSnapshot?.growthLevel !== undefined && (
                        <Badge variant="secondary" data-testid={`badge-biome-${memory.id}`}>
                          Biome Level: {memory.biomeSnapshot.growthLevel}
                        </Badge>
                      )}
                      {memory.isPinned && (
                        <Badge className="bg-primary/10 text-primary" data-testid={`badge-pinned-${memory.id}`}>
                          Pinned
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}

        <div className="mt-8 text-center">
          <Button size="lg" data-testid="button-add-memory">
            Add New Memory
          </Button>
        </div>
      </div>
    </div>
  );
}

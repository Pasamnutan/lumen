import { motion } from "framer-motion";
import { AvatarOrb } from "@/components/AvatarOrb";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Icon } from "@/components/Icon";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import breatheIcon from "@assets/generated_images/Breathe_meditation_icon_handdrawn_80b3d5cf.png";
import walkIcon from "@assets/generated_images/Walk_footsteps_icon_handdrawn_e55d4ec2.png";
import journalIcon from "@assets/generated_images/Journal_book_icon_handdrawn_fa5ff83b.png";
import leafIcon from "@assets/generated_images/Leaf_nature_icon_handdrawn_d6471e97.png";
import paperTexture from "@assets/generated_images/Warm_paper_texture_background_489fa330.png";

const quickActionsMap = [
  { id: "action-1", icon: breatheIcon },
  { id: "action-2", icon: walkIcon },
  { id: "action-4", icon: leafIcon },
  { id: "action-3", icon: journalIcon },
];

export default function Home() {
  const { toast } = useToast();

  const { data: user, isLoading: userLoading } = useQuery({
    queryKey: ["/api/user"],
  });

  const { data: allActions, isLoading: actionsLoading } = useQuery({
    queryKey: ["/api/actions"],
  });

  const { data: memories, isLoading: memoriesLoading } = useQuery({
    queryKey: ["/api/memories"],
  });

  const completeActionMutation = useMutation({
    mutationFn: async (actionId: string) => {
      return await apiRequest("POST", "/api/user-actions", { actionId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user-actions"] });
      toast({
        title: "Action completed!",
        description: "Your biome has grown stronger.",
      });
    },
  });

  const handleActionComplete = (actionId: string) => {
    completeActionMutation.mutate(actionId);
  };

  const quickActions = quickActionsMap
    .map((qa) => {
      const action = allActions?.find((a: any) => a.id === qa.id);
      return action ? { ...action, customIcon: qa.icon } : null;
    })
    .filter(Boolean);

  const latestMemory = memories?.[0];

  if (userLoading || actionsLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-64 h-64 mx-auto mb-4">
            <Skeleton className="w-full h-full rounded-full" />
          </div>
          <Skeleton className="h-8 w-64 mx-auto" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <div
        className="absolute inset-0 opacity-30 bg-repeat"
        style={{
          backgroundImage: `url(${paperTexture})`,
          backgroundSize: "400px 400px",
        }}
      />

      <div className="relative z-10 container mx-auto px-4 py-8 max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="text-center mb-12">
            <h1 className="text-5xl md:text-6xl font-handwritten text-foreground mb-4">
              Your Inner Ecosystem
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Nurture your well-being through mindful micro-actions and watch your biome flourish
            </p>
          </div>

          <div className="flex justify-center mb-12">
            <AvatarOrb growthLevel={user?.growthLevel || 0} />
          </div>

          <div className="mb-12">
            <h2 className="text-2xl font-handwritten text-foreground mb-6 text-center">
              Quick Actions
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {quickActions.map((action: any, index) => (
                <motion.div
                  key={action.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1, duration: 0.4 }}
                >
                  <Card className="hover-elevate active-elevate-2 cursor-pointer" data-testid={`card-action-${action.id}`}>
                    <CardContent className="p-6 text-center">
                      <div className="flex justify-center mb-3">
                        <Icon src={action.customIcon} alt={action.title} size="lg" />
                      </div>
                      <h3 className="font-handwritten text-xl mb-2">{action.title}</h3>
                      <Badge variant="secondary" className="text-xs" data-testid={`badge-duration-${action.id}`}>
                        {action.duration} min
                      </Badge>
                      <Button
                        size="sm"
                        className="mt-4 w-full"
                        onClick={() => handleActionComplete(action.id)}
                        disabled={completeActionMutation.isPending}
                        data-testid={`button-complete-${action.id}`}
                      >
                        {completeActionMutation.isPending ? "Completing..." : "Complete"}
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <Card data-testid="card-memory">
              <CardHeader>
                <CardTitle className="font-handwritten text-2xl">Memory Flash</CardTitle>
              </CardHeader>
              <CardContent>
                {memoriesLoading ? (
                  <Skeleton className="h-20 w-full" />
                ) : latestMemory ? (
                  <>
                    <p className="text-muted-foreground mb-4">
                      "{latestMemory.content.slice(0, 120)}..."
                    </p>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" data-testid="badge-mood">
                        Mood: {latestMemory.mood}/10
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {new Date(latestMemory.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </>
                ) : (
                  <p className="text-muted-foreground">No memories yet. Start journaling!</p>
                )}
              </CardContent>
            </Card>

            <Card data-testid="card-eco-summary">
              <CardHeader>
                <CardTitle className="font-handwritten text-2xl">Eco Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Growth Level</span>
                    <span className="font-semibold text-lg" data-testid="text-growth-level">
                      {user?.growthLevel || 0}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Current Biome</span>
                    <span className="font-semibold text-lg capitalize" data-testid="text-biome">
                      {user?.selectedBiome || "forest"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Persona</span>
                    <span className="font-semibold text-lg capitalize" data-testid="text-persona">
                      {user?.selectedPersona || "explorer"}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useTheme } from "@/components/ThemeProvider";
import { Moon, Sun, Download, Trash2 } from "lucide-react";
import { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function Settings() {
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();
  const [fontSize, setFontSize] = useState("medium");
  const [reducedMotion, setReducedMotion] = useState(false);

  const { data: user } = useQuery({
    queryKey: ["/api/user"],
  });

  const updateSettingsMutation = useMutation({
    mutationFn: async (updates: any) => {
      return await apiRequest("PATCH", "/api/user", updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      toast({
        title: "Settings updated",
        description: "Your preferences have been saved.",
      });
    },
  });

  useEffect(() => {
    if (user) {
      setFontSize(user.fontSize || "medium");
      setReducedMotion(user.reducedMotion || false);
    }
  }, [user]);

  const handleThemeChange = (newTheme: "light" | "dark") => {
    setTheme(newTheme);
    updateSettingsMutation.mutate({ theme: newTheme === "light" ? "paper-warm" : "midnight" });
  };

  const handleFontSizeChange = (size: string) => {
    setFontSize(size);
    updateSettingsMutation.mutate({ fontSize: size });
  };

  const handleReducedMotionChange = (enabled: boolean) => {
    setReducedMotion(enabled);
    updateSettingsMutation.mutate({ reducedMotion: enabled });
  };

  const handleExportData = () => {
    const data = {
      exportDate: new Date().toISOString(),
      user,
      theme,
      fontSize,
      reducedMotion,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `lumen-earth-data-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    toast({
      title: "Data exported",
      description: "Your data has been downloaded.",
    });
  };

  const handleClearData = () => {
    if (confirm("Are you sure you want to clear all your data? This cannot be undone.")) {
      localStorage.clear();
      window.location.reload();
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl md:text-5xl font-handwritten text-foreground mb-2">
            Settings
          </h1>
          <p className="text-muted-foreground">
            Customize your Lumen Earth experience
          </p>
        </motion.div>

        <div className="space-y-6">
          <Card data-testid="card-theme">
            <CardHeader>
              <CardTitle className="font-handwritten text-2xl">Appearance</CardTitle>
              <CardDescription>Customize how Lumen Earth looks</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="theme-toggle">Theme</Label>
                  <p className="text-sm text-muted-foreground">
                    Switch between Paper-Warm and Midnight themes
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant={theme === "light" ? "default" : "outline"}
                    size="sm"
                    onClick={() => handleThemeChange("light")}
                    data-testid="button-theme-light"
                  >
                    <Sun className="w-4 h-4 mr-2" />
                    Paper-Warm
                  </Button>
                  <Button
                    variant={theme === "dark" ? "default" : "outline"}
                    size="sm"
                    onClick={() => handleThemeChange("dark")}
                    data-testid="button-theme-dark"
                  >
                    <Moon className="w-4 h-4 mr-2" />
                    Midnight
                  </Button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Font Size</Label>
                  <p className="text-sm text-muted-foreground">
                    Adjust text size for better readability
                  </p>
                </div>
                <div className="flex gap-2">
                  {["small", "medium", "large"].map((size) => (
                    <Button
                      key={size}
                      variant={fontSize === size ? "default" : "outline"}
                      size="sm"
                      onClick={() => handleFontSizeChange(size)}
                      data-testid={`button-font-${size}`}
                    >
                      {size.charAt(0).toUpperCase() + size.slice(1)}
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-accessibility">
            <CardHeader>
              <CardTitle className="font-handwritten text-2xl">Accessibility</CardTitle>
              <CardDescription>Options for enhanced accessibility</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="reduced-motion">Reduced Motion</Label>
                  <p className="text-sm text-muted-foreground">
                    Minimize animations and transitions
                  </p>
                </div>
                <Switch
                  id="reduced-motion"
                  checked={reducedMotion}
                  onCheckedChange={handleReducedMotionChange}
                  data-testid="switch-reduced-motion"
                />
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-data">
            <CardHeader>
              <CardTitle className="font-handwritten text-2xl">Data Management</CardTitle>
              <CardDescription>Export or clear your personal data</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Export Data</Label>
                  <p className="text-sm text-muted-foreground">
                    Download all your data as JSON
                  </p>
                </div>
                <Button variant="outline" onClick={handleExportData} data-testid="button-export">
                  <Download className="w-4 h-4 mr-2" />
                  Export
                </Button>
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Clear All Data</Label>
                  <p className="text-sm text-muted-foreground">
                    Permanently delete all your data
                  </p>
                </div>
                <Button
                  variant="destructive"
                  onClick={handleClearData}
                  data-testid="button-clear"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Clear Data
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-about">
            <CardHeader>
              <CardTitle className="font-handwritten text-2xl">About</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Version</span>
                <Badge variant="secondary">1.0.0</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Build</span>
                <Badge variant="secondary">2025.11.08</Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                Lumen Earth is your companion for nurturing well-being through mindful
                micro-actions and personal growth tracking.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

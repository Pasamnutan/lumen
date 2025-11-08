import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, Activity, Heart, Leaf } from "lucide-react";

const trendData = [
  { date: "Nov 1", mood: 6, actions: 2 },
  { date: "Nov 2", mood: 7, actions: 3 },
  { date: "Nov 3", mood: 8, actions: 4 },
  { date: "Nov 4", mood: 6, actions: 2 },
  { date: "Nov 5", mood: 9, actions: 5 },
  { date: "Nov 6", mood: 8, actions: 4 },
  { date: "Nov 7", mood: 8, actions: 3 },
];

const insights = [
  {
    title: "Action-Mood Correlation",
    value: "+42%",
    description: "Your mood improves by 42% on days with 3+ micro-actions",
    icon: TrendingUp,
  },
  {
    title: "Consistency Streak",
    value: "5 days",
    description: "Current streak of daily wellness activities",
    icon: Activity,
  },
  {
    title: "Average Mood",
    value: "7.4/10",
    description: "Up 15% from last week",
    icon: Heart,
  },
  {
    title: "Growth Rate",
    value: "+8 levels",
    description: "Biome growth this week",
    icon: Leaf,
  },
];

export default function Dashboard() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl md:text-5xl font-handwritten text-foreground mb-2">
            Trends & Insights
          </h1>
          <p className="text-muted-foreground">
            Discover patterns in your wellness journey
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {insights.map((insight, index) => (
            <motion.div
              key={insight.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="hover-elevate" data-testid={`card-insight-${index}`}>
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 rounded-md bg-primary/10">
                      <insight.icon className="w-5 h-5 text-primary" />
                    </div>
                    <span className="text-sm font-medium text-muted-foreground">
                      {insight.title}
                    </span>
                  </div>
                  <div className="text-3xl font-bold mb-2" data-testid={`text-value-${index}`}>
                    {insight.value}
                  </div>
                  <p className="text-xs text-muted-foreground">{insight.description}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <Card data-testid="card-mood-trend">
            <CardHeader>
              <CardTitle className="font-handwritten text-2xl">Mood Trend</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64 flex items-end justify-around gap-2">
                {trendData.map((day, index) => (
                  <div key={index} className="flex-1 flex flex-col items-center gap-2">
                    <div
                      className="w-full bg-gradient-to-t from-primary to-primary/40 rounded-t-md transition-all hover:opacity-80"
                      style={{ height: `${(day.mood / 10) * 100}%` }}
                      data-testid={`bar-mood-${index}`}
                    />
                    <span className="text-xs text-muted-foreground">{day.date.slice(4)}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-activity-trend">
            <CardHeader>
              <CardTitle className="font-handwritten text-2xl">Activity Trend</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64 flex items-end justify-around gap-2">
                {trendData.map((day, index) => (
                  <div key={index} className="flex-1 flex flex-col items-center gap-2">
                    <div
                      className="w-full bg-gradient-to-t from-chart-2 to-chart-2/40 rounded-t-md transition-all hover:opacity-80"
                      style={{ height: `${(day.actions / 5) * 100}%` }}
                      data-testid={`bar-activity-${index}`}
                    />
                    <span className="text-xs text-muted-foreground">{day.date.slice(4)}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="mt-6" data-testid="card-correlation">
          <CardHeader>
            <CardTitle className="font-handwritten text-2xl">Key Correlation</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4 p-4 bg-primary/5 rounded-lg">
              <TrendingUp className="w-8 h-8 text-primary" />
              <div>
                <h3 className="font-semibold mb-1">Micro-Actions Drive Positive Mood</h3>
                <p className="text-sm text-muted-foreground">
                  Data shows a strong positive correlation between completing 3+ daily micro-actions
                  and improved mood scores. Your most impactful activities are morning meditation
                  and nature walks.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

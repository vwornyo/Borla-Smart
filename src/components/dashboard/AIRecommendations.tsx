import React from "react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Check,
  X,
  Lightbulb,
  Trash,
  Recycle,
  Leaf,
  Droplet,
} from "lucide-react";
import { motion } from "framer-motion";

interface RecommendationProps {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  actionText: string;
  type: "waste" | "cleaning" | "gardening" | "water";
  onAccept?: (id: string) => void;
  onDismiss?: (id: string) => void;
}

interface AIRecommendationsProps {
  recommendations?: RecommendationProps[];
  title?: string;
  description?: string;
}

const iconMap = {
  waste: <Trash className="h-5 w-5" />,
  cleaning: <Recycle className="h-5 w-5" />,
  gardening: <Leaf className="h-5 w-5" />,
  water: <Droplet className="h-5 w-5" />,
};

const RecommendationItem = ({
  recommendation,
  onAccept,
  onDismiss,
}: {
  recommendation: RecommendationProps;
  onAccept?: (id: string) => void;
  onDismiss?: (id: string) => void;
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="p-4 border rounded-lg mb-3 bg-white shadow-sm"
    >
      <div className="flex items-start gap-3">
        <div className="p-2 rounded-full bg-primary/10 text-primary">
          {recommendation.icon || iconMap[recommendation.type]}
        </div>
        <div className="flex-1">
          <h4 className="font-medium text-sm">{recommendation.title}</h4>
          <p className="text-xs text-muted-foreground mt-1">
            {recommendation.description}
          </p>
        </div>
        <div className="flex gap-2">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-8 w-8 p-0 text-destructive"
                  onClick={() => onDismiss?.(recommendation.id)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Dismiss recommendation</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-8 w-8 p-0 text-green-600"
                  onClick={() => onAccept?.(recommendation.id)}
                >
                  <Check className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Accept recommendation</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </div>
    </motion.div>
  );
};

const AIRecommendations = ({
  recommendations = [
    {
      id: "1",
      title: "Schedule Weekly Waste Pickup",
      description:
        "Based on your household size, we recommend scheduling a weekly waste pickup service.",
      icon: <Trash className="h-5 w-5" />,
      actionText: "Schedule Now",
      type: "waste" as const,
    },
    {
      id: "2",
      title: "Monthly Home Cleaning Service",
      description:
        "It's been 30 days since your last cleaning service. Would you like to schedule another?",
      icon: <Recycle className="h-5 w-5" />,
      actionText: "Book Cleaning",
      type: "cleaning" as const,
    },
    {
      id: "3",
      title: "Garden Maintenance Due",
      description:
        "Your garden is due for maintenance based on seasonal patterns.",
      icon: <Leaf className="h-5 w-5" />,
      actionText: "Schedule Service",
      type: "gardening" as const,
    },
  ],
  title = "AI Recommendations",
  description = "Personalized service suggestions based on your usage patterns",
}: AIRecommendationsProps) => {
  const [items, setItems] = React.useState(recommendations);

  const handleAccept = (id: string) => {
    // In a real implementation, this would trigger a service scheduling flow
    setItems(items.filter((item) => item.id !== id));
  };

  const handleDismiss = (id: string) => {
    setItems(items.filter((item) => item.id !== id));
  };

  return (
    <Card className="w-full h-full bg-card">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-xl flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-yellow-500" />
              {title}
            </CardTitle>
            <CardDescription>{description}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="overflow-auto max-h-[180px]">
        {items.length > 0 ? (
          items.map((recommendation) => (
            <RecommendationItem
              key={recommendation.id}
              recommendation={recommendation}
              onAccept={handleAccept}
              onDismiss={handleDismiss}
            />
          ))
        ) : (
          <div className="text-center py-6 text-muted-foreground">
            <p>No recommendations at this time.</p>
            <p className="text-xs mt-1">
              Check back later for personalized suggestions.
            </p>
          </div>
        )}
      </CardContent>
      <CardFooter className="justify-between border-t pt-4">
        <Button variant="outline" size="sm" className="text-xs">
          View All Recommendations
        </Button>
        <Button variant="ghost" size="sm" className="text-xs">
          Manage Preferences
        </Button>
      </CardFooter>
    </Card>
  );
};

export default AIRecommendations;

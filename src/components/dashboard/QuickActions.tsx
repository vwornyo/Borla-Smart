import React from "react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "../ui/card";
import { Button } from "../ui/button";
import { CalendarClock, ShoppingBag, Sparkles, Plus } from "lucide-react";

interface QuickActionsProps {
  onScheduleService?: () => void;
  onAccessMarketplace?: () => void;
  onViewRecommendations?: () => void;
}

const QuickActions = ({
  onScheduleService = () => {},
  onAccessMarketplace = () => {},
  onViewRecommendations = () => {},
}: QuickActionsProps) => {
  return (
    <Card className="w-full h-full bg-white overflow-hidden">
      <CardHeader>
        <CardTitle className="text-xl font-bold">Quick Actions</CardTitle>
        <CardDescription>Frequently used services and features</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Button
            onClick={onScheduleService}
            className="h-20 flex flex-col items-center justify-center gap-2 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200"
            variant="outline"
          >
            <CalendarClock className="h-6 w-6" />
            <span>Schedule Service</span>
          </Button>

          <Button
            onClick={onAccessMarketplace}
            className="h-20 flex flex-col items-center justify-center gap-2 bg-green-50 hover:bg-green-100 text-green-700 border border-green-200"
            variant="outline"
          >
            <ShoppingBag className="h-6 w-6" />
            <span>Marketplace</span>
          </Button>

          <Button
            onClick={onViewRecommendations}
            className="h-20 flex flex-col items-center justify-center gap-2 bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200"
            variant="outline"
          >
            <Sparkles className="h-6 w-6" />
            <span>AI Recommendations</span>
          </Button>
        </div>

        <div className="mt-4">
          <Button
            className="w-full flex items-center justify-center gap-2 bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200"
            variant="outline"
          >
            <Plus className="h-4 w-4" />
            <span>Add Custom Action</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default QuickActions;

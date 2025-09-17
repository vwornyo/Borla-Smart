import React from "react";
import UpcomingPickups from "./UpcomingPickups";
import ServiceHistory from "./ServiceHistory";
import QuickActions from "./QuickActions";
import AIRecommendations from "./AIRecommendations";
import MarketplacePreview from "./MarketplacePreview";

interface DashboardGridProps {
  className?: string;
}

const DashboardGrid: React.FC<DashboardGridProps> = ({ className = "" }) => {
  // Handlers for component interactions
  const handleScheduleService = () => {
    console.log("Schedule service clicked");
    // In a real implementation, this would open the service scheduler modal
  };

  const handleAccessMarketplace = () => {
    console.log("Access marketplace clicked");
    // In a real implementation, this would navigate to the marketplace page
  };

  const handleViewRecommendations = () => {
    console.log("View recommendations clicked");
    // In a real implementation, this would focus on the recommendations section
  };

  return (
    <div
      className={`w-full max-w-7xl mx-auto px-4 py-6 bg-gray-50 ${className}`}
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column */}
        <div className="space-y-6">
          {/* Upcoming Pickups Card */}
          <div className="h-[400px]">
            <UpcomingPickups />
          </div>

          {/* Quick Actions Card */}
          <div className="h-[200px]">
            <QuickActions
              onScheduleService={handleScheduleService}
              onAccessMarketplace={handleAccessMarketplace}
              onViewRecommendations={handleViewRecommendations}
            />
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Service History Card */}
          <div className="h-[300px]">
            <ServiceHistory />
          </div>

          {/* AI Recommendations Card */}
          <div className="h-[250px]">
            <AIRecommendations />
          </div>

          {/* Marketplace Preview Card */}
          <div className="h-[400px] mt-6">
            <MarketplacePreview />
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardGrid;

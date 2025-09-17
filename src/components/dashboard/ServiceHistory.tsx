import React from "react";
import { Star, RotateCcw, Calendar, Trash2 } from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import RatingStars from "@/components/common/RatingStars";
import StatusBadge from "@/components/common/StatusBadge";

interface ServiceHistoryItem {
  id: string;
  serviceType: string;
  providerName: string;
  providerAvatar?: string;
  date: string;
  status: "completed" | "cancelled" | "failed";
  rated: boolean;
  rating?: number;
}

interface ServiceHistoryProps {
  services?: ServiceHistoryItem[];
  onRateService?: (serviceId: string) => void;
  onReorderService?: (serviceId: string) => void;
}

const ServiceHistory = ({
  services = [
    {
      id: "1",
      serviceType: "Waste Pickup",
      providerName: "EcoWaste Solutions",
      providerAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=eco",
      date: "May 15, 2023",
      status: "completed",
      rated: true,
      rating: 4,
    },
    {
      id: "2",
      serviceType: "Home Cleaning",
      providerName: "CleanPro Services",
      providerAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=clean",
      date: "April 28, 2023",
      status: "completed",
      rated: false,
    },
    {
      id: "3",
      serviceType: "Garden Maintenance",
      providerName: "Green Thumb Landscaping",
      providerAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=garden",
      date: "April 10, 2023",
      status: "cancelled",
      rated: false,
    },
  ],
  onRateService = (id) => console.log(`Rate service ${id}`),
  onReorderService = (id) => console.log(`Reorder service ${id}`),
}: ServiceHistoryProps) => {
  // Using StatusBadge component instead of custom implementation

  return (
    <Card className="w-full h-full bg-white overflow-hidden">
      <CardHeader className="pb-2">
        <CardTitle className="text-xl font-bold flex items-center">
          <Calendar className="mr-2 h-5 w-5" />
          Service History
        </CardTitle>
      </CardHeader>
      <CardContent className="overflow-auto max-h-[220px] pb-0">
        {services.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Trash2 className="mx-auto h-10 w-10 mb-2 opacity-30" />
            <p>No service history available</p>
          </div>
        ) : (
          <div className="space-y-4">
            {services.map((service) => (
              <div
                key={service.id}
                className="flex items-start p-3 rounded-lg border border-gray-100 bg-gray-50"
              >
                <Avatar className="h-10 w-10 mr-3">
                  <AvatarImage
                    src={service.providerAvatar}
                    alt={service.providerName}
                  />
                  <AvatarFallback>
                    {service.providerName.substring(0, 2)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="text-sm font-medium">
                        {service.serviceType}
                      </h4>
                      <p className="text-xs text-gray-500">
                        {service.providerName}
                      </p>
                      <p className="text-xs text-gray-500">{service.date}</p>
                    </div>
                    <div className="ml-2">
                      <StatusBadge status={service.status} />
                    </div>
                  </div>
                  {service.rated && service.rating && (
                    <div className="mt-2">
                      <RatingStars rating={service.rating} />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
      <CardFooter className="flex justify-between pt-4 border-t mt-4">
        <Button
          variant="outline"
          size="sm"
          className="text-xs"
          onClick={() => services.length > 0 && onRateService(services[0].id)}
          disabled={services.length === 0}
        >
          <Star className="mr-1 h-4 w-4" />
          Rate Service
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="text-xs"
          onClick={() =>
            services.length > 0 && onReorderService(services[0].id)
          }
          disabled={services.length === 0}
        >
          <RotateCcw className="mr-1 h-4 w-4" />
          Reorder Service
        </Button>
      </CardFooter>
    </Card>
  );
};

export default ServiceHistory;

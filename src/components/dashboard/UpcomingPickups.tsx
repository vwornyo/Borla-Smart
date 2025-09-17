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
import { Badge } from "@/components/ui/badge";
import {
  Calendar,
  Clock,
  MapPin,
  MoreVertical,
  Trash2,
  Truck,
} from "lucide-react";

interface PickupService {
  id: string;
  type: string;
  date: string;
  time: string;
  location: string;
  status: "scheduled" | "in-progress" | "completed" | "cancelled";
}

interface UpcomingPickupsProps {
  pickups?: PickupService[];
}

const UpcomingPickups = ({
  pickups = [
    {
      id: "pickup-1",
      type: "Waste Collection",
      date: "2023-10-15",
      time: "08:00 AM",
      location: "123 Main Street",
      status: "scheduled",
    },
    {
      id: "pickup-2",
      type: "Recycling",
      date: "2023-10-18",
      time: "10:30 AM",
      location: "456 Oak Avenue",
      status: "scheduled",
    },
    {
      id: "pickup-3",
      type: "Garden Waste",
      date: "2023-10-22",
      time: "02:00 PM",
      location: "789 Pine Road",
      status: "scheduled",
    },
  ],
}: UpcomingPickupsProps) => {
  const getStatusColor = (status: PickupService["status"]) => {
    switch (status) {
      case "scheduled":
        return "secondary";
      case "in-progress":
        return "default";
      case "completed":
        return "secondary";
      case "cancelled":
        return "destructive";
      default:
        return "secondary";
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <Card className="w-full h-full bg-white overflow-hidden">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-center">
          <CardTitle className="text-xl font-bold">Upcoming Pickups</CardTitle>
          <Button variant="ghost" size="sm" className="text-primary">
            View All
          </Button>
        </div>
        <CardDescription>
          Your scheduled waste collection services
        </CardDescription>
      </CardHeader>
      <CardContent className="px-6">
        <div className="space-y-4">
          {pickups.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Truck className="mx-auto h-12 w-12 mb-2 opacity-20" />
              <p>No upcoming pickups scheduled</p>
              <Button variant="outline" className="mt-4">
                Schedule a Pickup
              </Button>
            </div>
          ) : (
            pickups.map((pickup) => (
              <div
                key={pickup.id}
                className="flex items-start justify-between p-4 rounded-lg border bg-card hover:bg-accent/10 transition-colors"
              >
                <div className="flex gap-4">
                  <div className="bg-primary/10 p-2 rounded-full h-10 w-10 flex items-center justify-center">
                    <Truck className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-medium">{pickup.type}</h4>
                    <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        <span>{formatDate(pickup.date)}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        <span>{pickup.time}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 mt-1 text-sm text-muted-foreground">
                      <MapPin className="h-3.5 w-3.5" />
                      <span>{pickup.location}</span>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <Badge
                    variant={getStatusColor(pickup.status)}
                    className="capitalize"
                  >
                    {pickup.status}
                  </Badge>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <Trash2 className="h-4 w-4 text-muted-foreground" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreVertical className="h-4 w-4 text-muted-foreground" />
                    </Button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
      <CardFooter className="flex justify-center border-t pt-4">
        <Button variant="outline" className="w-full">
          <Calendar className="mr-2 h-4 w-4" />
          Schedule New Pickup
        </Button>
      </CardFooter>
    </Card>
  );
};

export default UpcomingPickups;

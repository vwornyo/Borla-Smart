import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Calendar,
  Clock,
  MapPin,
  Star,
  CreditCard,
  Trash2,
  Sparkles,
  Scissors,
  Droplet,
  RotateCcw,
  MessageSquare,
} from "lucide-react";
import RatingStars from "@/components/common/RatingStars";
import StatusBadge from "@/components/common/StatusBadge";
import { ServiceHistoryItem } from "@/services/serviceHistoryService";
import { getServiceIcon } from "@/lib/utils";

interface ServiceDetailModalProps {
  service: ServiceHistoryItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRate?: (id: string, rating: number, review?: string) => Promise<void>;
  onReorder?: (id: string) => void;
  ratingInProgress?: string | null;
}

const ServiceDetailModal: React.FC<ServiceDetailModalProps> = ({
  service,
  open,
  onOpenChange,
  onRate,
  onReorder,
  ratingInProgress,
}) => {
  const [selectedRating, setSelectedRating] = useState<number>(0);
  const [reviewText, setReviewText] = useState<string>("");
  if (!service) return null;

  // Get the appropriate icon component based on service type
  const renderServiceIcon = (serviceType: string) => {
    const iconName = getServiceIcon(serviceType);
    switch (iconName) {
      case "Trash2":
        return <Trash2 className="h-5 w-5" />;
      case "Sparkles":
        return <Sparkles className="h-5 w-5" />;
      case "Scissors":
        return <Scissors className="h-5 w-5" />;
      case "Droplet":
        return <Droplet className="h-5 w-5" />;
      default:
        return <Calendar className="h-5 w-5" />;
    }
  };

  // Using RatingStars component instead of custom implementation

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle className="text-2xl flex items-center gap-2">
            <div className="p-2 rounded-full bg-primary/10 text-primary">
              {renderServiceIcon(service.serviceType)}
            </div>
            {service.serviceType}
          </DialogTitle>
          <DialogDescription>
            Service ID: {service.id} | {service.date} at {service.time}
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Left column */}
          <div>
            <h3 className="text-lg font-medium mb-4">Service Details</h3>

            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Avatar>
                  <AvatarImage src={service.providerAvatar} />
                  <AvatarFallback>
                    {service.providerName.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium">{service.providerName}</p>
                  <p className="text-sm text-muted-foreground">
                    Service Provider
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span>{service.date}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span>{service.time}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span>{service.address}</span>
                </div>
                {service.distance && (
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span>{service.distance} km away</span>
                  </div>
                )}
              </div>

              <div>
                <StatusBadge status={service.status} />
              </div>

              {service.serviceDetails && (
                <div className="space-y-2">
                  <h4 className="font-medium">Service Specifications</h4>
                  <ul className="text-sm space-y-1">
                    {service.serviceDetails.volume && (
                      <li>Volume: {service.serviceDetails.volume} units</li>
                    )}
                    {service.serviceDetails.areaSize && (
                      <li>Area Size: {service.serviceDetails.areaSize} sq.m</li>
                    )}
                    {service.serviceDetails.duration && (
                      <li>Duration: {service.serviceDetails.duration} hours</li>
                    )}
                    <li>Frequency: {service.serviceDetails.frequency}</li>
                  </ul>
                </div>
              )}
            </div>
          </div>

          {/* Right column */}
          <div>
            <h3 className="text-lg font-medium mb-4">Payment Information</h3>

            <div className="space-y-4">
              <div className="bg-muted p-4 rounded-lg">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-muted-foreground">Total Amount</span>
                  <span className="text-xl font-bold">
                    ${service.cost.toFixed(2)}
                  </span>
                </div>
                <div className="text-sm text-muted-foreground">
                  Paid with {service.paymentMethod}
                </div>
              </div>

              {service.priceBreakdown && (
                <div className="space-y-2">
                  <h4 className="font-medium">Price Breakdown</h4>
                  <div className="text-sm space-y-1">
                    <div className="flex justify-between">
                      <span>Base Price</span>
                      <span>
                        ${service.priceBreakdown.basePrice.toFixed(2)}
                      </span>
                    </div>
                    {service.priceBreakdown.volumeCharge && (
                      <div className="flex justify-between">
                        <span>Volume Charge</span>
                        <span>
                          ${service.priceBreakdown.volumeCharge.toFixed(2)}
                        </span>
                      </div>
                    )}
                    {service.priceBreakdown.distanceCharge && (
                      <div className="flex justify-between">
                        <span>Distance Charge</span>
                        <span>
                          ${service.priceBreakdown.distanceCharge.toFixed(2)}
                        </span>
                      </div>
                    )}
                    {service.priceBreakdown.areaSizeCharge && (
                      <div className="flex justify-between">
                        <span>Area Size Charge</span>
                        <span>
                          ${service.priceBreakdown.areaSizeCharge.toFixed(2)}
                        </span>
                      </div>
                    )}
                    {service.priceBreakdown.timeCharge && (
                      <div className="flex justify-between">
                        <span>Time Charge</span>
                        <span>
                          ${service.priceBreakdown.timeCharge.toFixed(2)}
                        </span>
                      </div>
                    )}
                    {service.priceBreakdown.frequencyDiscount && (
                      <div className="flex justify-between text-green-600">
                        <span>Frequency Discount</span>
                        <span>
                          -$
                          {service.priceBreakdown.frequencyDiscount.toFixed(2)}
                        </span>
                      </div>
                    )}
                    <div className="border-t pt-1 mt-1 font-medium flex justify-between">
                      <span>Total</span>
                      <span>${service.cost.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              )}

              {service.rated && service.rating ? (
                <div className="space-y-2">
                  <h4 className="font-medium">Your Rating</h4>
                  <RatingStars rating={service.rating} />
                  {service.review && (
                    <div className="mt-2 space-y-1">
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <MessageSquare className="h-3.5 w-3.5" />
                        <span>Your review</span>
                        {service.reviewDate && (
                          <span>· {service.reviewDate}</span>
                        )}
                      </div>
                      <p className="text-sm bg-muted p-3 rounded-md">
                        {service.review}
                      </p>
                    </div>
                  )}
                </div>
              ) : service.status === "completed" && !service.rated && onRate ? (
                <div className="space-y-4">
                  <h4 className="font-medium">Rate this Service</h4>
                  <div className="space-y-2">
                    <RatingStars
                      rating={selectedRating}
                      interactive={true}
                      onRatingChange={(rating) => setSelectedRating(rating)}
                      disabled={ratingInProgress === service.id}
                      size={24}
                    />
                    <Textarea
                      placeholder="Share your experience with this service (optional)"
                      className="mt-2 resize-none"
                      rows={3}
                      value={reviewText}
                      onChange={(e) => setReviewText(e.target.value)}
                      disabled={ratingInProgress === service.id}
                    />
                    <Button
                      className="mt-2 w-full"
                      disabled={
                        !selectedRating || ratingInProgress === service.id
                      }
                      onClick={() => {
                        if (selectedRating && onRate) {
                          onRate(
                            service.id,
                            selectedRating,
                            reviewText || undefined,
                          );
                          setReviewText("");
                          setSelectedRating(0);
                        }
                      }}
                    >
                      {ratingInProgress === service.id
                        ? "Submitting..."
                        : "Submit Rating"}
                    </Button>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>

        <DialogFooter className="flex justify-between items-center mt-6">
          <div>
            {service.status === "completed" && (
              <Button
                variant="outline"
                onClick={() => onReorder && onReorder(service.id)}
              >
                <RotateCcw className="mr-2 h-4 w-4" />
                Reorder Similar Service
              </Button>
            )}
          </div>
          <Button onClick={() => onOpenChange(false)}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ServiceDetailModal;

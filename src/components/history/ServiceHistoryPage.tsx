import React, { useState, useEffect } from "react";
import Header from "../layout/Header";
import Footer from "../layout/Footer";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Calendar,
  Clock,
  MapPin,
  Star,
  RotateCcw,
  Filter,
  Search,
  Trash2,
  Sparkles,
  Scissors,
  Droplet,
  CreditCard,
  AlertCircle,
  Eye,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  serviceHistoryService,
  ServiceHistoryItem,
} from "@/services/serviceHistoryService";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import ServiceDetailModal from "./ServiceDetailModal";
import RatingStars from "@/components/common/RatingStars";
import StatusBadge from "@/components/common/StatusBadge";
import { formatCurrency, getServiceTypeIcon } from "@/lib/utils";

// Using ServiceHistoryItem from serviceHistoryService

const ServiceHistoryPage: React.FC = () => {
  // Use the custom hook from serviceHistoryService
  const {
    services,
    loading,
    error,
    status: activeTab,
    setStatus: setActiveTab,
    searchQuery,
    setSearchQuery,
    refresh,
  } = serviceHistoryService.useServiceHistory();

  const [filterPeriod, setFilterPeriod] = useState("all-time");
  const [filterType, setFilterType] = useState("all");
  const [filteredServices, setFilteredServices] = useState<
    ServiceHistoryItem[]
  >([]);
  const [ratingInProgress, setRatingInProgress] = useState<string | null>(null);
  const [selectedService, setSelectedService] =
    useState<ServiceHistoryItem | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);

  // Map service types to icons
  const getServiceIcon = (serviceType: string) => {
    switch (serviceType) {
      case "Waste Pickup":
        return <Trash2 className="h-5 w-5" />;
      case "Home Cleaning":
        return <Sparkles className="h-5 w-5" />;
      case "Garden Maintenance":
        return <Scissors className="h-5 w-5" />;
      case "Plumbing Service":
        return <Droplet className="h-5 w-5" />;
      default:
        return <Calendar className="h-5 w-5" />;
    }
  };

  // Apply additional filters (service type and time period)
  useEffect(() => {
    if (!services) return;

    const filtered = services.filter((service) => {
      // Filter by service type
      if (filterType !== "all") {
        const serviceTypeMap: { [key: string]: string } = {
          waste: "Waste Pickup",
          cleaning: "Home Cleaning",
          gardening: "Garden Maintenance",
          plumbing: "Plumbing Service",
        };
        if (service.serviceType !== serviceTypeMap[filterType]) return false;
      }

      // Filter by time period (simplified for demo)
      if (filterPeriod === "last-month") {
        // This is a simplified check - in a real app, use proper date comparison
        if (!service.date.includes("April") && !service.date.includes("May"))
          return false;
      } else if (filterPeriod === "last-3-months") {
        // This is a simplified check - in a real app, use proper date comparison
        if (
          !service.date.includes("March") &&
          !service.date.includes("April") &&
          !service.date.includes("May")
        )
          return false;
      }

      return true;
    });

    setFilteredServices(filtered);
  }, [services, filterType, filterPeriod]);

  // Handle rating a service
  const handleRateService = async (
    id: string,
    rating: number,
    review?: string,
  ) => {
    setRatingInProgress(id);
    try {
      const success = await serviceHistoryService.rateService(
        id,
        rating,
        review,
      );
      if (success) {
        // Refresh the service list to show the updated rating
        refresh();
      }
    } catch (err) {
      console.error("Failed to rate service:", err);
    } finally {
      setRatingInProgress(null);
    }
  };

  // Handle reordering a service
  const handleReorderService = (id: string) => {
    // In a real app, this would initiate a reorder process
    // For now, we'll just show an alert
    alert(
      `Service ${id} would be reordered. This functionality will be implemented in the next phase.`,
    );
  };

  // Using RatingStars and StatusBadge components instead of custom implementations

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1 container mx-auto px-4 py-12">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight mb-2">
              Service History
            </h1>
            <p className="text-muted-foreground">
              View and manage your past services
            </p>
          </div>
          <Button className="mt-4 md:mt-0">
            <Calendar className="mr-2 h-4 w-4" />
            Schedule New Service
          </Button>
        </div>

        {/* Filters and Search */}
        <div className="mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by service or provider..."
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              <Select value={filterPeriod} onValueChange={setFilterPeriod}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Time period" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all-time">All Time</SelectItem>
                  <SelectItem value="last-month">Last Month</SelectItem>
                  <SelectItem value="last-3-months">Last 3 Months</SelectItem>
                  <SelectItem value="last-year">Last Year</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Service type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Services</SelectItem>
                  <SelectItem value="waste">Waste Pickup</SelectItem>
                  <SelectItem value="cleaning">Home Cleaning</SelectItem>
                  <SelectItem value="gardening">Garden Maintenance</SelectItem>
                  <SelectItem value="plumbing">Plumbing Service</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-6">
            <TabsTrigger value="all">All Services</TabsTrigger>
            <TabsTrigger value="completed">Completed</TabsTrigger>
            <TabsTrigger value="cancelled">Cancelled</TabsTrigger>
            <TabsTrigger value="failed">Failed</TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="mt-0">
            {loading ? (
              <div className="flex justify-center items-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
              </div>
            ) : error ? (
              <Alert variant="destructive" className="mb-6">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            ) : filteredServices.length > 0 ? (
              <div className="space-y-4">
                {filteredServices.map((service) => (
                  <Card key={service.id} className="overflow-hidden">
                    <CardContent className="p-6">
                      <div className="flex flex-col md:flex-row justify-between">
                        <div className="flex items-start gap-4">
                          <div className="p-3 rounded-full bg-primary/10 text-primary">
                            {getServiceIcon(service.serviceType)}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="font-medium">
                                {service.serviceType}
                              </h3>
                              <StatusBadge status={service.status} />
                            </div>
                            <p className="text-sm text-muted-foreground">
                              {service.providerName}
                            </p>
                            <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 mt-2 text-sm">
                              <div className="flex items-center gap-1">
                                <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                                <span>{service.date}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                                <span>{service.time}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                                <span>{service.address}</span>
                              </div>
                            </div>
                            {service.rated && service.rating && (
                              <div className="mt-2">
                                <div className="flex items-center gap-2">
                                  <RatingStars
                                    rating={service.rating}
                                    size={16}
                                  />
                                  {service.review && (
                                    <span className="text-xs text-muted-foreground flex items-center">
                                      <MessageSquare className="h-3 w-3 mr-1" />
                                      Review added
                                    </span>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="mt-4 md:mt-0 flex flex-col items-end">
                          <div className="text-lg font-bold">
                            ${service.cost.toFixed(2)}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {service.paymentMethod}
                          </div>

                          {/* Distance information */}
                          {service.distance && (
                            <div className="text-sm text-muted-foreground mt-1 flex items-center">
                              <MapPin className="h-3 w-3 mr-1" />
                              {service.distance} km away
                            </div>
                          )}

                          {/* Price breakdown button */}
                          {service.priceBreakdown && (
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-xs mt-2 h-7 px-2"
                              onClick={() => {
                                // In a real app, this would open a modal with the price breakdown
                                alert(
                                  `Price Breakdown for ${service.id}:\n\n` +
                                    `Base Price: ${service.priceBreakdown.basePrice.toFixed(2)}\n` +
                                    (service.priceBreakdown.volumeCharge
                                      ? `Volume Charge: ${service.priceBreakdown.volumeCharge.toFixed(2)}\n`
                                      : "") +
                                    (service.priceBreakdown.distanceCharge
                                      ? `Distance Charge: ${service.priceBreakdown.distanceCharge.toFixed(2)}\n`
                                      : "") +
                                    (service.priceBreakdown.areaSizeCharge
                                      ? `Area Size Charge: ${service.priceBreakdown.areaSizeCharge.toFixed(2)}\n`
                                      : "") +
                                    (service.priceBreakdown.timeCharge
                                      ? `Time Charge: ${service.priceBreakdown.timeCharge.toFixed(2)}\n`
                                      : "") +
                                    (service.priceBreakdown.frequencyDiscount
                                      ? `Frequency Discount: -${service.priceBreakdown.frequencyDiscount.toFixed(2)}\n`
                                      : "") +
                                    `\nTotal: ${service.cost.toFixed(2)}`,
                                );
                              }}
                            >
                              <CreditCard className="h-3 w-3 mr-1" />
                              View Price Details
                            </Button>
                          )}

                          <div className="flex gap-2 mt-4">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setSelectedService(service);
                                setDetailModalOpen(true);
                              }}
                            >
                              <Eye className="mr-1 h-4 w-4" />
                              View Details
                            </Button>
                            {service.status === "completed" &&
                              !service.rated && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  disabled={ratingInProgress === service.id}
                                  onClick={() =>
                                    handleRateService(service.id, 5)
                                  }
                                >
                                  <Star className="mr-1 h-4 w-4" />
                                  {ratingInProgress === service.id
                                    ? "Rating..."
                                    : "Rate Service"}
                                </Button>
                              )}
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleReorderService(service.id)}
                            >
                              <RotateCcw className="mr-1 h-4 w-4" />
                              Reorder
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="mx-auto h-12 w-12 text-muted-foreground mb-4">
                  <Calendar className="h-12 w-12 opacity-20" />
                </div>
                <h3 className="text-lg font-medium mb-2">No services found</h3>
                <p className="text-muted-foreground mb-6">
                  {searchQuery ||
                  filterPeriod !== "all-time" ||
                  filterType !== "all"
                    ? "Try adjusting your filters or search criteria"
                    : "You haven't used any services yet"}
                </p>
                {searchQuery ||
                filterPeriod !== "all-time" ||
                filterType !== "all" ? (
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSearchQuery("");
                      setFilterPeriod("all-time");
                      setFilterType("all");
                      refresh();
                    }}
                  >
                    Clear Filters
                  </Button>
                ) : (
                  <Button>
                    <Calendar className="mr-2 h-4 w-4" />
                    Schedule a Service
                  </Button>
                )}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>

      <Footer />

      {/* Service Detail Modal */}
      <ServiceDetailModal
        service={selectedService}
        open={detailModalOpen}
        onOpenChange={setDetailModalOpen}
        onRate={handleRateService}
        onReorder={handleReorderService}
        ratingInProgress={ratingInProgress}
      />
    </div>
  );
};

export default ServiceHistoryPage;

import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  MapPin,
  Phone,
  Clock,
  MessageCircle,
  Navigation,
  Truck,
  LocateFixed,
  Route,
  AlertCircle,
  CheckCircle2,
  Info,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  useJsApiLoader,
  GoogleMap,
  Marker,
  DirectionsRenderer,
  InfoWindow,
} from "@react-google-maps/api";
import { getAddressFromCoordinates } from "@/services/pricingService";
import {
  updateProviderLocation,
  getTrackingUpdate,
  getFormattedETA,
  isProviderNearDestination,
  updateServiceStatus,
  simulateProviderMovement,
  subscribeToTrackingUpdates,
  type LocationCoordinates,
  type ServiceStatus,
  type TrackingUpdate,
} from "@/services/trackingService";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface ServiceProviderInfo {
  name: string;
  phone: string;
  vehicleType: string;
  eta: string;
  currentLocation: string;
  status: "en-route" | "arriving" | "on-location" | "completed";
  profileImage: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
  rating?: number;
  completedServices?: number;
}

interface ServiceDetails {
  id: string;
  type: string;
  scheduledTime: string;
  address: string;
  notes?: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
  price?: number;
  priceBreakdown?: {
    basePrice: number;
    volumeCharge?: number;
    distanceCharge?: number;
    areaSizeCharge?: number;
    timeCharge?: number;
    frequencyDiscount?: number;
  };
  serviceFactors?: {
    volume?: number;
    areaSize?: number;
    duration?: number;
    frequency: string;
  };
  paymentMethod?: string;
  paymentStatus?: "pending" | "paid" | "failed";
}

interface ServiceTrackerProps {
  isOpen?: boolean;
  onClose?: () => void;
  serviceId?: string;
  serviceProvider?: ServiceProviderInfo;
  serviceDetails?: ServiceDetails;
}

// Map container styles
const mapContainerStyle = {
  width: "100%",
  height: "100%",
};

// Default center (Accra, Ghana)
const defaultCenter = {
  lat: 5.6037,
  lng: -0.187,
};

const libraries = ["places", "directions"];

const ServiceTracker = ({
  isOpen = true,
  onClose = () => {},
  serviceId = "SRV-12345",
  serviceProvider = {
    name: "John Mensah",
    phone: "+233 50 123 4567",
    vehicleType: "Waste Collection Truck",
    eta: "10 minutes",
    currentLocation: "2.3 km away, Cantonments Road",
    status: "en-route",
    profileImage: "https://api.dicebear.com/7.x/avataaars/svg?seed=john",
    coordinates: { lat: 5.5907, lng: -0.188 }, // Provider location
    rating: 4.8,
    completedServices: 156,
  },
  serviceDetails = {
    id: "SRV-12345",
    type: "Waste Collection",
    scheduledTime: "Today, 2:00 PM - 4:00 PM",
    address: "14 Independence Ave, Accra, Ghana",
    notes: "Please collect from the back entrance.",
    coordinates: { lat: 5.6037, lng: -0.187 }, // Service location
    price: 29.99,
    priceBreakdown: {
      basePrice: 15.0,
      volumeCharge: 5.0,
      distanceCharge: 1.5,
      frequencyDiscount: 1.51,
    },
    serviceFactors: {
      volume: 1,
      frequency: "weekly",
    },
    paymentMethod: "Mobile Money",
    paymentStatus: "paid",
  },
}: ServiceTrackerProps) => {
  const [mapLoaded, setMapLoaded] = useState(false);
  const [userLocation, setUserLocation] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [directions, setDirections] =
    useState<google.maps.DirectionsResult | null>(null);
  const [distance, setDistance] = useState<string>("");
  const [duration, setDuration] = useState<string>("");
  const [distanceValue, setDistanceValue] = useState<number>(0);
  const [selectedMarker, setSelectedMarker] = useState<string | null>(null);
  const [showDirectionsAlert, setShowDirectionsAlert] =
    useState<boolean>(false);
  const [locationUpdateInterval, setLocationUpdateInterval] = useState<
    number | null
  >(null);
  const [providerCoordinates, setProviderCoordinates] = useState(
    serviceProvider.coordinates,
  );
  const mapRef = useRef<google.maps.Map | null>(null);

  // Load Google Maps API
  const { isLoaded } = useJsApiLoader({
    id: "google-map-script",
    googleMapsApiKey: "YOUR_API_KEY", // In production, use environment variable
    libraries: libraries as any[],
  });

  // Status indicator colors
  const getStatusColor = (status: string) => {
    switch (status) {
      case "en-route":
        return "bg-blue-500";
      case "arriving":
        return "bg-yellow-500";
      case "on-location":
        return "bg-green-500";
      case "completed":
        return "bg-gray-500";
      default:
        return "bg-blue-500";
    }
  };

  // Status text
  const getStatusText = (status: string) => {
    switch (status) {
      case "en-route":
        return "En Route";
      case "arriving":
        return "Arriving Soon";
      case "on-location":
        return "On Location";
      case "completed":
        return "Service Completed";
      default:
        return "En Route";
    }
  };

  // Get user's current location
  const getUserLocation = useCallback(async () => {
    try {
      const position = await new Promise<GeolocationPosition>(
        (resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, {
            enableHighAccuracy: true,
            timeout: 5000,
            maximumAge: 0,
          });
        },
      );

      const { latitude, longitude } = position.coords;
      setUserLocation({ lat: latitude, lng: longitude });
      return { lat: latitude, lng: longitude };
    } catch (error) {
      console.error("Error getting location:", error);
      setShowDirectionsAlert(true);
      return null;
    }
  }, []);

  // Calculate and fetch directions
  const fetchDirections = useCallback(async () => {
    if (!isLoaded || !providerCoordinates || !serviceDetails.coordinates)
      return;

    const directionsService = new google.maps.DirectionsService();

    try {
      const result = await directionsService.route({
        origin: new google.maps.LatLng(
          providerCoordinates.lat,
          providerCoordinates.lng,
        ),
        destination: new google.maps.LatLng(
          serviceDetails.coordinates.lat,
          serviceDetails.coordinates.lng,
        ),
        travelMode: google.maps.TravelMode.DRIVING,
      });

      setDirections(result);

      if (result.routes[0]?.legs[0]) {
        setDistance(result.routes[0].legs[0].distance?.text || "");
        setDuration(result.routes[0].legs[0].duration?.text || "");

        // Store the distance value in meters
        if (result.routes[0].legs[0].distance?.value) {
          const distanceInKm = result.routes[0].legs[0].distance.value / 1000;
          setDistanceValue(distanceInKm);
        }
      }
    } catch (error) {
      console.error("Error fetching directions:", error);
      setShowDirectionsAlert(true);
    }
  }, [isLoaded, providerCoordinates, serviceDetails.coordinates]);

  // Initialize map and directions when component mounts
  useEffect(() => {
    if (isLoaded) {
      setMapLoaded(true);
      fetchDirections();
    }
  }, [isLoaded, fetchDirections]);

  // Get user location when dialog opens
  useEffect(() => {
    if (isOpen) {
      getUserLocation();
    }
  }, [isOpen, getUserLocation]);

  // Subscribe to real-time tracking updates
  useEffect(() => {
    if (isOpen && serviceDetails.coordinates) {
      // Clear any existing interval when component unmounts or dialog closes
      if (locationUpdateInterval) {
        clearInterval(locationUpdateInterval);
        setLocationUpdateInterval(null);
      }

      // Initialize tracking with current provider location
      if (providerCoordinates) {
        updateProviderLocation(
          serviceId,
          "provider-" + serviceId, // Mock provider ID
          providerCoordinates,
          serviceDetails.coordinates as LocationCoordinates,
          serviceProvider.status as ServiceStatus,
        );
      }

      // Subscribe to real-time tracking updates
      const unsubscribe = subscribeToTrackingUpdates(
        serviceId,
        (update: TrackingUpdate) => {
          // Update provider coordinates
          setProviderCoordinates(update.providerLocation);

          // Update ETA if available
          if (update.eta) {
            setEtaValue(formatETA(update.eta));
          }

          // Update status if changed
          if (update.status !== serviceProvider.status) {
            // In a real implementation, this would update the serviceProvider state
            console.log(`Service status updated: ${update.status}`);

            // For demo purposes, we'll update the status in the UI
            setServiceProvider((prev) => ({
              ...prev,
              status: update.status as
                | "en-route"
                | "arriving"
                | "on-location"
                | "completed",
            }));
          }

          // Update distance and duration if available
          if (update.routeInfo) {
            setDistanceValue(update.routeInfo.distance);
            setDistance(`${update.routeInfo.distance.toFixed(1)} km`);
            setDuration(formatETA(update.routeInfo.duration));
          }
        },
      );

      // Clean up subscription on unmount
      return () => {
        unsubscribe();
      };
    }
  }, [isOpen, serviceDetails.coordinates, serviceId]);

  // Update directions when provider location changes
  useEffect(() => {
    if (providerCoordinates && serviceDetails.coordinates) {
      fetchDirections();
    }
  }, [providerCoordinates, fetchDirections]);

  // Handle map load
  const onMapLoad = useCallback((map: google.maps.Map) => {
    mapRef.current = map;
  }, []);

  // Center map on a specific location
  const centerMapOn = useCallback((location: { lat: number; lng: number }) => {
    if (mapRef.current) {
      mapRef.current.panTo(location);
      mapRef.current.setZoom(15);
    }
  }, []);

  // Zoom in/out functions
  const zoomIn = useCallback(() => {
    if (mapRef.current) {
      const currentZoom = mapRef.current.getZoom() || 14;
      mapRef.current.setZoom(currentZoom + 1);
    }
  }, []);

  const zoomOut = useCallback(() => {
    if (mapRef.current) {
      const currentZoom = mapRef.current.getZoom() || 14;
      mapRef.current.setZoom(currentZoom - 1);
    }
  }, []);

  // Calculate real-time ETA based on current distance
  const getRealTimeETA = useCallback(async () => {
    // First try to get ETA from the tracking service
    const formattedETA = await getFormattedETA(serviceId);
    if (formattedETA) return formattedETA;

    // Fall back to calculating from distance if tracking service doesn't have data
    if (distanceValue > 0) {
      const etaMinutes = calculateETA(distanceValue);
      return formatETA(etaMinutes);
    }
    return serviceProvider.eta;
  }, [distanceValue, serviceProvider.eta, serviceId]);

  // State to store the ETA value
  const [etaValue, setEtaValue] = useState(serviceProvider.eta);

  // Update ETA value when needed
  useEffect(() => {
    const updateETA = async () => {
      const newEta = await getRealTimeETA();
      setEtaValue(newEta);
    };
    updateETA();
    // Update ETA every 30 seconds
    const etaInterval = setInterval(updateETA, 30000);
    return () => clearInterval(etaInterval);
  }, [getRealTimeETA]);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto bg-background">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">
            Track Service Provider
          </DialogTitle>
          <DialogDescription>
            Real-time tracking for service {serviceId}
          </DialogDescription>
        </DialogHeader>

        {showDirectionsAlert && (
          <Alert variant="warning" className="mb-4">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Location services issue</AlertTitle>
            <AlertDescription>
              We're having trouble accessing location services. Some features
              may be limited.
            </AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
          {/* Left column - Provider info */}
          <div className="md:col-span-1">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Service Provider</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-3">
                  <div className="h-16 w-16 rounded-full overflow-hidden">
                    <img
                      src={serviceProvider.profileImage}
                      alt={serviceProvider.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div>
                    <h3 className="font-medium">{serviceProvider.name}</h3>
                    <div className="flex items-center space-x-1 text-sm">
                      <span
                        className={`h-2 w-2 rounded-full ${getStatusColor(serviceProvider.status)}`}
                      ></span>
                      <span>{getStatusText(serviceProvider.status)}</span>
                    </div>
                    {serviceProvider.rating && (
                      <div className="flex items-center mt-1">
                        {[...Array(5)].map((_, i) => (
                          <svg
                            key={i}
                            className={`w-3 h-3 ${i < Math.floor(serviceProvider.rating || 0) ? "text-yellow-500 fill-yellow-500" : "text-gray-300 fill-gray-300"}`}
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                          >
                            <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                          </svg>
                        ))}
                        <span className="text-xs ml-1">
                          {serviceProvider.rating} (
                          {serviceProvider.completedServices} services)
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-2 pt-2">
                  <div className="flex items-center space-x-2 text-sm">
                    <Truck className="h-4 w-4 text-muted-foreground" />
                    <span>{serviceProvider.vehicleType}</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span>{serviceProvider.currentLocation}</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span>ETA: {etaValue}</span>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex justify-between pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-1"
                >
                  <Phone className="h-4 w-4" />
                  Call
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-1"
                >
                  <MessageCircle className="h-4 w-4" />
                  Message
                </Button>
              </CardFooter>
            </Card>

            <Card className="mt-4">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Service Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-[auto,1fr] gap-x-2 text-sm">
                  <span className="font-medium">Service:</span>
                  <span>{serviceDetails.type}</span>

                  <span className="font-medium">Time:</span>
                  <span>{serviceDetails.scheduledTime}</span>

                  <span className="font-medium">Address:</span>
                  <span>{serviceDetails.address}</span>

                  {serviceDetails.notes && (
                    <>
                      <span className="font-medium">Notes:</span>
                      <span>{serviceDetails.notes}</span>
                    </>
                  )}

                  {serviceDetails.price && (
                    <>
                      <span className="font-medium">Price:</span>
                      <span>${serviceDetails.price.toFixed(2)}</span>
                    </>
                  )}

                  {serviceDetails.paymentMethod && (
                    <>
                      <span className="font-medium">Payment:</span>
                      <div className="flex items-center">
                        <span>{serviceDetails.paymentMethod}</span>
                        <Badge variant="outline" className="ml-2 text-xs">
                          {serviceDetails.paymentStatus === "paid"
                            ? "Paid"
                            : serviceDetails.paymentStatus === "pending"
                              ? "Pending"
                              : "Failed"}
                        </Badge>
                      </div>
                    </>
                  )}
                </div>

                {serviceDetails.priceBreakdown && (
                  <div className="mt-4 pt-4 border-t">
                    <h4 className="text-sm font-medium mb-2">
                      Price Breakdown
                    </h4>
                    <div className="space-y-1 text-xs">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">
                          Base price:
                        </span>
                        <span>
                          ${serviceDetails.priceBreakdown.basePrice.toFixed(2)}
                        </span>
                      </div>

                      {serviceDetails.priceBreakdown.volumeCharge && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">
                            Volume charge (
                            {serviceDetails.serviceFactors?.volume} m³):
                          </span>
                          <span>
                            $
                            {serviceDetails.priceBreakdown.volumeCharge.toFixed(
                              2,
                            )}
                          </span>
                        </div>
                      )}

                      {serviceDetails.priceBreakdown.distanceCharge && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">
                            Distance charge:
                          </span>
                          <span>
                            $
                            {serviceDetails.priceBreakdown.distanceCharge.toFixed(
                              2,
                            )}
                          </span>
                        </div>
                      )}

                      {serviceDetails.priceBreakdown.areaSizeCharge && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">
                            Area size charge (
                            {serviceDetails.serviceFactors?.areaSize} m²):
                          </span>
                          <span>
                            $
                            {serviceDetails.priceBreakdown.areaSizeCharge.toFixed(
                              2,
                            )}
                          </span>
                        </div>
                      )}

                      {serviceDetails.priceBreakdown.timeCharge && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">
                            Time charge (
                            {serviceDetails.serviceFactors?.duration} hr):
                          </span>
                          <span>
                            $
                            {serviceDetails.priceBreakdown.timeCharge.toFixed(
                              2,
                            )}
                          </span>
                        </div>
                      )}

                      {serviceDetails.priceBreakdown.frequencyDiscount && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">
                            Frequency discount (
                            {serviceDetails.serviceFactors?.frequency}):
                          </span>
                          <span>
                            -$
                            {serviceDetails.priceBreakdown.frequencyDiscount.toFixed(
                              2,
                            )}
                          </span>
                        </div>
                      )}

                      <div className="flex justify-between pt-1 mt-1 border-t font-medium">
                        <span>Total:</span>
                        <span>${serviceDetails.price?.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right column - Map */}
          <div className="md:col-span-2 h-[500px] bg-muted rounded-lg overflow-hidden relative">
            {isLoaded && mapLoaded ? (
              <div className="h-full w-full">
                <GoogleMap
                  mapContainerStyle={mapContainerStyle}
                  center={serviceDetails.coordinates || defaultCenter}
                  zoom={14}
                  options={{
                    zoomControl: false,
                    streetViewControl: false,
                    mapTypeControl: false,
                    fullscreenControl: false,
                  }}
                  onLoad={onMapLoad}
                >
                  {/* Service location marker */}
                  {serviceDetails.coordinates && (
                    <>
                      <Marker
                        position={serviceDetails.coordinates}
                        icon={{
                          url: "https://maps.google.com/mapfiles/ms/icons/red-dot.png",
                          scaledSize: new google.maps.Size(40, 40),
                        }}
                        onClick={() => setSelectedMarker("destination")}
                      />
                      {selectedMarker === "destination" && (
                        <InfoWindow
                          position={serviceDetails.coordinates}
                          onCloseClick={() => setSelectedMarker(null)}
                        >
                          <div className="p-1">
                            <p className="font-medium text-sm">Destination</p>
                            <p className="text-xs">{serviceDetails.address}</p>
                          </div>
                        </InfoWindow>
                      )}
                    </>
                  )}

                  {/* Service provider marker */}
                  {providerCoordinates && (
                    <>
                      <Marker
                        position={providerCoordinates}
                        icon={{
                          url: "https://maps.google.com/mapfiles/ms/icons/blue-dot.png",
                          scaledSize: new google.maps.Size(40, 40),
                        }}
                        onClick={() => setSelectedMarker("provider")}
                      />
                      {selectedMarker === "provider" && (
                        <InfoWindow
                          position={providerCoordinates}
                          onCloseClick={() => setSelectedMarker(null)}
                        >
                          <div className="p-1">
                            <p className="font-medium text-sm">
                              {serviceProvider.name}
                            </p>
                            <p className="text-xs">
                              {serviceProvider.vehicleType}
                            </p>
                            <p className="text-xs mt-1">
                              <span
                                className={`inline-block h-2 w-2 rounded-full ${getStatusColor(serviceProvider.status)} mr-1`}
                              ></span>
                              {getStatusText(serviceProvider.status)}
                            </p>
                          </div>
                        </InfoWindow>
                      )}
                    </>
                  )}

                  {/* User location marker */}
                  {userLocation && (
                    <>
                      <Marker
                        position={userLocation}
                        icon={{
                          url: "https://maps.google.com/mapfiles/ms/icons/green-dot.png",
                          scaledSize: new google.maps.Size(30, 30),
                        }}
                        onClick={() => setSelectedMarker("user")}
                      />
                      {selectedMarker === "user" && (
                        <InfoWindow
                          position={userLocation}
                          onCloseClick={() => setSelectedMarker(null)}
                        >
                          <div className="p-1">
                            <p className="font-medium text-sm">Your Location</p>
                          </div>
                        </InfoWindow>
                      )}
                    </>
                  )}

                  {/* Directions renderer */}
                  {directions && (
                    <DirectionsRenderer
                      directions={directions}
                      options={{
                        polylineOptions: {
                          strokeColor: "#4285F4",
                          strokeWeight: 5,
                        },
                        suppressMarkers: true,
                      }}
                    />
                  )}
                </GoogleMap>

                {/* Trip info overlay */}
                {distance && duration && (
                  <div className="absolute top-4 left-4 bg-background/95 p-3 rounded-md shadow-md">
                    <div className="text-sm font-medium">Trip Information</div>
                    <div className="flex items-center text-xs mt-1">
                      <Route className="h-3.5 w-3.5 mr-1 text-primary" />
                      <span>Distance: {distance}</span>
                    </div>
                    <div className="flex items-center text-xs mt-1">
                      <Clock className="h-3.5 w-3.5 mr-1 text-primary" />
                      <span>ETA: {duration}</span>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="h-full w-full flex items-center justify-center">
                <p>Loading map...</p>
              </div>
            )}

            {/* Map controls overlay */}
            <div className="absolute bottom-4 right-4 flex flex-col space-y-2">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      size="icon"
                      variant="secondary"
                      className="rounded-full bg-background shadow-md"
                      onClick={() => getUserLocation()}
                    >
                      <LocateFixed className="h-5 w-5" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="left">
                    <p>Find my location</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>

              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      size="icon"
                      variant="secondary"
                      className="rounded-full bg-background shadow-md"
                      onClick={() => fetchDirections()}
                    >
                      <Navigation className="h-5 w-5" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="left">
                    <p>Refresh directions</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>

              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      size="icon"
                      variant="secondary"
                      className="rounded-full bg-background shadow-md"
                      onClick={zoomIn}
                    >
                      <Plus className="h-5 w-5" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="left">
                    <p>Zoom in</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>

              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      size="icon"
                      variant="secondary"
                      className="rounded-full bg-background shadow-md"
                      onClick={zoomOut}
                    >
                      <Minus className="h-5 w-5" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="left">
                    <p>Zoom out</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>
        </div>

        <DialogFooter className="mt-6">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button
            onClick={() => {
              // Open in Google Maps if available
              if (serviceDetails.coordinates) {
                const url = `https://www.google.com/maps/dir/?api=1&destination=${serviceDetails.coordinates.lat},${serviceDetails.coordinates.lng}`;
                window.open(url, "_blank");
              }
            }}
          >
            <Navigation className="mr-2 h-4 w-4" />
            Open in Maps
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

// Helper functions for ETA calculation
const calculateETA = (distanceInKm: number): number => {
  // Assuming average speed of 30 km/h in urban areas
  const averageSpeedKmPerHour = 30;
  // Calculate time in hours, then convert to minutes
  const timeInHours = distanceInKm / averageSpeedKmPerHour;
  return Math.round(timeInHours * 60);
};

const formatETA = (minutes: number): string => {
  if (minutes < 1) {
    return "Less than a minute";
  } else if (minutes < 60) {
    return `${minutes} minute${minutes === 1 ? "" : "s"}`;
  } else {
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    if (remainingMinutes === 0) {
      return `${hours} hour${hours === 1 ? "" : "s"}`;
    } else {
      return `${hours} hour${hours === 1 ? "" : "s"} ${remainingMinutes} minute${remainingMinutes === 1 ? "" : "s"}`;
    }
  }
};

// Missing icon components
const Plus = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M5 12h14" />
    <path d="M12 5v14" />
  </svg>
);

const Minus = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M5 12h14" />
  </svg>
);

export default ServiceTracker;

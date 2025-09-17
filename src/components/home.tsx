import React, { useState, useEffect } from "react";
import Header from "./layout/Header";
import DashboardGrid from "./dashboard/DashboardGrid";
import ServiceScheduler from "./services/ServiceScheduler";
import ServiceTracker from "./tracking/ServiceTracker";
import AuthModal from "./auth/AuthModal";
import { Button } from "./ui/button";
import Footer from "./layout/Footer";

import {
  getCurrentLocation,
  getAddressFromCoordinates,
} from "@/services/pricingService";

const Home: React.FC = () => {
  const [isServiceSchedulerOpen, setIsServiceSchedulerOpen] = useState(false);
  const [isServiceTrackerOpen, setIsServiceTrackerOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(
    null,
  );
  const [isLoggedIn, setIsLoggedIn] = useState(true); // For demo purposes, default to logged in
  const [userLocation, setUserLocation] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [userAddress, setUserAddress] = useState<string>("");
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);

  // Mock service provider location (would come from backend in real app)
  const [serviceProviderLocation, setServiceProviderLocation] = useState({
    lat: 5.5907,
    lng: -0.188,
  });

  // Handler for opening the service scheduler
  const handleOpenServiceScheduler = () => {
    setIsServiceSchedulerOpen(true);
  };

  // Handler for opening the service tracker
  const handleOpenServiceTracker = (serviceId: string) => {
    setSelectedServiceId(serviceId);
    setIsServiceTrackerOpen(true);
  };

  // Get user's location when component mounts
  useEffect(() => {
    getUserLocation();

    // Load any scheduled services from localStorage
    const loadScheduledServices = () => {
      try {
        const scheduledServices = JSON.parse(
          localStorage.getItem("scheduledServices") || "[]",
        );
        if (scheduledServices.length > 0) {
          console.log("Loaded scheduled services:", scheduledServices);
          // In a real app, this would update state with the loaded services
        }
      } catch (error) {
        console.error("Error loading scheduled services:", error);
      }
    };

    loadScheduledServices();
  }, []);

  // Get user's current location
  const getUserLocation = async () => {
    setIsLoadingLocation(true);
    try {
      const position = await getCurrentLocation();
      const { latitude, longitude } = position.coords;

      setUserLocation({ lat: latitude, lng: longitude });

      // Get address from coordinates
      const address = await getAddressFromCoordinates(latitude, longitude);
      setUserAddress(address);

      // Store the user's location in localStorage for persistence
      localStorage.setItem(
        "userLocation",
        JSON.stringify({ lat: latitude, lng: longitude }),
      );
      localStorage.setItem("userAddress", address);
    } catch (error) {
      console.error("Error getting location:", error);
      // Try to get location from localStorage if available
      const savedLocation = localStorage.getItem("userLocation");
      const savedAddress = localStorage.getItem("userAddress");
      if (savedLocation && savedAddress) {
        setUserLocation(JSON.parse(savedLocation));
        setUserAddress(savedAddress);
      }
    } finally {
      setIsLoadingLocation(false);
    }
  };

  // Handler for when a service is scheduled
  const handleServiceScheduled = (data: any) => {
    console.log("Service scheduled:", data);
    setIsServiceSchedulerOpen(false);

    // Generate a service ID
    const serviceId = "SRV-" + Math.floor(10000 + Math.random() * 90000);

    // Create a notification for the scheduled service
    import("@/services/notificationService").then(
      ({ createServiceNotification }) => {
        // For demo purposes, we're using a hardcoded user ID
        const userId = "user-123";

        // Pass service details to create a more informative notification
        createServiceNotification(userId, serviceId, "scheduled", {
          serviceType: data.serviceType,
          date: data.date,
          time: data.time,
          address: userAddress || "your specified location",
        });
      },
    );

    // In a real implementation, this would send the data to the backend
    // and update the state with the new service

    // If this is a service that requires tracking, open the tracker
    if (data.serviceType && data.price) {
      // Simulate a delay before opening the tracker (in a real app this would happen when the service is about to start)
      setTimeout(() => {
        handleOpenServiceTracker(serviceId);
      }, 1000);
    }
  };

  // Handlers for authentication
  const handleLoginSuccess = () => {
    setIsLoggedIn(true);
    setIsAuthModalOpen(false);
  };

  const handleRegisterSuccess = () => {
    setIsLoggedIn(true);
    setIsAuthModalOpen(false);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <Header isLoggedIn={isLoggedIn} />

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <section className="mb-8">
          <h1 className="text-3xl font-bold">Welcome to Borla</h1>
          <p className="text-muted-foreground mt-2">
            Your smart waste management and home services platform
          </p>
          <div className="flex gap-4 mt-4">
            {isLoggedIn ? (
              <>
                <Button onClick={handleOpenServiceScheduler}>
                  Schedule a Service
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleOpenServiceTracker("SRV-12345")}
                >
                  Track Current Service
                </Button>
              </>
            ) : (
              <Button onClick={() => setIsAuthModalOpen(true)}>
                Sign In to Get Started
              </Button>
            )}
          </div>
        </section>

        {/* Dashboard Grid */}
        <DashboardGrid />
      </main>

      {/* Footer */}
      <Footer />

      {/* Modals */}
      <ServiceScheduler
        open={isServiceSchedulerOpen}
        onOpenChange={setIsServiceSchedulerOpen}
        onScheduleConfirmed={handleServiceScheduled}
      />

      <ServiceTracker
        isOpen={isServiceTrackerOpen}
        onClose={() => setIsServiceTrackerOpen(false)}
        serviceId={selectedServiceId || "SRV-12345"}
        serviceDetails={{
          id: selectedServiceId || "SRV-12345",
          type: "Waste Collection",
          scheduledTime: "Today, 2:00 PM - 4:00 PM",
          address: userAddress || "14 Independence Ave, Accra, Ghana",
          notes: "Please collect from the back entrance.",
          coordinates: userLocation || { lat: 5.6037, lng: -0.187 },
          price: 29.99,
        }}
        serviceProvider={{
          name: "John Mensah",
          phone: "+233 50 123 4567",
          vehicleType: "Waste Collection Truck",
          eta: "10 minutes",
          currentLocation: "2.3 km away, Cantonments Road",
          status: "en-route",
          profileImage: "https://api.dicebear.com/7.x/avataaars/svg?seed=john",
          coordinates: serviceProviderLocation,
        }}
      />

      <AuthModal
        open={isAuthModalOpen}
        onOpenChange={setIsAuthModalOpen}
        onLoginSuccess={handleLoginSuccess}
        onRegisterSuccess={handleRegisterSuccess}
      />
    </div>
  );
};

export default Home;

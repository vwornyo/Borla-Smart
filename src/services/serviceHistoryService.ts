import { useState, useEffect } from "react";

export interface ServiceHistoryItem {
  id: string;
  serviceType: string;
  icon?: React.ReactNode;
  providerName: string;
  providerAvatar?: string;
  date: string;
  time: string;
  address: string;
  status: "completed" | "cancelled" | "failed";
  rated: boolean;
  rating?: number;
  review?: string;
  reviewDate?: string;
  cost: number;
  paymentMethod: string;
  // Additional fields for pricing and location
  priceBreakdown?: {
    basePrice: number;
    volumeCharge?: number;
    distanceCharge?: number;
    areaSizeCharge?: number;
    timeCharge?: number;
    frequencyDiscount?: number;
  };
  serviceDetails?: {
    volume?: number;
    areaSize?: number;
    duration?: number;
    frequency: string;
  };
  location?: {
    lat: number;
    lng: number;
  };
  distance?: number;
}

// Sample service history data
const mockServiceHistory: ServiceHistoryItem[] = [
  {
    id: "SRV-001",
    serviceType: "Waste Pickup",
    providerName: "EcoWaste Solutions",
    providerAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=eco",
    date: "May 15, 2023",
    time: "10:30 AM",
    address: "123 Main Street, Accra",
    status: "completed",
    rated: true,
    rating: 4,
    cost: 19.99,
    paymentMethod: "Credit Card",
    priceBreakdown: {
      basePrice: 15.0,
      volumeCharge: 5.0,
      distanceCharge: 1.5,
      frequencyDiscount: 1.51,
    },
    serviceDetails: {
      volume: 1,
      frequency: "weekly",
    },
    location: {
      lat: 5.6037,
      lng: -0.187,
    },
    distance: 3.0,
  },
  {
    id: "SRV-002",
    serviceType: "Home Cleaning",
    providerName: "CleanPro Services",
    providerAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=clean",
    date: "April 28, 2023",
    time: "2:00 PM",
    address: "456 Oak Avenue, Accra",
    status: "completed",
    rated: false,
    cost: 59.99,
    paymentMethod: "Mobile Money",
    priceBreakdown: {
      basePrice: 25.0,
      areaSizeCharge: 10.0,
      timeCharge: 30.0,
      frequencyDiscount: 5.01,
    },
    serviceDetails: {
      areaSize: 100,
      duration: 3,
      frequency: "monthly",
    },
    location: {
      lat: 5.5907,
      lng: -0.188,
    },
    distance: 4.2,
  },
  {
    id: "SRV-003",
    serviceType: "Garden Maintenance",
    providerName: "Green Thumb Landscaping",
    providerAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=garden",
    date: "April 10, 2023",
    time: "9:00 AM",
    address: "789 Pine Road, Accra",
    status: "cancelled",
    rated: false,
    cost: 39.99,
    paymentMethod: "Wallet",
    priceBreakdown: {
      basePrice: 30.0,
      areaSizeCharge: 7.0,
      timeCharge: 10.0,
      frequencyDiscount: 7.01,
    },
    serviceDetails: {
      areaSize: 70,
      duration: 1,
      frequency: "bi-weekly",
    },
    location: {
      lat: 5.6137,
      lng: -0.197,
    },
    distance: 2.5,
  },
  {
    id: "SRV-004",
    serviceType: "Plumbing Service",
    providerName: "Quick Fix Plumbing",
    providerAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=plumb",
    date: "March 22, 2023",
    time: "11:15 AM",
    address: "321 Water Lane, Accra",
    status: "completed",
    rated: true,
    rating: 5,
    cost: 69.99,
    paymentMethod: "Credit Card",
    priceBreakdown: {
      basePrice: 40.0,
      timeCharge: 30.0,
    },
    serviceDetails: {
      duration: 3,
      frequency: "one-time",
    },
    location: {
      lat: 5.5837,
      lng: -0.177,
    },
    distance: 5.1,
  },
];

// Service functions
export const serviceHistoryService = {
  // Get all service history items
  getAllServiceHistory: async (): Promise<ServiceHistoryItem[]> => {
    // In a real app, this would be an API call
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(mockServiceHistory);
      }, 500); // Simulate network delay
    });
  },

  // Get service history by ID
  getServiceHistoryById: async (
    id: string,
  ): Promise<ServiceHistoryItem | undefined> => {
    // In a real app, this would be an API call
    return new Promise((resolve) => {
      setTimeout(() => {
        const service = mockServiceHistory.find((item) => item.id === id);
        resolve(service);
      }, 300);
    });
  },

  // Filter service history by status
  filterByStatus: async (
    status: "all" | "completed" | "cancelled" | "failed",
  ): Promise<ServiceHistoryItem[]> => {
    // In a real app, this would be an API call with query params
    return new Promise((resolve) => {
      setTimeout(() => {
        if (status === "all") {
          resolve(mockServiceHistory);
        } else {
          const filtered = mockServiceHistory.filter(
            (item) => item.status === status,
          );
          resolve(filtered);
        }
      }, 300);
    });
  },

  // Search service history
  searchServiceHistory: async (
    query: string,
  ): Promise<ServiceHistoryItem[]> => {
    // In a real app, this would be an API call with search params
    return new Promise((resolve) => {
      setTimeout(() => {
        if (!query) {
          resolve(mockServiceHistory);
          return;
        }

        const searchTerm = query.toLowerCase();
        const results = mockServiceHistory.filter(
          (item) =>
            item.serviceType.toLowerCase().includes(searchTerm) ||
            item.providerName.toLowerCase().includes(searchTerm) ||
            item.address.toLowerCase().includes(searchTerm),
        );

        resolve(results);
      }, 300);
    });
  },

  // Rate a service
  rateService: async (
    id: string,
    rating: number,
    review?: string,
  ): Promise<boolean> => {
    // In a real app, this would be an API call to update the rating
    return new Promise((resolve) => {
      setTimeout(() => {
        const serviceIndex = mockServiceHistory.findIndex(
          (item) => item.id === id,
        );
        if (serviceIndex !== -1) {
          mockServiceHistory[serviceIndex].rated = true;
          mockServiceHistory[serviceIndex].rating = rating;

          // Add review if provided
          if (review) {
            mockServiceHistory[serviceIndex].review = review;
            mockServiceHistory[serviceIndex].reviewDate =
              new Date().toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              });
          }

          resolve(true);
        } else {
          resolve(false);
        }
      }, 300);
    });
  },

  // Custom hook for service history with filtering and searching
  useServiceHistory: (
    initialStatus: "all" | "completed" | "cancelled" | "failed" = "all",
    initialQuery: string = "",
  ) => {
    const [services, setServices] = useState<ServiceHistoryItem[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [status, setStatus] = useState<
      "all" | "completed" | "cancelled" | "failed"
    >(initialStatus);
    const [searchQuery, setSearchQuery] = useState<string>(initialQuery);

    // Load services based on status and search query
    const loadServices = async () => {
      setLoading(true);
      setError(null);
      try {
        let results: ServiceHistoryItem[];

        // If we have a search query, prioritize search
        if (searchQuery) {
          results =
            await serviceHistoryService.searchServiceHistory(searchQuery);
          // Then filter by status if not "all"
          if (status !== "all") {
            results = results.filter((item) => item.status === status);
          }
        } else {
          // Otherwise just filter by status
          results = await serviceHistoryService.filterByStatus(status);
        }

        setServices(results);
      } catch (err) {
        setError("Failed to load service history");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    // Load services when status or search query changes
    useEffect(() => {
      loadServices();
    }, [status, searchQuery]);

    return {
      services,
      loading,
      error,
      status,
      setStatus,
      searchQuery,
      setSearchQuery,
      refresh: loadServices,
    };
  },
};

import { calculateDistance, calculateETA, formatETA } from "./pricingService";

// Types
export interface LocationCoordinates {
  lat: number;
  lng: number;
}

export interface TrackingUpdate {
  serviceId: string;
  providerId: string;
  providerLocation: LocationCoordinates;
  destinationLocation: LocationCoordinates;
  timestamp: number;
  status: ServiceStatus;
  eta?: number; // in minutes
  routeInfo?: {
    distance: number; // in km
    duration: number; // in minutes
    polyline?: string; // encoded polyline for route visualization
  };
  providerInfo?: {
    name: string;
    phone: string;
    vehicleType: string;
    vehicleId?: string;
    rating?: number;
  };
}

export type ServiceStatus =
  | "scheduled"
  | "en-route"
  | "arriving"
  | "on-location"
  | "in-progress"
  | "completed"
  | "cancelled"
  | "failed";

// Mock data storage (would be replaced with actual API calls in production)
const trackingUpdates: Record<string, TrackingUpdate> = {};

// WebSocket connection for real-time updates (mock implementation)
class TrackingWebSocket {
  private callbacks: Record<string, ((update: TrackingUpdate) => void)[]> = {};
  private isConnected: boolean = false;
  private reconnectAttempts: number = 0;
  private maxReconnectAttempts: number = 5;
  private reconnectInterval: number = 3000; // 3 seconds

  constructor() {
    this.connect();
  }

  private connect(): void {
    // In a real implementation, this would establish a WebSocket connection
    console.log("Establishing WebSocket connection for real-time tracking...");

    // Simulate connection success after a short delay
    setTimeout(() => {
      this.isConnected = true;
      this.reconnectAttempts = 0;
      console.log("WebSocket connection established successfully");

      // Start sending mock updates for active tracking sessions
      this.startMockUpdates();
    }, 1000);
  }

  private reconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error(
        "Maximum reconnection attempts reached. Please try again later.",
      );
      return;
    }

    this.reconnectAttempts++;
    console.log(
      `Attempting to reconnect (${this.reconnectAttempts}/${this.maxReconnectAttempts})...`,
    );

    setTimeout(() => this.connect(), this.reconnectInterval);
  }

  private startMockUpdates(): void {
    // In a real implementation, this would receive updates from the server
    // For the mock, we'll simulate updates every few seconds for active tracking sessions
    setInterval(() => {
      Object.keys(this.callbacks).forEach((serviceId) => {
        if (this.callbacks[serviceId].length > 0) {
          const update = trackingUpdates[serviceId];
          if (update) {
            // Only send updates for services that are en-route or arriving
            if (update.status === "en-route" || update.status === "arriving") {
              // Update the provider location to simulate movement
              const newLocation = simulateProviderMovement(
                update.providerLocation,
                update.destinationLocation,
                0.1,
              );

              // Calculate new distance and ETA
              const distance = calculateDistance(
                newLocation.lat,
                newLocation.lng,
                update.destinationLocation.lat,
                update.destinationLocation.lng,
              );

              const etaMinutes = calculateETA(distance);

              // Update the tracking information
              const updatedInfo: TrackingUpdate = {
                ...update,
                providerLocation: newLocation,
                timestamp: Date.now(),
                eta: etaMinutes,
                routeInfo: {
                  distance,
                  duration: etaMinutes,
                  // In a real implementation, this would be an actual encoded polyline
                  polyline: `mock_polyline_${serviceId}_${Date.now()}`,
                },
              };

              // Update the stored tracking information
              trackingUpdates[serviceId] = updatedInfo;

              // Notify all subscribers
              this.callbacks[serviceId].forEach((callback) =>
                callback(updatedInfo),
              );

              // Check if provider is near destination
              if (distance <= 0.05) {
                // Update status to 'arriving' when very close
                if (update.status === "en-route") {
                  updatedInfo.status = "arriving";
                  trackingUpdates[serviceId] = updatedInfo;
                }
              }
            }
          }
        }
      });
    }, 3000); // Update every 3 seconds
  }

  public subscribe(
    serviceId: string,
    callback: (update: TrackingUpdate) => void,
  ): () => void {
    if (!this.isConnected) {
      this.connect();
    }

    if (!this.callbacks[serviceId]) {
      this.callbacks[serviceId] = [];
    }

    this.callbacks[serviceId].push(callback);

    // Return unsubscribe function
    return () => {
      this.callbacks[serviceId] = this.callbacks[serviceId].filter(
        (cb) => cb !== callback,
      );

      // If no more subscribers for this service, clean up
      if (this.callbacks[serviceId].length === 0) {
        delete this.callbacks[serviceId];
      }
    };
  }

  public disconnect(): void {
    // In a real implementation, this would close the WebSocket connection
    this.isConnected = false;
    this.callbacks = {};
    console.log("WebSocket connection closed");
  }
}

// Create a singleton instance of the tracking WebSocket
const trackingSocket = new TrackingWebSocket();

/**
 * Updates the location of a service provider
 * @param serviceId The ID of the service being tracked
 * @param providerId The ID of the service provider
 * @param location The current location coordinates of the provider
 * @param status The current status of the service
 * @returns The updated tracking information
 */
export const updateProviderLocation = async (
  serviceId: string,
  providerId: string,
  location: LocationCoordinates,
  destinationLocation: LocationCoordinates,
  status: ServiceStatus,
): Promise<TrackingUpdate> => {
  // In a real implementation, this would make an API call to update the location
  const timestamp = Date.now();

  // Calculate distance and ETA
  const distance = calculateDistance(
    location.lat,
    location.lng,
    destinationLocation.lat,
    destinationLocation.lng,
  );

  const etaMinutes = calculateETA(distance);

  const update: TrackingUpdate = {
    serviceId,
    providerId,
    providerLocation: location,
    destinationLocation,
    timestamp,
    status,
    eta: etaMinutes,
  };

  // Store the update (in a real implementation, this would be in a database)
  trackingUpdates[serviceId] = update;

  return update;
};

/**
 * Gets the latest tracking update for a service
 * @param serviceId The ID of the service being tracked
 * @returns The latest tracking update or null if not found
 */
export const getTrackingUpdate = async (
  serviceId: string,
): Promise<TrackingUpdate | null> => {
  // In a real implementation, this would make an API call to get the latest update
  return trackingUpdates[serviceId] || null;
};

/**
 * Subscribes to real-time tracking updates for a service
 * @param serviceId The ID of the service to track
 * @param callback Function to call when updates are received
 * @returns Unsubscribe function to stop receiving updates
 */
export const subscribeToTrackingUpdates = (
  serviceId: string,
  callback: (update: TrackingUpdate) => void,
): (() => void) => {
  return trackingSocket.subscribe(serviceId, callback);
};

/**
 * Gets the formatted ETA for a service
 * @param serviceId The ID of the service being tracked
 * @returns The formatted ETA string or null if not available
 */
export const getFormattedETA = async (
  serviceId: string,
): Promise<string | null> => {
  const update = await getTrackingUpdate(serviceId);
  if (!update || update.eta === undefined) return null;

  return formatETA(update.eta);
};

/**
 * Determines if a service provider is near the destination
 * @param serviceId The ID of the service being tracked
 * @param thresholdKm The distance threshold in kilometers (default: 0.5)
 * @returns True if the provider is within the threshold distance of the destination
 */
export const isProviderNearDestination = async (
  serviceId: string,
  thresholdKm: number = 0.5,
): Promise<boolean> => {
  const update = await getTrackingUpdate(serviceId);
  if (!update) return false;

  const distance = calculateDistance(
    update.providerLocation.lat,
    update.providerLocation.lng,
    update.destinationLocation.lat,
    update.destinationLocation.lng,
  );

  return distance <= thresholdKm;
};

/**
 * Updates the status of a service
 * @param serviceId The ID of the service being tracked
 * @param status The new status of the service
 * @returns The updated tracking information or null if not found
 */
export const updateServiceStatus = async (
  serviceId: string,
  status: ServiceStatus,
): Promise<TrackingUpdate | null> => {
  const update = trackingUpdates[serviceId];
  if (!update) return null;

  update.status = status;
  update.timestamp = Date.now();

  // Store the update
  trackingUpdates[serviceId] = update;

  return update;
};

/**
 * Simulates movement of a provider towards a destination
 * @param currentLocation The current location of the provider
 * @param destinationLocation The destination location
 * @param speedFactor A factor to control the movement speed (0-1)
 * @returns The new location coordinates
 */
export const simulateProviderMovement = (
  currentLocation: LocationCoordinates,
  destinationLocation: LocationCoordinates,
  speedFactor: number = 0.1,
): LocationCoordinates => {
  // Calculate direction vector towards destination
  const dx = destinationLocation.lat - currentLocation.lat;
  const dy = destinationLocation.lng - currentLocation.lng;

  // Calculate distance
  const distance = Math.sqrt(dx * dx + dy * dy);

  // If already very close to destination, return destination
  if (distance < 0.0001) return destinationLocation;

  // Calculate new position
  const newLat = currentLocation.lat + (dx / distance) * speedFactor;
  const newLng = currentLocation.lng + (dy / distance) * speedFactor;

  return { lat: newLat, lng: newLng };
};

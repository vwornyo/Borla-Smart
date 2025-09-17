// Types
export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  isRead: boolean;
  createdAt: number;
  link?: string;
  relatedEntityId?: string;
  relatedEntityType?: string;
}

export type NotificationType =
  | "service_scheduled"
  | "service_reminder"
  | "service_on_way"
  | "service_completed"
  | "service_cancelled"
  | "payment_success"
  | "payment_failed"
  | "promotion"
  | "system";

// Mock data storage (would be replaced with actual API calls in production)
const notifications: Record<string, Notification[]> = {};

/**
 * Creates a new notification for a user
 * @param userId The ID of the user to notify
 * @param title The notification title
 * @param message The notification message
 * @param type The type of notification
 * @param options Additional notification options
 * @returns The created notification
 */
export const createNotification = async (
  userId: string,
  title: string,
  message: string,
  type: NotificationType,
  options?: {
    link?: string;
    relatedEntityId?: string;
    relatedEntityType?: string;
  },
): Promise<Notification> => {
  // In a real implementation, this would make an API call to create the notification
  const id = `notification-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;

  const notification: Notification = {
    id,
    userId,
    title,
    message,
    type,
    isRead: false,
    createdAt: Date.now(),
    ...options,
  };

  // Initialize the user's notifications array if it doesn't exist
  if (!notifications[userId]) {
    notifications[userId] = [];
  }

  // Add the notification to the user's notifications
  notifications[userId].unshift(notification);

  return notification;
};

/**
 * Gets all notifications for a user
 * @param userId The ID of the user
 * @param options Options for filtering notifications
 * @returns An array of notifications
 */
export const getUserNotifications = async (
  userId: string,
  options?: {
    limit?: number;
    offset?: number;
    includeRead?: boolean;
    types?: NotificationType[];
  },
): Promise<Notification[]> => {
  // In a real implementation, this would make an API call to get the notifications
  const userNotifications = notifications[userId] || [];

  // Apply filters
  let filteredNotifications = userNotifications;

  if (options?.includeRead === false) {
    filteredNotifications = filteredNotifications.filter((n) => !n.isRead);
  }

  if (options?.types && options.types.length > 0) {
    filteredNotifications = filteredNotifications.filter((n) =>
      options.types?.includes(n.type),
    );
  }

  // Apply pagination
  const limit = options?.limit || filteredNotifications.length;
  const offset = options?.offset || 0;

  return filteredNotifications.slice(offset, offset + limit);
};

/**
 * Gets the count of unread notifications for a user
 * @param userId The ID of the user
 * @returns The count of unread notifications
 */
export const getUnreadNotificationCount = async (
  userId: string,
): Promise<number> => {
  const userNotifications = notifications[userId] || [];
  return userNotifications.filter((n) => !n.isRead).length;
};

/**
 * Marks a notification as read
 * @param userId The ID of the user
 * @param notificationId The ID of the notification to mark as read
 * @returns True if the notification was marked as read, false otherwise
 */
export const markNotificationAsRead = async (
  userId: string,
  notificationId: string,
): Promise<boolean> => {
  // In a real implementation, this would make an API call to update the notification
  const userNotifications = notifications[userId] || [];
  const notification = userNotifications.find((n) => n.id === notificationId);

  if (!notification) return false;

  notification.isRead = true;
  return true;
};

/**
 * Marks all notifications for a user as read
 * @param userId The ID of the user
 * @returns The number of notifications marked as read
 */
export const markAllNotificationsAsRead = async (
  userId: string,
): Promise<number> => {
  // In a real implementation, this would make an API call to update the notifications
  const userNotifications = notifications[userId] || [];
  let count = 0;

  userNotifications.forEach((notification) => {
    if (!notification.isRead) {
      notification.isRead = true;
      count++;
    }
  });

  return count;
};

/**
 * Deletes a notification
 * @param userId The ID of the user
 * @param notificationId The ID of the notification to delete
 * @returns True if the notification was deleted, false otherwise
 */
export const deleteNotification = async (
  userId: string,
  notificationId: string,
): Promise<boolean> => {
  // In a real implementation, this would make an API call to delete the notification
  const userNotifications = notifications[userId] || [];
  const index = userNotifications.findIndex((n) => n.id === notificationId);

  if (index === -1) return false;

  userNotifications.splice(index, 1);
  return true;
};

/**
 * Creates a service-related notification
 * @param userId The ID of the user
 * @param serviceId The ID of the service
 * @param status The status of the service
 * @returns The created notification
 */
export const createServiceNotification = async (
  userId: string,
  serviceId: string,
  status: "scheduled" | "reminder" | "on_way" | "completed" | "cancelled",
  serviceDetails?: {
    serviceType?: string;
    date?: string | Date;
    time?: string;
    address?: string;
  },
): Promise<Notification> => {
  let title = "";
  let message = "";
  let type: NotificationType;

  // Format service type if provided
  const serviceTypeText = serviceDetails?.serviceType
    ? getServiceTypeName(serviceDetails.serviceType)
    : "service";

  // Format date and time if provided
  const dateTimeText = serviceDetails?.date
    ? `on ${formatDate(serviceDetails.date)}${serviceDetails.time ? ` during the ${serviceDetails.time} time slot` : ""}`
    : "";

  // Format address if provided
  const addressText = serviceDetails?.address
    ? ` at ${serviceDetails.address}`
    : "";

  switch (status) {
    case "scheduled":
      title = `${serviceTypeText} Scheduled`;
      message = `Your ${serviceTypeText.toLowerCase()} has been scheduled successfully${dateTimeText}${addressText}.`;
      type = "service_scheduled";
      break;
    case "reminder":
      title = `${serviceTypeText} Reminder`;
      message = `Your scheduled ${serviceTypeText.toLowerCase()} is coming up soon${dateTimeText}${addressText}.`;
      type = "service_reminder";
      break;
    case "on_way":
      title = "Service Provider En Route";
      message = `Your service provider is on the way for your ${serviceTypeText.toLowerCase()}${addressText}.`;
      type = "service_on_way";
      break;
    case "completed":
      title = `${serviceTypeText} Completed`;
      message = `Your ${serviceTypeText.toLowerCase()} has been completed. Please rate your experience.`;
      type = "service_completed";
      break;
    case "cancelled":
      title = `${serviceTypeText} Cancelled`;
      message = `Your ${serviceTypeText.toLowerCase()} scheduled${dateTimeText} has been cancelled.`;
      type = "service_cancelled";
      break;
  }

  return createNotification(userId, title, message, type, {
    link: `/history/${serviceId}`,
    relatedEntityId: serviceId,
    relatedEntityType: "service",
  });
};

// Helper function to get service type name
function getServiceTypeName(serviceType: string): string {
  const serviceTypeMap: Record<string, string> = {
    waste_pickup: "Waste Pickup",
    scraps: "Scraps Collection",
    cleaning: "Home Cleaning",
    fumigation: "Fumigation",
    landscaping: "Landscaping",
    painting: "Painting",
    gardening: "Gardening",
    laundry: "Laundry",
    house_help: "House Help",
    plumbing: "Plumbing Service",
  };

  return serviceTypeMap[serviceType] || serviceType;
}

// Helper function to format date
function formatDate(date: Date | string): string {
  if (typeof date === "string") {
    date = new Date(date);
  }
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

/**
 * Creates real-time notifications for service updates
 * @param userId The ID of the user to notify
 * @param serviceId The ID of the service
 * @param status The current service status
 * @param providerInfo Information about the service provider
 * @returns The created notification
 */
export const createRealTimeServiceNotification = async (
  userId: string,
  serviceId: string,
  status:
    | "provider_assigned"
    | "en_route"
    | "arriving"
    | "in_progress"
    | "completed",
  providerInfo?: {
    name: string;
    eta?: string;
    location?: string;
  },
): Promise<Notification> => {
  let title = "";
  let message = "";
  let type: NotificationType;

  switch (status) {
    case "provider_assigned":
      title = "Service Provider Assigned";
      message = `${providerInfo?.name || "A service provider"} has been assigned to your service. They will contact you shortly.`;
      type = "service_scheduled";
      break;
    case "en_route":
      title = "Provider En Route";
      message = `${providerInfo?.name || "Your service provider"} is on the way. ETA: ${providerInfo?.eta || "15 minutes"}.`;
      type = "service_on_way";
      break;
    case "arriving":
      title = "Provider Arriving Soon";
      message = `${providerInfo?.name || "Your service provider"} will arrive in the next 5 minutes.`;
      type = "service_on_way";
      break;
    case "in_progress":
      title = "Service In Progress";
      message = `${providerInfo?.name || "Your service provider"} has started working on your service.`;
      type = "service_scheduled";
      break;
    case "completed":
      title = "Service Completed";
      message = `Your service has been completed successfully. Please rate your experience.`;
      type = "service_completed";
      break;
  }

  return createNotification(userId, title, message, type, {
    link: `/tracking/${serviceId}`,
    relatedEntityId: serviceId,
    relatedEntityType: "service",
  });
};

/**
 * Creates AI-powered recommendation notifications
 * @param userId The ID of the user to notify
 * @param recommendations Array of AI recommendations
 * @returns The created notification
 */
export const createAIRecommendationNotification = async (
  userId: string,
  recommendations: {
    type: string;
    reason: string;
    savings?: number;
  }[],
): Promise<Notification> => {
  const primaryRecommendation = recommendations[0];
  const title = "Smart Service Recommendations";
  const message = `Based on your usage patterns, we recommend ${primaryRecommendation.type}. ${primaryRecommendation.reason}${primaryRecommendation.savings ? ` Potential savings: ${primaryRecommendation.savings}` : ""}`;

  return createNotification(userId, title, message, "system", {
    link: "/services",
    relatedEntityId: "ai-recommendations",
    relatedEntityType: "recommendation",
  });
};

// Add some mock notifications for testing
export const addMockNotifications = (userId: string): void => {
  createNotification(
    userId,
    "Waste Collection Reminder",
    "Your scheduled waste collection is tomorrow at 10:00 AM.",
    "service_reminder",
    { relatedEntityId: "SRV-001", relatedEntityType: "service" },
  );

  createNotification(
    userId,
    "Payment Successful",
    "Your payment of $29.99 for waste collection service has been processed.",
    "payment_success",
    { relatedEntityId: "PMT-001", relatedEntityType: "payment" },
  );

  createNotification(
    userId,
    "Special Offer",
    "Get 20% off your next home cleaning service. Limited time offer!",
    "promotion",
    { link: "/services" },
  );

  // Add AI recommendation notification
  createAIRecommendationNotification(userId, [
    {
      type: "Weekly Waste Collection",
      reason: "Your waste volume has increased by 30% this month",
      savings: 15,
    },
  ]);

  // Add real-time service notification
  createRealTimeServiceNotification(userId, "SRV-002", "en_route", {
    name: "John Mensah",
    eta: "12 minutes",
    location: "2.3 km away",
  });
};

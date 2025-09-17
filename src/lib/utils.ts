import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Format currency with currency symbol
export function formatCurrency(amount: number, currency: string = "$"): string {
  return `${currency}${amount.toFixed(2)}`;
}

// Format date to a readable string
export function formatDate(date: Date | string): string {
  if (typeof date === "string") {
    date = new Date(date);
  }
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

// Format time to a readable string
export function formatTime(date: Date | string): string {
  if (typeof date === "string") {
    date = new Date(date);
  }
  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

// Get service icon name from service type
export function getServiceTypeIcon(serviceType: string): string {
  const serviceTypeMap: Record<string, string> = {
    waste_pickup: "Trash2",
    scraps: "Leaf",
    cleaning: "Sparkles",
    fumigation: "Bug",
    landscaping: "Flower",
    painting: "Paintbrush",
    gardening: "Scissors",
    laundry: "Shirt",
    house_help: "Home",
    plumbing: "Droplet",
  };

  return serviceTypeMap[serviceType] || "Package";
}

// Get human-readable service type name
export function getServiceTypeName(serviceType: string): string {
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

// Get service icon component based on service type
export function getServiceIcon(serviceType: string) {
  const iconMap: Record<string, string> = {
    "Waste Pickup": "Trash2",
    "Home Cleaning": "Sparkles",
    "Garden Maintenance": "Scissors",
    "Plumbing Service": "Droplet",
    "Scraps Collection": "Leaf",
    Fumigation: "Bug",
    Landscaping: "Flower",
    Painting: "Paintbrush",
    Gardening: "Scissors",
    Laundry: "Shirt",
    "House Help": "Home",
  };

  return iconMap[serviceType] || "Calendar";
}

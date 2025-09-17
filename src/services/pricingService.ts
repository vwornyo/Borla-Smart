// Pricing calculation service for Borla platform

export interface PricingFactors {
  serviceType: string;
  // Volume factors
  volume?: number; // in cubic meters for waste collection
  // Distance factors
  distance?: number; // in kilometers
  pickupLocation?: {
    lat: number;
    lng: number;
  };
  // Area size factors
  areaSize?: number; // in square meters for cleaning, gardening, etc.
  // Time factors
  duration?: number; // in hours
  frequency: string; // one-time, daily, weekly, bi-weekly, monthly
  // Size tier selection
  sizeTier?: "small" | "medium" | "large";
  // Selected add-ons
  selectedAddOns?: string[];
  // Sub-type selection (for services with sub-types like water supply)
  subType?: string;
  // Coupon code
  couponCode?: string;
}

export interface PricingResult {
  basePrice: number;
  volumeCharge: number;
  distanceCharge: number;
  areaSizeCharge: number;
  timeCharge: number;
  frequencyDiscount: number;
  addOnCharges: number;
  couponDiscount: number;
  totalPrice: number;
  currency: string;
  breakdown: string[];
  selectedAddOns?: Array<{
    id: string;
    name: string;
    price: number;
  }>;
  couponValidation?: {
    discount: number;
    isValid: boolean;
    message: string;
  };
}

// Service type definitions with required pricing factors
export interface ServiceTypeConfig {
  requiresVolume: boolean;
  requiresAreaSize: boolean;
  requiresDuration: boolean;
  basePrice: number;
  description: string;
  icon: string; // Icon name from lucide-react
  sizeTiers?: {
    small: { name: string; price: number };
    medium: { name: string; price: number };
    large: { name: string; price: number };
  };
  addOns?: Array<{
    id: string;
    name: string;
    price: number;
    description: string;
  }>;
  subTypes?: Array<{
    id: string;
    name: string;
    description: string;
  }>;
  isReversePricing?: boolean; // For services like scrap mart where money flows to the customer
}

// Service type configurations
export const SERVICE_TYPES: Record<string, ServiceTypeConfig> = {
  waste_pickup: {
    requiresVolume: true,
    requiresAreaSize: false,
    requiresDuration: false,
    basePrice: 15.0,
    description: "Regular waste collection and disposal services",
    icon: "Trash2",
    sizeTiers: {
      small: { name: "Small (1-2 bags)", price: 5.0 },
      medium: { name: "Medium (3-5 bags)", price: 8.0 },
      large: { name: "Large (6+ bags)", price: 12.0 },
    },
    addOns: [
      {
        id: "additional_bag",
        name: "Additional Bag",
        price: 2.0,
        description: "Per additional bag",
      },
      {
        id: "special_waste",
        name: "Special Waste Disposal",
        price: 10.0,
        description: "Hazardous material handling",
      },
    ],
  },
  scraps: {
    requiresVolume: true,
    requiresAreaSize: false,
    requiresDuration: false,
    basePrice: 12.0,
    description: "Food scraps and organic waste collection",
    icon: "Leaf",
    sizeTiers: {
      small: { name: "Small (up to 5kg)", price: 4.0 },
      medium: { name: "Medium (5-15kg)", price: 8.0 },
      large: { name: "Large (15kg+)", price: 12.0 },
    },
    addOns: [
      {
        id: "sorting",
        name: "Waste Sorting",
        price: 3.0,
        description: "Sorting of recyclables",
      },
    ],
  },
  cleaning: {
    requiresVolume: false,
    requiresAreaSize: true,
    requiresDuration: true,
    basePrice: 25.0,
    description: "Professional home cleaning services",
    icon: "Sparkles",
    sizeTiers: {
      small: { name: "Small Room (10-20 sqm)", price: 20.0 },
      medium: { name: "Medium Room (20-50 sqm)", price: 30.0 },
      large: { name: "Large Room (50+ sqm)", price: 50.0 },
    },
    addOns: [
      {
        id: "carpet_cleaning",
        name: "Carpet Cleaning",
        price: 10.0,
        description: "Deep carpet cleaning",
      },
      {
        id: "window_cleaning",
        name: "Window Cleaning",
        price: 5.0,
        description: "Interior and exterior",
      },
      {
        id: "ceiling_dusting",
        name: "High-Ceiling Dusting",
        price: 7.0,
        description: "For hard to reach areas",
      },
    ],
  },
  fumigation: {
    requiresVolume: false,
    requiresAreaSize: true,
    requiresDuration: false,
    basePrice: 40.0,
    description: "Pest control and fumigation services",
    icon: "Bug",
    sizeTiers: {
      small: { name: "Small Area (up to 50 sqm)", price: 30.0 },
      medium: { name: "Medium Area (50-100 sqm)", price: 45.0 },
      large: { name: "Large Area (100+ sqm)", price: 60.0 },
    },
    addOns: [
      {
        id: "rodent_control",
        name: "Rodent Control",
        price: 15.0,
        description: "Additional rodent treatment",
      },
      {
        id: "follow_up",
        name: "Follow-up Treatment",
        price: 20.0,
        description: "Second treatment after 2 weeks",
      },
    ],
  },
  landscaping: {
    requiresVolume: false,
    requiresAreaSize: true,
    requiresDuration: true,
    basePrice: 35.0,
    description: "Professional landscaping and garden design",
    icon: "Flower",
    sizeTiers: {
      small: { name: "Small Garden (up to 50 sqm)", price: 30.0 },
      medium: { name: "Medium Garden (50-150 sqm)", price: 45.0 },
      large: { name: "Large Garden (150+ sqm)", price: 60.0 },
    },
    addOns: [
      {
        id: "lawn_mowing",
        name: "Lawn Mowing",
        price: 15.0,
        description: "Grass cutting service",
      },
      {
        id: "tree_trimming",
        name: "Tree Trimming",
        price: 20.0,
        description: "Pruning and shaping",
      },
      {
        id: "flower_bed",
        name: "Flower Bed Installation",
        price: 25.0,
        description: "New flower bed setup",
      },
    ],
  },
  painting: {
    requiresVolume: false,
    requiresAreaSize: true,
    requiresDuration: true,
    basePrice: 45.0,
    description: "Interior and exterior painting services",
    icon: "Paintbrush",
    sizeTiers: {
      small: { name: "Small Area (up to 30 sqm)", price: 35.0 },
      medium: { name: "Medium Area (30-80 sqm)", price: 50.0 },
      large: { name: "Large Area (80+ sqm)", price: 75.0 },
    },
    addOns: [
      {
        id: "premium_paint",
        name: "Premium Paint",
        price: 10.0,
        description: "Higher quality paint",
      },
      {
        id: "texture_work",
        name: "Texture Work",
        price: 15.0,
        description: "Textured wall finishes",
      },
    ],
  },
  gardening: {
    requiresVolume: false,
    requiresAreaSize: true,
    requiresDuration: true,
    basePrice: 30.0,
    description: "Garden maintenance and plant care",
    icon: "Scissors",
    sizeTiers: {
      small: { name: "Small Garden (up to 30 sqm)", price: 25.0 },
      medium: { name: "Medium Garden (30-80 sqm)", price: 35.0 },
      large: { name: "Large Garden (80+ sqm)", price: 50.0 },
    },
    addOns: [
      {
        id: "plant_fertilizing",
        name: "Plant Fertilizing",
        price: 8.0,
        description: "Nutrient application",
      },
      {
        id: "weed_removal",
        name: "Weed Removal",
        price: 12.0,
        description: "Thorough weeding service",
      },
    ],
  },
  laundry: {
    requiresVolume: true,
    requiresAreaSize: false,
    requiresDuration: false,
    basePrice: 20.0,
    description: "Laundry and dry cleaning services",
    icon: "Shirt",
    sizeTiers: {
      small: { name: "Small Load (1-5 items)", price: 15.0 },
      medium: { name: "Medium Load (6-15 items)", price: 25.0 },
      large: { name: "Large Load (16+ items)", price: 35.0 },
    },
    addOns: [
      {
        id: "dry_cleaning",
        name: "Dry Cleaning",
        price: 8.0,
        description: "Per item",
      },
      {
        id: "ironing",
        name: "Ironing Service",
        price: 5.0,
        description: "Per item",
      },
    ],
  },
  house_help: {
    requiresVolume: false,
    requiresAreaSize: false,
    requiresDuration: true,
    basePrice: 18.0,
    description: "Household assistance and chores",
    icon: "Home",
    sizeTiers: {
      small: { name: "2 Hours", price: 15.0 },
      medium: { name: "4 Hours", price: 25.0 },
      large: { name: "8 Hours", price: 45.0 },
    },
    addOns: [
      {
        id: "cooking",
        name: "Cooking Service",
        price: 10.0,
        description: "Meal preparation",
      },
      {
        id: "childcare",
        name: "Childcare",
        price: 15.0,
        description: "Child supervision",
      },
    ],
  },
  septic_tank: {
    requiresVolume: true,
    requiresAreaSize: false,
    requiresDuration: false,
    basePrice: 50.0,
    description: "Septic tank emptying and cleaning",
    icon: "Droplets",
    sizeTiers: {
      small: { name: "Small Tank (up to 1000L)", price: 40.0 },
      medium: { name: "Medium Tank (1000-3000L)", price: 60.0 },
      large: { name: "Large Tank (3000L+)", price: 90.0 },
    },
    addOns: [
      {
        id: "disinfection",
        name: "Disinfection Service",
        price: 15.0,
        description: "Tank disinfection",
      },
      {
        id: "inspection",
        name: "System Inspection",
        price: 20.0,
        description: "Full system check",
      },
    ],
  },
  water_supply: {
    requiresVolume: true,
    requiresAreaSize: false,
    requiresDuration: false,
    basePrice: 30.0,
    description: "Water supply services",
    icon: "Droplet",
    sizeTiers: {
      small: { name: "Small Delivery (up to 500L)", price: 25.0 },
      medium: { name: "Medium Delivery (500-2000L)", price: 40.0 },
      large: { name: "Large Delivery (2000L+)", price: 60.0 },
    },
    addOns: [
      {
        id: "water_testing",
        name: "Water Quality Testing",
        price: 10.0,
        description: "Basic quality test",
      },
      {
        id: "filtration",
        name: "Water Filtration",
        price: 15.0,
        description: "Basic filtration service",
      },
    ],
    subTypes: [
      {
        id: "tank",
        name: "Tank Water",
        description: "Bulk water delivery to tanks",
      },
      {
        id: "dispenser",
        name: "Dispenser Refill",
        description: "Water dispenser refill service",
      },
      {
        id: "bottle",
        name: "Bottled Water",
        description: "Bottled water delivery",
      },
      {
        id: "sachet",
        name: "Sachet Water",
        description: "Sachet water delivery",
      },
    ],
  },
  scrap_mart: {
    requiresVolume: true,
    requiresAreaSize: false,
    requiresDuration: false,
    basePrice: 0.0, // Base price is 0 as this is a buying service
    description: "Scrap collection and auction marketplace",
    icon: "Recycle",
    sizeTiers: {
      small: { name: "Small Collection (up to 10kg)", price: 0.0 },
      medium: { name: "Medium Collection (10-50kg)", price: 0.0 },
      large: { name: "Large Collection (50kg+)", price: 0.0 },
    },
    addOns: [
      {
        id: "sorting",
        name: "Sorting Service",
        price: 5.0,
        description: "Material sorting",
      },
      {
        id: "valuation",
        name: "Scrap Valuation",
        price: 3.0,
        description: "Professional valuation",
      },
    ],
    isReversePricing: true, // This indicates that money flows to the customer, not from them
  },
};

// Base prices for different service types
const BASE_PRICES: Record<string, number> = {
  waste_pickup: 15.0,
  scraps: 12.0,
  cleaning: 25.0,
  fumigation: 40.0,
  landscaping: 35.0,
  painting: 45.0,
  gardening: 30.0,
  laundry: 20.0,
  house_help: 18.0,
  septic_tank: 50.0,
  water_supply: 30.0,
  scrap_mart: 0.0,
};

// Rate multipliers for different factors
const VOLUME_RATE = 5.0; // per cubic meter
const AREA_SIZE_RATE = 0.1; // per square meter
const TIME_RATE = 10.0; // per hour

// Distance-based surcharge bands
const DISTANCE_BANDS = [
  { maxDistance: 5, surcharge: 2.0 }, // 0-5 km: $2
  { maxDistance: 10, surcharge: 4.0 }, // 6-10 km: $4
  { maxDistance: 15, surcharge: 6.0 }, // 11-15 km: $6
  { maxDistance: 20, surcharge: 8.0 }, // 16-20 km: $8
  { maxDistance: 25, surcharge: 10.0 }, // 21-25 km: $10
  { maxDistance: Infinity, surcharge: 15.0 }, // 26+ km: $15
];

// Available coupon codes
const COUPON_CODES: Record<
  string,
  { discount: number; description: string; serviceTypes?: string[] }
> = {
  CLEAN5: {
    discount: 5.0,
    description: "$5 off on cleaning services",
    serviceTypes: ["cleaning"],
  },
  WELCOME10: { discount: 10.0, description: "$10 off your first service" },
  GREEN20: {
    discount: 20.0,
    description: "$20 off for eco-friendly services",
    serviceTypes: ["waste_pickup", "scraps", "scrap_mart"],
  },
  WATER15: {
    discount: 15.0,
    description: "$15 off water supply services",
    serviceTypes: ["water_supply"],
  },
};

// Frequency discount percentages
const FREQUENCY_DISCOUNTS: Record<string, number> = {
  "one-time": 0,
  daily: 0.25, // 25% discount for daily services
  weekly: 0.15, // 15% discount for weekly services
  "bi-weekly": 0.1, // 10% discount for bi-weekly services
  monthly: 0.05, // 5% discount for monthly services
};

/**
 * Get the human-readable name for a service type
 */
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
    septic_tank: "Septic Tank Emptying",
    water_supply: "Water Supply",
    scrap_mart: "Scrap Mart",
  };

  return serviceTypeMap[serviceType] || serviceType;
}

/**
 * Calculate distance-based surcharge based on distance bands
 */
export function calculateDistanceSurcharge(distance: number): number {
  for (const band of DISTANCE_BANDS) {
    if (distance <= band.maxDistance) {
      return band.surcharge;
    }
  }
  return DISTANCE_BANDS[DISTANCE_BANDS.length - 1].surcharge; // Default to highest surcharge
}

/**
 * Validate and apply coupon code
 */
export function applyCouponCode(
  couponCode: string,
  serviceType: string,
): { discount: number; isValid: boolean; message: string } {
  // If no coupon code provided
  if (!couponCode) {
    return { discount: 0, isValid: false, message: "" };
  }

  const coupon = COUPON_CODES[couponCode];
  if (!coupon) {
    return {
      discount: 0,
      isValid: false,
      message: "Invalid coupon code",
    };
  }

  // Check if coupon is restricted to specific service types
  if (coupon.serviceTypes && !coupon.serviceTypes.includes(serviceType)) {
    return {
      discount: 0,
      isValid: false,
      message: `This coupon is not valid for ${getServiceTypeName(serviceType)} services`,
    };
  }

  return {
    discount: coupon.discount,
    isValid: true,
    message: `${coupon.discount.toFixed(2)} discount applied!`,
  };
}

/**
 * Get available add-ons for a service type
 */
export function getServiceAddOns(serviceType: string) {
  return SERVICE_TYPES[serviceType]?.addOns || [];
}

/**
 * Calculate price for selected add-ons
 */
export function calculateAddOnCharges(
  serviceType: string,
  selectedAddOns: string[] = [],
): {
  total: number;
  items: Array<{ id: string; name: string; price: number }>;
} {
  const addOns = SERVICE_TYPES[serviceType]?.addOns || [];
  let total = 0;
  const items: Array<{ id: string; name: string; price: number }> = [];

  for (const addOnId of selectedAddOns) {
    const addOn = addOns.find((a) => a.id === addOnId);
    if (addOn) {
      total += addOn.price;
      items.push({
        id: addOn.id,
        name: addOn.name,
        price: addOn.price,
      });
    }
  }

  return { total, items };
}

/**
 * Calculate the price for a service based on various factors
 */
export function calculatePrice(factors: PricingFactors): PricingResult {
  const {
    serviceType,
    volume = 0,
    distance = 0,
    areaSize = 0,
    duration = 1,
    frequency,
    sizeTier,
    selectedAddOns = [],
    couponCode,
  } = factors;

  // Get service configuration
  const serviceConfig = SERVICE_TYPES[serviceType];

  // Determine base price based on size tier if available, otherwise use default base price
  let basePrice = BASE_PRICES[serviceType] || 20.0; // Default to 20 if service type not found

  if (sizeTier && serviceConfig?.sizeTiers?.[sizeTier]) {
    basePrice = serviceConfig.sizeTiers[sizeTier].price;
  }

  // Calculate charges based on factors
  const volumeCharge = volume * VOLUME_RATE;

  // Use distance bands for surcharge instead of linear rate
  const distanceCharge = calculateDistanceSurcharge(distance);

  const areaSizeCharge = areaSize * AREA_SIZE_RATE;
  const timeCharge = duration * TIME_RATE;

  // Calculate add-on charges
  const addOnResult = calculateAddOnCharges(serviceType, selectedAddOns);
  const addOnCharges = addOnResult.total;

  // Apply coupon discount if valid
  const couponResult = couponCode
    ? applyCouponCode(couponCode, serviceType)
    : { discount: 0, isValid: false, message: "" };
  const couponDiscount = couponResult.discount;

  // Calculate frequency discount
  const subtotal =
    basePrice +
    volumeCharge +
    distanceCharge +
    areaSizeCharge +
    timeCharge +
    addOnCharges;
  const frequencyDiscount = subtotal * (FREQUENCY_DISCOUNTS[frequency] || 0);

  // Calculate total price
  const totalPrice = subtotal - frequencyDiscount - couponDiscount;

  // Create breakdown for transparency
  const breakdown = [`Base price: ${basePrice.toFixed(2)}`];

  if (volumeCharge > 0) {
    breakdown.push(`Volume charge (${volume} m³): ${volumeCharge.toFixed(2)}`);
  }

  if (distanceCharge > 0) {
    breakdown.push(
      `Distance surcharge (${distance} km): ${distanceCharge.toFixed(2)}`,
    );
  }

  if (areaSizeCharge > 0) {
    breakdown.push(
      `Area size charge (${areaSize} m²): ${areaSizeCharge.toFixed(2)}`,
    );
  }

  if (timeCharge > 0) {
    breakdown.push(`Time charge (${duration} hr): ${timeCharge.toFixed(2)}`);
  }

  if (addOnCharges > 0) {
    breakdown.push(`Add-on services: ${addOnCharges.toFixed(2)}`);
    // Add individual add-ons to breakdown
    addOnResult.items.forEach((item) => {
      breakdown.push(`  - ${item.name}: ${item.price.toFixed(2)}`);
    });
  }

  if (frequencyDiscount > 0) {
    const discountPercent = FREQUENCY_DISCOUNTS[frequency] * 100;
    breakdown.push(
      `Frequency discount (${discountPercent}%): -${frequencyDiscount.toFixed(2)}`,
    );
  }

  if (couponDiscount > 0) {
    breakdown.push(
      `Coupon discount (${couponCode}): -${couponDiscount.toFixed(2)}`,
    );
  }

  return {
    basePrice,
    volumeCharge,
    distanceCharge,
    areaSizeCharge,
    timeCharge,
    frequencyDiscount,
    addOnCharges,
    couponDiscount,
    totalPrice,
    currency: "USD",
    breakdown,
    selectedAddOns: addOnResult.items,
    couponValidation: couponResult,
  };
}

/**
 * Calculate distance between two coordinates using the Haversine formula
 */
export function calculateDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;

  return parseFloat(distance.toFixed(2)); // Return distance in km with 2 decimal places
}

// Convert degrees to radians
function toRad(degrees: number): number {
  return degrees * (Math.PI / 180);
}

/**
 * Get user's current location
 */
export function getCurrentLocation(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Geolocation is not supported by your browser"));
      return;
    }

    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: true,
      timeout: 5000,
      maximumAge: 0,
    });
  });
}

/**
 * Get a formatted address from coordinates using reverse geocoding
 * Note: In a real implementation, this would use a geocoding service API
 */
export function getAddressFromCoordinates(
  lat: number,
  lng: number,
): Promise<string> {
  // This is a mock implementation
  // In a real app, you would use Google Maps Geocoding API or similar
  return new Promise((resolve) => {
    // Simulate API call delay
    setTimeout(() => {
      resolve(`${lat.toFixed(4)}, ${lng.toFixed(4)} (Approximate Address)`);
    }, 500);
  });
}

/**
 * Get coordinates from an address using geocoding
 * Note: In a real implementation, this would use a geocoding service API
 */
export function getCoordinatesFromAddress(
  address: string,
): Promise<{ lat: number; lng: number }> {
  // This is a mock implementation
  // In a real app, you would use Google Maps Geocoding API or similar
  return new Promise((resolve) => {
    // Simulate API call delay
    setTimeout(() => {
      // Generate random coordinates near Accra, Ghana
      const lat = 5.6037 + (Math.random() - 0.5) * 0.1;
      const lng = -0.187 + (Math.random() - 0.5) * 0.1;
      resolve({ lat, lng });
    }, 500);
  });
}

/**
 * Get estimated time of arrival based on distance and average speed
 * @param distance Distance in kilometers
 * @param averageSpeed Average speed in km/h (default: 30 km/h for urban areas)
 * @returns ETA in minutes
 */
export function calculateETA(
  distance: number,
  averageSpeed: number = 30,
): number {
  // Time = Distance / Speed (in hours)
  const timeInHours = distance / averageSpeed;
  // Convert to minutes
  const timeInMinutes = timeInHours * 60;
  return Math.round(timeInMinutes);
}

/**
 * Format ETA in a human-readable format
 * @param etaMinutes ETA in minutes
 * @returns Formatted ETA string
 */
export function formatETA(etaMinutes: number): string {
  if (etaMinutes < 1) {
    return "Less than a minute";
  } else if (etaMinutes === 1) {
    return "1 minute";
  } else if (etaMinutes < 60) {
    return `${etaMinutes} minutes`;
  } else {
    const hours = Math.floor(etaMinutes / 60);
    const minutes = etaMinutes % 60;
    if (minutes === 0) {
      return `${hours} hour${hours > 1 ? "s" : ""}`;
    } else {
      return `${hours} hour${hours > 1 ? "s" : ""} and ${minutes} minute${minutes > 1 ? "s" : ""}`;
    }
  }
}

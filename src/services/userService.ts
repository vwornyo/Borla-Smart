// Types
export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  bio?: string;
  avatar?: string;
  memberSince: string;
  serviceCount: number;
  addresses?: UserAddress[];
  paymentMethods?: PaymentMethod[];
  preferences?: UserPreferences;
}

export interface UserAddress {
  id: string;
  userId: string;
  label: string; // e.g., "Home", "Work", etc.
  address: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
  coordinates?: {
    lat: number;
    lng: number;
  };
}

export interface PaymentMethod {
  id: string;
  userId: string;
  type: "credit_card" | "mobile_money" | "bank_account" | "wallet";
  lastFour: string;
  expiryDate?: string;
  cardBrand?: string;
  holderName: string;
  isDefault: boolean;
}

export interface UserPreferences {
  emailNotifications: boolean;
  smsNotifications: boolean;
  pushNotifications: boolean;
  marketingEmails: boolean;
  serviceUpdates: boolean;
  promotionalOffers: boolean;
  language: string;
  theme: "light" | "dark" | "system";
}

// Mock data storage (would be replaced with actual API calls in production)
const users: Record<string, UserProfile> = {};
const addresses: Record<string, UserAddress[]> = {};
const paymentMethods: Record<string, PaymentMethod[]> = {};

// Initialize with a mock user
const initializeMockUser = () => {
  const userId = "user-123";

  // Create mock user profile
  users[userId] = {
    id: userId,
    name: "John Doe",
    email: "john.doe@example.com",
    phone: "+233 50 123 4567",
    address: "123 Main Street, Accra, Ghana",
    bio: "Environmentally conscious homeowner looking for reliable waste management services.",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=john",
    memberSince: "January 2023",
    serviceCount: 12,
    preferences: {
      emailNotifications: true,
      smsNotifications: true,
      pushNotifications: true,
      marketingEmails: false,
      serviceUpdates: true,
      promotionalOffers: false,
      language: "en",
      theme: "light",
    },
  };

  // Create mock addresses
  addresses[userId] = [
    {
      id: "addr-1",
      userId,
      label: "Home",
      address: "123 Main Street",
      city: "Accra",
      state: "Greater Accra",
      postalCode: "00233",
      country: "Ghana",
      isDefault: true,
      coordinates: {
        lat: 5.6037,
        lng: -0.187,
      },
    },
    {
      id: "addr-2",
      userId,
      label: "Work",
      address: "456 Business Avenue",
      city: "Accra",
      state: "Greater Accra",
      postalCode: "00233",
      country: "Ghana",
      isDefault: false,
      coordinates: {
        lat: 5.5557,
        lng: -0.196,
      },
    },
  ];

  // Create mock payment methods
  paymentMethods[userId] = [
    {
      id: "pm-1",
      userId,
      type: "credit_card",
      lastFour: "4242",
      expiryDate: "12/2025",
      cardBrand: "Visa",
      holderName: "John Doe",
      isDefault: true,
    },
    {
      id: "pm-2",
      userId,
      type: "mobile_money",
      lastFour: "4567",
      holderName: "John Doe",
      isDefault: false,
    },
  ];
};

// Initialize mock data
initializeMockUser();

/**
 * Gets a user profile by ID
 * @param userId The ID of the user
 * @returns The user profile or null if not found
 */
export const getUserProfile = async (
  userId: string,
): Promise<UserProfile | null> => {
  // In a real implementation, this would make an API call to get the user profile
  return users[userId] || null;
};

/**
 * Creates a new user profile
 * @param userData The user data to create
 * @returns The created user profile
 */
export const createUserProfile = async (
  userData: Omit<UserProfile, "id" | "memberSince" | "serviceCount">,
): Promise<UserProfile> => {
  // In a real implementation, this would make an API call to create the user profile
  const id = `user-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;

  const newUser: UserProfile = {
    id,
    ...userData,
    memberSince: new Date().toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    }),
    serviceCount: 0,
  };

  users[id] = newUser;

  return newUser;
};

/**
 * Updates a user profile
 * @param userId The ID of the user to update
 * @param userData The user data to update
 * @returns The updated user profile or null if not found
 */
export const updateUserProfile = async (
  userId: string,
  userData: Partial<Omit<UserProfile, "id" | "memberSince" | "serviceCount">>,
): Promise<UserProfile | null> => {
  // In a real implementation, this would make an API call to update the user profile
  const user = users[userId];
  if (!user) return null;

  const updatedUser = {
    ...user,
    ...userData,
  };

  users[userId] = updatedUser;

  return updatedUser;
};

/**
 * Gets all addresses for a user
 * @param userId The ID of the user
 * @returns An array of user addresses
 */
export const getUserAddresses = async (
  userId: string,
): Promise<UserAddress[]> => {
  // In a real implementation, this would make an API call to get the user addresses
  return addresses[userId] || [];
};

/**
 * Adds a new address for a user
 * @param userId The ID of the user
 * @param addressData The address data to add
 * @returns The created address
 */
export const addUserAddress = async (
  userId: string,
  addressData: Omit<UserAddress, "id" | "userId">,
): Promise<UserAddress> => {
  // In a real implementation, this would make an API call to add the address
  const id = `addr-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;

  const newAddress: UserAddress = {
    id,
    userId,
    ...addressData,
  };

  // Initialize the user's addresses array if it doesn't exist
  if (!addresses[userId]) {
    addresses[userId] = [];
  }

  // If this is the first address or it's set as default, update other addresses
  if (newAddress.isDefault || addresses[userId].length === 0) {
    addresses[userId] = addresses[userId].map((addr) => ({
      ...addr,
      isDefault: false,
    }));
    newAddress.isDefault = true;
  }

  addresses[userId].push(newAddress);

  return newAddress;
};

/**
 * Updates an address for a user
 * @param userId The ID of the user
 * @param addressId The ID of the address to update
 * @param addressData The address data to update
 * @returns The updated address or null if not found
 */
export const updateUserAddress = async (
  userId: string,
  addressId: string,
  addressData: Partial<Omit<UserAddress, "id" | "userId">>,
): Promise<UserAddress | null> => {
  // In a real implementation, this would make an API call to update the address
  const userAddresses = addresses[userId] || [];
  const index = userAddresses.findIndex((addr) => addr.id === addressId);

  if (index === -1) return null;

  const updatedAddress = {
    ...userAddresses[index],
    ...addressData,
  };

  // If this address is being set as default, update other addresses
  if (addressData.isDefault) {
    addresses[userId] = userAddresses.map((addr) => ({
      ...addr,
      isDefault: addr.id === addressId,
    }));
  } else {
    userAddresses[index] = updatedAddress;
    addresses[userId] = userAddresses;
  }

  return updatedAddress;
};

/**
 * Deletes an address for a user
 * @param userId The ID of the user
 * @param addressId The ID of the address to delete
 * @returns True if the address was deleted, false otherwise
 */
export const deleteUserAddress = async (
  userId: string,
  addressId: string,
): Promise<boolean> => {
  // In a real implementation, this would make an API call to delete the address
  const userAddresses = addresses[userId] || [];
  const index = userAddresses.findIndex((addr) => addr.id === addressId);

  if (index === -1) return false;

  const isDefault = userAddresses[index].isDefault;

  userAddresses.splice(index, 1);
  addresses[userId] = userAddresses;

  // If the deleted address was the default, set a new default if there are any addresses left
  if (isDefault && userAddresses.length > 0) {
    userAddresses[0].isDefault = true;
  }

  return true;
};

/**
 * Gets all payment methods for a user
 * @param userId The ID of the user
 * @returns An array of payment methods
 */
export const getUserPaymentMethods = async (
  userId: string,
): Promise<PaymentMethod[]> => {
  // In a real implementation, this would make an API call to get the payment methods
  return paymentMethods[userId] || [];
};

/**
 * Adds a new payment method for a user
 * @param userId The ID of the user
 * @param paymentData The payment method data to add
 * @returns The created payment method
 */
export const addUserPaymentMethod = async (
  userId: string,
  paymentData: Omit<PaymentMethod, "id" | "userId">,
): Promise<PaymentMethod> => {
  // In a real implementation, this would make an API call to add the payment method
  const id = `pm-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;

  const newPaymentMethod: PaymentMethod = {
    id,
    userId,
    ...paymentData,
  };

  // Initialize the user's payment methods array if it doesn't exist
  if (!paymentMethods[userId]) {
    paymentMethods[userId] = [];
  }

  // If this is the first payment method or it's set as default, update other payment methods
  if (newPaymentMethod.isDefault || paymentMethods[userId].length === 0) {
    paymentMethods[userId] = paymentMethods[userId].map((method) => ({
      ...method,
      isDefault: false,
    }));
    newPaymentMethod.isDefault = true;
  }

  paymentMethods[userId].push(newPaymentMethod);

  return newPaymentMethod;
};

/**
 * Updates a payment method for a user
 * @param userId The ID of the user
 * @param paymentId The ID of the payment method to update
 * @param paymentData The payment method data to update
 * @returns The updated payment method or null if not found
 */
export const updateUserPaymentMethod = async (
  userId: string,
  paymentId: string,
  paymentData: Partial<Omit<PaymentMethod, "id" | "userId">>,
): Promise<PaymentMethod | null> => {
  // In a real implementation, this would make an API call to update the payment method
  const userPaymentMethods = paymentMethods[userId] || [];
  const index = userPaymentMethods.findIndex(
    (method) => method.id === paymentId,
  );

  if (index === -1) return null;

  const updatedPaymentMethod = {
    ...userPaymentMethods[index],
    ...paymentData,
  };

  // If this payment method is being set as default, update other payment methods
  if (paymentData.isDefault) {
    paymentMethods[userId] = userPaymentMethods.map((method) => ({
      ...method,
      isDefault: method.id === paymentId,
    }));
  } else {
    userPaymentMethods[index] = updatedPaymentMethod;
    paymentMethods[userId] = userPaymentMethods;
  }

  return updatedPaymentMethod;
};

/**
 * Deletes a payment method for a user
 * @param userId The ID of the user
 * @param paymentId The ID of the payment method to delete
 * @returns True if the payment method was deleted, false otherwise
 */
export const deleteUserPaymentMethod = async (
  userId: string,
  paymentId: string,
): Promise<boolean> => {
  // In a real implementation, this would make an API call to delete the payment method
  const userPaymentMethods = paymentMethods[userId] || [];
  const index = userPaymentMethods.findIndex(
    (method) => method.id === paymentId,
  );

  if (index === -1) return false;

  const isDefault = userPaymentMethods[index].isDefault;

  userPaymentMethods.splice(index, 1);
  paymentMethods[userId] = userPaymentMethods;

  // If the deleted payment method was the default, set a new default if there are any payment methods left
  if (isDefault && userPaymentMethods.length > 0) {
    userPaymentMethods[0].isDefault = true;
  }

  return true;
};

/**
 * Gets the preferences for a user
 * @param userId The ID of the user
 * @returns The user preferences or null if not found
 */
export const getUserPreferences = async (
  userId: string,
): Promise<UserPreferences | null> => {
  // In a real implementation, this would make an API call to get the user preferences
  const user = users[userId];
  return user?.preferences || null;
};

/**
 * Updates the preferences for a user
 * @param userId The ID of the user
 * @param preferences The preferences to update
 * @returns The updated preferences or null if the user was not found
 */
export const updateUserPreferences = async (
  userId: string,
  preferences: Partial<UserPreferences>,
): Promise<UserPreferences | null> => {
  // In a real implementation, this would make an API call to update the user preferences
  const user = users[userId];
  if (!user) return null;

  const updatedPreferences = {
    ...user.preferences,
    ...preferences,
  };

  user.preferences = updatedPreferences;
  users[userId] = user;

  return updatedPreferences;
};

import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Bell,
  CreditCard,
  Shield,
  Home,
  Settings,
  LogOut,
  Loader2,
  Plus,
  Trash,
  Edit,
  Check,
  AlertCircle,
} from "lucide-react";
// Safe hook that works in both app and storyboard contexts
const useSafeVoiceCommands = () => {
  // Create a fallback object that matches the expected interface
  const fallbackCommands = React.useMemo(
    () => ({
      registerCommands: () => {},
      speak: (text: string) => console.log("Fallback speak:", text),
    }),
    [],
  );

  // Always return fallback for now to avoid React state issues
  return fallbackCommands;
};
import {
  getUserProfile,
  updateUserProfile,
  getUserAddresses,
  addUserAddress,
  updateUserAddress,
  deleteUserAddress,
  getUserPaymentMethods,
  addUserPaymentMethod,
  updateUserPaymentMethod,
  deleteUserPaymentMethod,
  getUserPreferences,
  updateUserPreferences,
  type UserProfile as UserProfileType,
  type UserAddress,
  type PaymentMethod,
  type UserPreferences,
} from "@/services/userService";
import { TextInput } from "./TextInput";
import { SelectField } from "./SelectField";
import { AddressForm, AddressFormValues } from "./AddressForm";
import { PaymentMethodForm, PaymentFormValues } from "./PaymentMethodForm";

// Schema definitions
const profileFormSchema = z.object({
  name: z.string().min(2, {
    message: "Name must be at least 2 characters.",
  }),
  email: z.string().email(),
  phone: z.string().min(10, {
    message: "Phone number must be at least 10 digits.",
  }),
  address: z.string().min(5, {
    message: "Address must be at least 5 characters.",
  }),
  bio: z.string().max(160).optional(),
});

const notificationsFormSchema = z.object({
  emailNotifications: z.boolean().default(true),
  smsNotifications: z.boolean().default(true),
  pushNotifications: z.boolean().default(true),
  marketingEmails: z.boolean().default(false),
  serviceUpdates: z.boolean().default(true),
  promotionalOffers: z.boolean().default(false),
});

const securityFormSchema = z
  .object({
    currentPassword: z
      .string()
      .min(1, { message: "Current password is required" }),
    newPassword: z
      .string()
      .min(8, { message: "Password must be at least 8 characters" }),
    confirmPassword: z
      .string()
      .min(8, { message: "Password must be at least 8 characters" }),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

const settingsFormSchema = z.object({
  language: z.string(),
  theme: z.enum(["light", "dark", "system"]),
});

interface UserProfileProps {
  userData?: {
    id: string;
    name: string;
    email: string;
    phone: string;
    address: string;
    bio?: string;
    avatar?: string;
    memberSince: string;
    serviceCount: number;
  };
}

const UserProfile: React.FC<UserProfileProps> = ({
  userData: initialUserData = {
    id: "user-123",
    name: "John Doe",
    email: "john.doe@example.com",
    phone: "+233 50 123 4567",
    address: "123 Main Street, Accra, Ghana",
    bio: "Environmentally conscious homeowner looking for reliable waste management services.",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=john",
    memberSince: "January 2023",
    serviceCount: 12,
  },
}) => {
  // State management
  const [activeTab, setActiveTab] = useState("profile");
  const [userData, setUserData] = useState<UserProfileType>(
    initialUserData as UserProfileType,
  );
  const [addresses, setAddresses] = useState<UserAddress[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [preferences, setPreferences] = useState<UserPreferences | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [editingPaymentId, setEditingPaymentId] = useState<string | null>(null);
  const [notifications, setNotifications] = useState<
    { message: string; type: "success" | "error" }[]
  >([]);

  // Voice commands setup - safely handle context availability
  const voiceCommands = useSafeVoiceCommands();
  const { registerCommands, speak } = voiceCommands;

  // Form initialization
  const profileForm = useForm<z.infer<typeof profileFormSchema>>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      name: userData.name,
      email: userData.email,
      phone: userData.phone,
      address: userData.address,
      bio: userData.bio || "",
    },
  });

  const notificationsForm = useForm<z.infer<typeof notificationsFormSchema>>({
    resolver: zodResolver(notificationsFormSchema),
    defaultValues: {
      emailNotifications: preferences?.emailNotifications || true,
      smsNotifications: preferences?.smsNotifications || true,
      pushNotifications: preferences?.pushNotifications || true,
      marketingEmails: preferences?.marketingEmails || false,
      serviceUpdates: preferences?.serviceUpdates || true,
      promotionalOffers: preferences?.promotionalOffers || false,
    },
  });

  const securityForm = useForm<z.infer<typeof securityFormSchema>>({
    resolver: zodResolver(securityFormSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const settingsForm = useForm<z.infer<typeof settingsFormSchema>>({
    resolver: zodResolver(settingsFormSchema),
    defaultValues: {
      language: preferences?.language || "en",
      theme: preferences?.theme || "light",
    },
  });

  // Helper functions
  const addNotification = (message: string, type: "success" | "error") => {
    const newNotification = { message, type };
    setNotifications((prev) => [...prev, newNotification]);
    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n !== newNotification));
    }, 5000);
  };

  // Form submission handlers with optimistic updates
  const onProfileSubmit = async (data: z.infer<typeof profileFormSchema>) => {
    setSaving(true);

    // Optimistic update
    const previousData = { ...userData };
    setUserData((prev) => ({ ...prev, ...data }));

    try {
      const updatedProfile = await updateUserProfile(userData.id, data);
      if (updatedProfile) {
        addNotification("Profile updated successfully", "success");
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      // Revert optimistic update
      setUserData(previousData);
      addNotification("Failed to update profile", "error");
    } finally {
      setSaving(false);
    }
  };

  const onNotificationsSubmit = async (
    data: z.infer<typeof notificationsFormSchema>,
  ) => {
    setSaving(true);

    // Optimistic update
    const previousPreferences = preferences ? { ...preferences } : null;
    setPreferences((prev) =>
      prev ? { ...prev, ...data } : (data as UserPreferences),
    );

    try {
      const updatedPreferences = await updateUserPreferences(userData.id, data);
      if (updatedPreferences) {
        addNotification("Notification preferences updated", "success");
      }
    } catch (error) {
      console.error("Error updating notification preferences:", error);
      // Revert optimistic update
      setPreferences(previousPreferences);
      addNotification("Failed to update notification preferences", "error");
    } finally {
      setSaving(false);
    }
  };

  const onSecuritySubmit = async (data: z.infer<typeof securityFormSchema>) => {
    setSaving(true);
    try {
      // In a real app, this would call an API to update the password
      await new Promise((resolve) => setTimeout(resolve, 1000));
      addNotification("Password updated successfully", "success");
      securityForm.reset();
    } catch (error) {
      console.error("Error updating password:", error);
      addNotification("Failed to update password", "error");
    } finally {
      setSaving(false);
    }
  };

  const onSettingsSubmit = async (data: z.infer<typeof settingsFormSchema>) => {
    setSaving(true);

    // Optimistic update
    const previousPreferences = preferences ? { ...preferences } : null;
    setPreferences((prev) =>
      prev
        ? { ...prev, ...data }
        : {
            ...data,
            emailNotifications: true,
            smsNotifications: true,
            pushNotifications: true,
            marketingEmails: false,
            serviceUpdates: true,
            promotionalOffers: false,
          },
    );

    try {
      const updatedPreferences = await updateUserPreferences(userData.id, data);
      if (updatedPreferences) {
        addNotification("Settings updated successfully", "success");
      }
    } catch (error) {
      console.error("Error updating settings:", error);
      // Revert optimistic update
      setPreferences(previousPreferences);
      addNotification("Failed to update settings", "error");
    } finally {
      setSaving(false);
    }
  };

  // Address management
  const handleAddAddress = async (data: AddressFormValues) => {
    setSaving(true);
    try {
      const newAddress = await addUserAddress(userData.id, data);
      setAddresses((prev) => [...prev, newAddress]);
      setShowAddressForm(false);
      addNotification("Address added successfully", "success");
    } catch (error) {
      console.error("Error adding address:", error);
      addNotification("Failed to add address", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateAddress = async (data: AddressFormValues) => {
    if (!editingAddressId) return;

    setSaving(true);

    // Optimistic update
    const previousAddresses = [...addresses];
    setAddresses((prev) =>
      prev.map((addr) =>
        addr.id === editingAddressId ? { ...addr, ...data } : addr,
      ),
    );

    try {
      await updateUserAddress(userData.id, editingAddressId, data);
      setEditingAddressId(null);
      addNotification("Address updated successfully", "success");
    } catch (error) {
      console.error("Error updating address:", error);
      // Revert optimistic update
      setAddresses(previousAddresses);
      addNotification("Failed to update address", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAddress = async (addressId: string) => {
    setSaving(true);

    // Optimistic update
    const previousAddresses = [...addresses];
    setAddresses((prev) => prev.filter((addr) => addr.id !== addressId));

    try {
      await deleteUserAddress(userData.id, addressId);
      addNotification("Address deleted successfully", "success");
    } catch (error) {
      console.error("Error deleting address:", error);
      // Revert optimistic update
      setAddresses(previousAddresses);
      addNotification("Failed to delete address", "error");
    } finally {
      setSaving(false);
    }
  };

  // Payment method management
  const handleAddPaymentMethod = async (data: PaymentFormValues) => {
    setSaving(true);
    try {
      const newPaymentMethod = await addUserPaymentMethod(userData.id, data);
      setPaymentMethods((prev) => [...prev, newPaymentMethod]);
      setShowPaymentForm(false);
      addNotification("Payment method added successfully", "success");
    } catch (error) {
      console.error("Error adding payment method:", error);
      addNotification("Failed to add payment method", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleUpdatePaymentMethod = async (data: PaymentFormValues) => {
    if (!editingPaymentId) return;

    setSaving(true);

    // Optimistic update
    const previousPaymentMethods = [...paymentMethods];
    setPaymentMethods((prev) =>
      prev.map((method) =>
        method.id === editingPaymentId ? { ...method, ...data } : method,
      ),
    );

    try {
      await updateUserPaymentMethod(userData.id, editingPaymentId, data);
      setEditingPaymentId(null);
      addNotification("Payment method updated successfully", "success");
    } catch (error) {
      console.error("Error updating payment method:", error);
      // Revert optimistic update
      setPaymentMethods(previousPaymentMethods);
      addNotification("Failed to update payment method", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDeletePaymentMethod = async (paymentId: string) => {
    setSaving(true);

    // Optimistic update
    const previousPaymentMethods = [...paymentMethods];
    setPaymentMethods((prev) =>
      prev.filter((method) => method.id !== paymentId),
    );

    try {
      await deleteUserPaymentMethod(userData.id, paymentId);
      addNotification("Payment method deleted successfully", "success");
    } catch (error) {
      console.error("Error deleting payment method:", error);
      // Revert optimistic update
      setPaymentMethods(previousPaymentMethods);
      addNotification("Failed to delete payment method", "error");
    } finally {
      setSaving(false);
    }
  };

  // Register voice commands for tab navigation and profile editing
  useEffect(() => {
    registerCommands([
      // Tab navigation commands
      {
        command: "show profile",
        action: () => {
          setActiveTab("profile");
          speak("Showing profile tab");
        },
        description: "Navigate to the profile tab",
      },
      {
        command: "show notifications",
        action: () => {
          setActiveTab("notifications");
          speak("Showing notifications tab");
        },
        description: "Navigate to the notifications tab",
      },
      {
        command: "show payment",
        action: () => {
          setActiveTab("payment");
          speak("Showing payment methods tab");
        },
        description: "Navigate to the payment methods tab",
      },
      {
        command: "show security",
        action: () => {
          setActiveTab("security");
          speak("Showing security tab");
        },
        description: "Navigate to the security tab",
      },
      {
        command: "show addresses",
        action: () => {
          setActiveTab("addresses");
          speak("Showing addresses tab");
        },
        description: "Navigate to the addresses tab",
      },
      {
        command: "show settings",
        action: () => {
          setActiveTab("settings");
          speak("Showing settings tab");
        },
        description: "Navigate to the settings tab",
      },
      // Profile editing commands
      {
        command: "save profile",
        action: () => {
          if (activeTab === "profile") {
            profileForm.handleSubmit(onProfileSubmit)();
            speak("Saving profile changes");
          } else {
            speak("Not in profile tab");
          }
        },
        description: "Save profile changes",
      },
      {
        command: "update name to *",
        action: (command) => {
          if (activeTab === "profile") {
            const nameMatch = command?.match(/update name to (.+)/);
            if (nameMatch && nameMatch[1]) {
              const newName = nameMatch[1].trim();
              profileForm.setValue("name", newName);
              speak(`Updated name to ${newName}`);
              // Auto-save after voice command
              setTimeout(
                () => profileForm.handleSubmit(onProfileSubmit)(),
                500,
              );
            }
          } else {
            speak("Please navigate to profile tab first");
          }
        },
        description: "Update your name (e.g., 'update name to John Smith')",
      },
      {
        command: "update email to *",
        action: (command) => {
          if (activeTab === "profile") {
            const emailMatch = command?.match(/update email to (.+)/);
            if (emailMatch && emailMatch[1]) {
              const newEmail = emailMatch[1]
                .trim()
                .replace(/ dot /g, ".")
                .replace(/ at /g, "@");
              profileForm.setValue("email", newEmail);
              speak(`Updated email to ${newEmail}`);
              // Auto-save after voice command
              setTimeout(
                () => profileForm.handleSubmit(onProfileSubmit)(),
                500,
              );
            }
          } else {
            speak("Please navigate to profile tab first");
          }
        },
        description:
          "Update your email (e.g., 'update email to john at example dot com')",
      },
    ]);
  }, [registerCommands, speak, activeTab, profileForm, onProfileSubmit]);

  // Load user data when component mounts
  useEffect(() => {
    const fetchUserData = async () => {
      setLoading(true);
      try {
        // Fetch user profile
        const profile = await getUserProfile(initialUserData.id);
        if (profile) {
          setUserData(profile);
          profileForm.reset({
            name: profile.name,
            email: profile.email,
            phone: profile.phone,
            address: profile.address,
            bio: profile.bio || "",
          });
        }

        // Fetch user addresses
        const userAddresses = await getUserAddresses(initialUserData.id);
        setAddresses(userAddresses);

        // Fetch user payment methods
        const userPaymentMethods = await getUserPaymentMethods(
          initialUserData.id,
        );
        setPaymentMethods(userPaymentMethods);

        // Fetch user preferences
        const userPreferences = await getUserPreferences(initialUserData.id);
        if (userPreferences) {
          setPreferences(userPreferences);
          notificationsForm.reset({
            emailNotifications: userPreferences.emailNotifications,
            smsNotifications: userPreferences.smsNotifications,
            pushNotifications: userPreferences.pushNotifications,
            marketingEmails: userPreferences.marketingEmails,
            serviceUpdates: userPreferences.serviceUpdates,
            promotionalOffers: userPreferences.promotionalOffers,
          });
          settingsForm.reset({
            language: userPreferences.language,
            theme: userPreferences.theme,
          });
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
        addNotification("Failed to load user data", "error");
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [initialUserData.id, profileForm, notificationsForm, settingsForm]);

  // Auto-save for notification preferences
  const handleNotificationToggle = async (
    field: keyof z.infer<typeof notificationsFormSchema>,
    value: boolean,
  ) => {
    notificationsForm.setValue(field, value);
    await notificationsForm.handleSubmit(onNotificationsSubmit)();
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-2">Loading user profile...</span>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-10 max-w-4xl bg-background">
      {/* Notification toast messages */}
      <div className="fixed top-4 right-4 z-50 flex flex-col gap-2">
        {notifications.map((notification, index) => (
          <div
            key={index}
            className={`p-4 rounded-md shadow-md flex items-center ${notification.type === "success" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}
          >
            {notification.type === "success" ? (
              <Check className="h-5 w-5 mr-2" />
            ) : (
              <AlertCircle className="h-5 w-5 mr-2" />
            )}
            {notification.message}
          </div>
        ))}
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar */}
        <div className="md:w-1/4">
          <Card className="bg-card">
            <CardContent className="p-6">
              <div className="flex flex-col items-center space-y-4">
                <Avatar className="h-24 w-24">
                  <AvatarImage src={userData.avatar} alt={userData.name} />
                  <AvatarFallback>
                    {userData.name.substring(0, 2)}
                  </AvatarFallback>
                </Avatar>
                <div className="text-center">
                  <h3 className="font-medium text-lg">{userData.name}</h3>
                  <p className="text-sm text-muted-foreground">
                    {userData.email}
                  </p>
                </div>
                <div className="w-full pt-4 border-t">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Member since</span>
                    <span>{userData.memberSince}</span>
                  </div>
                  <div className="flex justify-between text-sm mt-2">
                    <span className="text-muted-foreground">Services used</span>
                    <Badge variant="secondary">{userData.serviceCount}</Badge>
                  </div>
                </div>
              </div>

              <div className="mt-6 space-y-2">
                <Button
                  variant={activeTab === "profile" ? "default" : "ghost"}
                  className="w-full justify-start"
                  onClick={() => setActiveTab("profile")}
                >
                  <User className="mr-2 h-4 w-4" />
                  Profile
                </Button>
                <Button
                  variant={activeTab === "notifications" ? "default" : "ghost"}
                  className="w-full justify-start"
                  onClick={() => setActiveTab("notifications")}
                >
                  <Bell className="mr-2 h-4 w-4" />
                  Notifications
                </Button>
                <Button
                  variant={activeTab === "payment" ? "default" : "ghost"}
                  className="w-full justify-start"
                  onClick={() => setActiveTab("payment")}
                >
                  <CreditCard className="mr-2 h-4 w-4" />
                  Payment Methods
                </Button>
                <Button
                  variant={activeTab === "security" ? "default" : "ghost"}
                  className="w-full justify-start"
                  onClick={() => setActiveTab("security")}
                >
                  <Shield className="mr-2 h-4 w-4" />
                  Security
                </Button>
                <Button
                  variant={activeTab === "addresses" ? "default" : "ghost"}
                  className="w-full justify-start"
                  onClick={() => setActiveTab("addresses")}
                >
                  <Home className="mr-2 h-4 w-4" />
                  Addresses
                </Button>
                <Button
                  variant={activeTab === "settings" ? "default" : "ghost"}
                  className="w-full justify-start"
                  onClick={() => setActiveTab("settings")}
                >
                  <Settings className="mr-2 h-4 w-4" />
                  Settings
                </Button>
              </div>

              <div className="mt-6 pt-6 border-t">
                <Button variant="outline" className="w-full text-destructive">
                  <LogOut className="mr-2 h-4 w-4" />
                  Log out
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="flex-1">
          <Card className="bg-card">
            <CardHeader>
              <CardTitle>Account Settings</CardTitle>
              <CardDescription>
                Manage your account information and preferences
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid grid-cols-3 md:grid-cols-6 mb-4">
                  <TabsTrigger value="profile">Profile</TabsTrigger>
                  <TabsTrigger value="notifications">Notifications</TabsTrigger>
                  <TabsTrigger value="payment">Payment</TabsTrigger>
                  <TabsTrigger value="security">Security</TabsTrigger>
                  <TabsTrigger value="addresses">Addresses</TabsTrigger>
                  <TabsTrigger value="settings">Settings</TabsTrigger>
                </TabsList>

                {/* Profile Tab */}
                <TabsContent value="profile" className="space-y-4">
                  <Form {...profileForm}>
                    <form
                      onChange={profileForm.handleSubmit(onProfileSubmit)}
                      className="space-y-4"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <TextInput
                          form={profileForm}
                          name="name"
                          label="Full Name"
                          placeholder="John Doe"
                          icon={User}
                        />

                        <TextInput
                          form={profileForm}
                          name="email"
                          label="Email"
                          placeholder="you@example.com"
                          icon={Mail}
                        />

                        <TextInput
                          form={profileForm}
                          name="phone"
                          label="Phone Number"
                          placeholder="+233 50 123 4567"
                          icon={Phone}
                        />

                        <TextInput
                          form={profileForm}
                          name="address"
                          label="Address"
                          placeholder="123 Main Street, Accra, Ghana"
                          icon={MapPin}
                        />
                      </div>

                      <FormField
                        control={profileForm.control}
                        name="bio"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Bio</FormLabel>
                            <FormControl>
                              <Textarea
                                placeholder="Tell us a little about yourself"
                                className="resize-none"
                                {...field}
                              />
                            </FormControl>
                            <FormDescription>
                              Brief description for your profile. Maximum 160
                              characters.
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </form>
                  </Form>
                  <div className="text-sm text-muted-foreground mt-4">
                    Changes are saved automatically
                  </div>
                </TabsContent>

                {/* Notifications Tab */}
                <TabsContent value="notifications">
                  <Form {...notificationsForm}>
                    <form className="space-y-4">
                      <h3 className="text-lg font-medium">
                        Notification Preferences
                      </h3>
                      <p className="text-sm text-muted-foreground mb-4">
                        Choose how you want to receive notifications and updates
                      </p>

                      <div className="space-y-4">
                        <FormField
                          control={notificationsForm.control}
                          name="emailNotifications"
                          render={({ field }) => (
                            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                              <div className="space-y-0.5">
                                <FormLabel className="text-base">
                                  Email Notifications
                                </FormLabel>
                                <FormDescription>
                                  Receive service updates via email
                                </FormDescription>
                              </div>
                              <FormControl>
                                <Switch
                                  checked={field.value}
                                  onCheckedChange={(value) =>
                                    handleNotificationToggle(
                                      "emailNotifications",
                                      value,
                                    )
                                  }
                                />
                              </FormControl>
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={notificationsForm.control}
                          name="smsNotifications"
                          render={({ field }) => (
                            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                              <div className="space-y-0.5">
                                <FormLabel className="text-base">
                                  SMS Notifications
                                </FormLabel>
                                <FormDescription>
                                  Receive service updates via text message
                                </FormDescription>
                              </div>
                              <FormControl>
                                <Switch
                                  checked={field.value}
                                  onCheckedChange={(value) =>
                                    handleNotificationToggle(
                                      "smsNotifications",
                                      value,
                                    )
                                  }
                                />
                              </FormControl>
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={notificationsForm.control}
                          name="pushNotifications"
                          render={({ field }) => (
                            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                              <div className="space-y-0.5">
                                <FormLabel className="text-base">
                                  Push Notifications
                                </FormLabel>
                                <FormDescription>
                                  Receive push notifications on your device
                                </FormDescription>
                              </div>
                              <FormControl>
                                <Switch
                                  checked={field.value}
                                  onCheckedChange={(value) =>
                                    handleNotificationToggle(
                                      "pushNotifications",
                                      value,
                                    )
                                  }
                                />
                              </FormControl>
                            </FormItem>
                          )}
                        />

                        <h4 className="text-base font-medium pt-4">
                          Communication Types
                        </h4>

                        <FormField
                          control={notificationsForm.control}
                          name="serviceUpdates"
                          render={({ field }) => (
                            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                              <div className="space-y-0.5">
                                <FormLabel className="text-base">
                                  Service Updates
                                </FormLabel>
                                <FormDescription>
                                  Updates about your scheduled services
                                </FormDescription>
                              </div>
                              <FormControl>
                                <Switch
                                  checked={field.value}
                                  onCheckedChange={(value) =>
                                    handleNotificationToggle(
                                      "serviceUpdates",
                                      value,
                                    )
                                  }
                                />
                              </FormControl>
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={notificationsForm.control}
                          name="marketingEmails"
                          render={({ field }) => (
                            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                              <div className="space-y-0.5">
                                <FormLabel className="text-base">
                                  Marketing Emails
                                </FormLabel>
                                <FormDescription>
                                  Receive marketing and newsletter emails
                                </FormDescription>
                              </div>
                              <FormControl>
                                <Switch
                                  checked={field.value}
                                  onCheckedChange={(value) =>
                                    handleNotificationToggle(
                                      "marketingEmails",
                                      value,
                                    )
                                  }
                                />
                              </FormControl>
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={notificationsForm.control}
                          name="promotionalOffers"
                          render={({ field }) => (
                            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                              <div className="space-y-0.5">
                                <FormLabel className="text-base">
                                  Promotional Offers
                                </FormLabel>
                                <FormDescription>
                                  Receive special offers and promotions
                                </FormDescription>
                              </div>
                              <FormControl>
                                <Switch
                                  checked={field.value}
                                  onCheckedChange={(value) =>
                                    handleNotificationToggle(
                                      "promotionalOffers",
                                      value,
                                    )
                                  }
                                />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                      </div>
                    </form>
                  </Form>
                  <div className="text-sm text-muted-foreground mt-4">
                    Changes are saved automatically
                  </div>
                </TabsContent>

                {/* Payment Methods Tab */}
                <TabsContent value="payment">
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <h3 className="text-lg font-medium">Payment Methods</h3>
                      <Button
                        onClick={() => {
                          setShowPaymentForm(true);
                          setEditingPaymentId(null);
                        }}
                      >
                        <Plus className="mr-2 h-4 w-4" />
                        Add Payment Method
                      </Button>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Manage your payment methods and billing information
                    </p>

                    {showPaymentForm && (
                      <Card className="border-2 border-primary/20 bg-primary/5 p-4">
                        <CardHeader className="p-4 pb-0">
                          <CardTitle>
                            {editingPaymentId
                              ? "Edit Payment Method"
                              : "Add Payment Method"}
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="p-4">
                          <PaymentMethodForm
                            paymentMethod={
                              editingPaymentId
                                ? paymentMethods.find(
                                    (p) => p.id === editingPaymentId,
                                  )
                                : undefined
                            }
                            onSubmit={
                              editingPaymentId
                                ? handleUpdatePaymentMethod
                                : handleAddPaymentMethod
                            }
                            onCancel={() => {
                              setShowPaymentForm(false);
                              setEditingPaymentId(null);
                            }}
                            isSubmitting={saving}
                          />
                        </CardContent>
                      </Card>
                    )}

                    {paymentMethods.length === 0 ? (
                      <div className="text-center p-8 border rounded-lg">
                        <p className="text-muted-foreground">
                          No payment methods added yet
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {paymentMethods.map((method) => (
                          <div
                            key={method.id}
                            className="rounded-lg border p-4"
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-4">
                                <div className="bg-primary/10 p-2 rounded-full">
                                  <CreditCard className="h-6 w-6 text-primary" />
                                </div>
                                <div>
                                  <p className="font-medium">
                                    {method.type === "credit_card"
                                      ? `${method.cardBrand} ending in ${method.lastFour}`
                                      : method.type === "mobile_money"
                                        ? `Mobile Money ending in ${method.lastFour}`
                                        : method.type === "bank_account"
                                          ? `Bank Account ending in ${method.lastFour}`
                                          : `Wallet ending in ${method.lastFour}`}
                                  </p>
                                  <p className="text-sm text-muted-foreground">
                                    {method.holderName}
                                    {method.expiryDate
                                      ? ` • Expires ${method.expiryDate}`
                                      : ""}
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-center space-x-2">
                                {method.isDefault && <Badge>Default</Badge>}
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => {
                                    setEditingPaymentId(method.id);
                                    setShowPaymentForm(true);
                                  }}
                                >
                                  <Edit className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() =>
                                    handleDeletePaymentMethod(method.id)
                                  }
                                >
                                  <Trash className="h-4 w-4 text-destructive" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </TabsContent>

                {/* Security Tab */}
                <TabsContent value="security">
                  <div className="space-y-6">
                    <h3 className="text-lg font-medium">Security Settings</h3>
                    <p className="text-sm text-muted-foreground">
                      Manage your account security and authentication options
                    </p>

                    <Card className="border bg-card">
                      <CardHeader>
                        <CardTitle>Change Password</CardTitle>
                        <CardDescription>
                          Update your password to keep your account secure
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <Form {...securityForm}>
                          <form
                            onSubmit={securityForm.handleSubmit(
                              onSecuritySubmit,
                            )}
                            className="space-y-4"
                          >
                            <TextInput
                              form={securityForm}
                              name="currentPassword"
                              label="Current Password"
                              placeholder="Enter your current password"
                            />

                            <TextInput
                              form={securityForm}
                              name="newPassword"
                              label="New Password"
                              placeholder="Enter your new password"
                            />

                            <TextInput
                              form={securityForm}
                              name="confirmPassword"
                              label="Confirm New Password"
                              placeholder="Confirm your new password"
                            />

                            <Button type="submit" disabled={saving}>
                              {saving ? "Updating..." : "Update Password"}
                            </Button>
                          </form>
                        </Form>
                      </CardContent>
                    </Card>

                    <div className="rounded-lg border p-4">
                      <h4 className="font-medium">Two-Factor Authentication</h4>
                      <p className="text-sm text-muted-foreground mb-4">
                        Add an extra layer of security to your account
                      </p>
                      <Button variant="outline">Enable 2FA</Button>
                    </div>

                    <div className="rounded-lg border p-4">
                      <h4 className="font-medium">Login Sessions</h4>
                      <p className="text-sm text-muted-foreground mb-4">
                        Manage your active sessions and sign out from other
                        devices
                      </p>
                      <Button variant="outline">Manage Sessions</Button>
                    </div>
                  </div>
                </TabsContent>

                {/* Addresses Tab */}
                <TabsContent value="addresses">
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <h3 className="text-lg font-medium">Saved Addresses</h3>
                      <Button
                        onClick={() => {
                          setShowAddressForm(true);
                          setEditingAddressId(null);
                        }}
                      >
                        <Plus className="mr-2 h-4 w-4" />
                        Add New Address
                      </Button>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Manage your service locations and delivery addresses
                    </p>

                    {showAddressForm && (
                      <Card className="border-2 border-primary/20 bg-primary/5 p-4">
                        <CardHeader className="p-4 pb-0">
                          <CardTitle>
                            {editingAddressId
                              ? "Edit Address"
                              : "Add New Address"}
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="p-4">
                          <AddressForm
                            address={
                              editingAddressId
                                ? addresses.find(
                                    (a) => a.id === editingAddressId,
                                  )
                                : undefined
                            }
                            onSubmit={
                              editingAddressId
                                ? handleUpdateAddress
                                : handleAddAddress
                            }
                            onCancel={() => {
                              setShowAddressForm(false);
                              setEditingAddressId(null);
                            }}
                            isSubmitting={saving}
                          />
                        </CardContent>
                      </Card>
                    )}

                    {addresses.length === 0 ? (
                      <div className="text-center p-8 border rounded-lg">
                        <p className="text-muted-foreground">
                          No addresses added yet
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {addresses.map((address) => (
                          <div
                            key={address.id}
                            className="rounded-lg border p-4"
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-4">
                                <div className="bg-primary/10 p-2 rounded-full">
                                  <Home className="h-6 w-6 text-primary" />
                                </div>
                                <div>
                                  <p className="font-medium">{address.label}</p>
                                  <p className="text-sm text-muted-foreground">
                                    {address.address}, {address.city},{" "}
                                    {address.state}, {address.postalCode},{" "}
                                    {address.country}
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-center space-x-2">
                                {address.isDefault && <Badge>Default</Badge>}
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => {
                                    setEditingAddressId(address.id);
                                    setShowAddressForm(true);
                                  }}
                                >
                                  <Edit className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() =>
                                    handleDeleteAddress(address.id)
                                  }
                                >
                                  <Trash className="h-4 w-4 text-destructive" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </TabsContent>

                {/* Settings Tab */}
                <TabsContent value="settings">
                  <Form {...settingsForm}>
                    <form
                      onChange={settingsForm.handleSubmit(onSettingsSubmit)}
                      className="space-y-4"
                    >
                      <h3 className="text-lg font-medium">Account Settings</h3>
                      <p className="text-sm text-muted-foreground">
                        Manage your account preferences and settings
                      </p>

                      <div className="space-y-4">
                        <FormField
                          control={settingsForm.control}
                          name="language"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Language</FormLabel>
                              <Select
                                onValueChange={field.onChange}
                                defaultValue={field.value}
                                value={field.value}
                              >
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select a language" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="en">English</SelectItem>
                                  <SelectItem value="fr">French</SelectItem>
                                  <SelectItem value="es">Spanish</SelectItem>
                                  <SelectItem value="sw">Swahili</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormDescription>
                                This will change the language of the application
                                interface.
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={settingsForm.control}
                          name="theme"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Theme</FormLabel>
                              <Select
                                onValueChange={field.onChange}
                                defaultValue={field.value}
                                value={field.value}
                              >
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select a theme" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="light">Light</SelectItem>
                                  <SelectItem value="dark">Dark</SelectItem>
                                  <SelectItem value="system">System</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormDescription>
                                Choose between light and dark mode, or use your
                                system preference.
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <div className="rounded-lg border p-4 mt-6">
                          <h4 className="font-medium text-destructive">
                            Delete Account
                          </h4>
                          <p className="text-sm text-muted-foreground mb-4">
                            Permanently delete your account and all data
                          </p>
                          <Button variant="destructive">Delete Account</Button>
                        </div>
                      </div>
                    </form>
                  </Form>
                  <div className="text-sm text-muted-foreground mt-4">
                    Changes are saved automatically
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
            <CardFooter className="border-t pt-6">
              <p className="text-xs text-muted-foreground">
                Last updated: {new Date().toLocaleDateString()}
              </p>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;

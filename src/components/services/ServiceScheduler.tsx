import React, { useState, useEffect, useCallback } from "react";
import { format } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import { useVoiceCommands } from "@/contexts/VoiceCommandContext";
import { usePaystackPayment } from "react-paystack";
import {
  CalendarIcon,
  CheckCircle,
  Clock,
  CreditCard,
  Package,
  Repeat,
  Trash2,
  MapPin,
  Ruler,
  Scale,
  Timer,
  AlertCircle,
  Loader2,
  Home,
  Sparkles,
  Bug,
  Flower,
  Paintbrush,
  Scissors,
  Shirt,
  Leaf,
  Search,
  Droplet,
  Recycle,
  Tag,
  Percent,
} from "lucide-react";
import {
  calculatePrice,
  getCurrentLocation,
  getAddressFromCoordinates,
  getCoordinatesFromAddress,
  SERVICE_TYPES,
  getServiceTypeName,
  PricingResult,
} from "@/services/pricingService";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const formSchema = z.object({
  serviceType: z.string({
    required_error: "Please select a service type",
  }),
  date: z.date({
    required_error: "Please select a date",
  }),
  time: z.string({
    required_error: "Please select a time",
  }),
  frequency: z.string({
    required_error: "Please select a frequency",
  }),
  paymentMethod: z.string({
    required_error: "Please select a payment method",
  }),
  // Additional fields for pricing factors
  volume: z.number().optional(),
  areaSize: z.number().optional(),
  duration: z.number().optional(),
  address: z.string().optional(),
  // Location coordinates
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  // Manual address input
  manualAddress: z.string().optional(),
  // Notes
  notes: z.string().optional(),
  // Search query for service types
  searchQuery: z.string().optional(),
  // Size tier selection
  sizeTier: z.enum(["small", "medium", "large"]).optional(),
  // Sub-type selection
  subType: z.string().optional(),
  // Selected add-ons
  selectedAddOns: z.array(z.string()).optional(),
  // Coupon code
  couponCode: z.string().optional(),
});

interface ServiceSchedulerProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  onScheduleConfirmed?: (data: z.infer<typeof formSchema>) => void;
  customerEmail?: string;
  customerName?: string;
  customerPhone?: string;
  paystackPublicKey?: string;
}

const ServiceScheduler: React.FC<ServiceSchedulerProps> = ({
  open = true,
  onOpenChange,
  onScheduleConfirmed = () => {},
  customerEmail = "customer@example.com",
  customerName = "John Doe",
  customerPhone = "+233500000000",
  paystackPublicKey = "pk_test_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
}) => {
  const [step, setStep] = useState(1);
  const [isPaymentRequired, setIsPaymentRequired] = useState(true);
  const [isScheduleConfirmed, setIsScheduleConfirmed] = useState(false);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<
    "idle" | "processing" | "success" | "failed"
  >("idle");
  const [userLocation, setUserLocation] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [userAddress, setUserAddress] = useState<string>("");
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const [isLoadingAddress, setIsLoadingAddress] = useState(false);
  const [price, setPrice] = useState<PricingResult | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [useManualAddress, setUseManualAddress] = useState(false);
  const [isCalculatingPrice, setIsCalculatingPrice] = useState(false);
  const [searchQuery, setSearchQuery] = useState<string>("");

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      serviceType: "",
      time: "",
      frequency: "",
      paymentMethod: "",
      volume: 1,
      areaSize: 50,
      duration: 1,
      manualAddress: "",
      notes: "",
      searchQuery: "",
      sizeTier: "medium",
      subType: "",
      selectedAddOns: [],
      couponCode: "",
    },
  });

  // Calculate price based on form data
  const calculateServicePrice = useCallback(async () => {
    setIsCalculatingPrice(true);
    try {
      const data = form.getValues();

      // Only calculate if we have minimum required data
      if (!data.serviceType) {
        console.log("Cannot calculate price: missing service type");
        return 0;
      }

      // Calculate distance based on user location
      let distance = 0;
      if (userLocation) {
        // In a real app, this would calculate distance from service provider to user
        // For now, we'll use a realistic distance based on location
        distance = Math.round((Math.random() * 9 + 1) * 10) / 10;
      }

      const pricingFactors = {
        serviceType: data.serviceType,
        frequency: data.frequency || "one-time",
        volume: data.volume || 1,
        areaSize: data.areaSize || 50,
        duration: data.duration || 1,
        distance,
        pickupLocation: userLocation || undefined,
        sizeTier: data.sizeTier || "medium",
        selectedAddOns: data.selectedAddOns || [],
        subType: data.subType || "",
        couponCode: data.couponCode || "",
      };

      console.log("Calculating price with factors:", pricingFactors);

      // Add artificial delay to simulate API call
      await new Promise((resolve) => setTimeout(resolve, 300));

      const result = calculatePrice(pricingFactors);
      setPrice(result);

      console.log("Price calculation result:", result);

      return result.totalPrice;
    } catch (error) {
      console.error("Error calculating price:", error);
      // Return a default price if calculation fails
      const defaultPrice = 25.0;
      const defaultResult = {
        basePrice: defaultPrice,
        volumeCharge: 0,
        distanceCharge: 0,
        areaSizeCharge: 0,
        timeCharge: 0,
        frequencyDiscount: 0,
        addOnCharges: 0,
        couponDiscount: 0,
        totalPrice: defaultPrice,
        currency: "USD",
        breakdown: [`Base price: ${defaultPrice.toFixed(2)}`],
      };
      setPrice(defaultResult);
      return defaultPrice;
    } finally {
      setIsCalculatingPrice(false);
    }
  }, [userLocation, form]);

  // Safe hook that works in both app and storyboard contexts
  const useSafeVoiceCommands = () => {
    // Check if we're in a storyboard environment first
    if (typeof window !== "undefined" && (window as any).mockUseVoiceCommands) {
      try {
        return (window as any).mockUseVoiceCommands();
      } catch (error) {
        console.log("Mock voice commands not available, using fallback");
      }
    }

    // Create a fallback object that matches the expected interface
    const fallbackCommands = React.useMemo(
      () => ({
        registerCommands: () => {},
        speak: (text: string) => console.log("Fallback speak:", text),
        isListening: false,
        transcript: "",
        startListening: () => {},
        stopListening: () => {},
        processTextCommand: () => {},
        availableCommands: [],
        lastProcessedCommand: null,
        errorMessage: null,
        isSpeaking: false,
        socketConnected: false,
      }),
      [],
    );

    // Check if we're in a provider context by trying to access the context
    const [voiceCommands, setVoiceCommands] = React.useState(fallbackCommands);

    React.useEffect(() => {
      try {
        // Try to dynamically import and use the voice commands
        import("@/contexts/VoiceCommandContext")
          .then(({ useVoiceCommands }) => {
            try {
              const commands = useVoiceCommands();
              setVoiceCommands(commands);
            } catch (error) {
              // Provider not available, use fallback
              console.log("VoiceCommandContext not available, using fallback");
              setVoiceCommands(fallbackCommands);
            }
          })
          .catch(() => {
            // Import failed, use fallback
            console.log("Failed to import VoiceCommandContext, using fallback");
            setVoiceCommands(fallbackCommands);
          });
      } catch (error) {
        // Any error, use fallback
        console.log("Error accessing VoiceCommandContext, using fallback");
        setVoiceCommands(fallbackCommands);
      }
    }, [fallbackCommands]);

    return voiceCommands;
  };

  const voiceCommands = useSafeVoiceCommands();
  const { registerCommands, speak } = voiceCommands;

  // Filter service types based on search query
  const filteredServiceTypes = searchQuery
    ? Object.entries(SERVICE_TYPES).filter(
        ([key, config]) =>
          config.description
            .toLowerCase()
            .includes(searchQuery.toLowerCase()) ||
          getServiceTypeName(key)
            .toLowerCase()
            .includes(searchQuery.toLowerCase()),
      )
    : Object.entries(SERVICE_TYPES);

  console.log("Available service types:", Object.keys(SERVICE_TYPES));
  console.log(
    "Filtered service types:",
    filteredServiceTypes.map(([key]) => key),
  );

  // Get service configuration for the selected service type
  const selectedServiceConfig = form.getValues().serviceType
    ? SERVICE_TYPES[form.getValues().serviceType]
    : null;

  // Handle search query change
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchQuery(value);
    form.setValue("searchQuery", value);
  };

  // Handle coupon code application
  const handleApplyCoupon = () => {
    const couponCode = form.getValues().couponCode;
    if (couponCode) {
      calculateServicePrice();
      speak(`Applying coupon code ${couponCode}`);

      // Show a toast or feedback that coupon is being applied
      setIsCalculatingPrice(true);
      setTimeout(() => {
        setIsCalculatingPrice(false);
      }, 500);
    }
  };

  // Register voice commands for service scheduling
  useEffect(() => {
    if (open) {
      registerCommands([
        {
          command: "select waste pickup",
          action: () => {
            form.setValue("serviceType", "waste_pickup");
            speak("Selected waste pickup service");
          },
          description: "Select waste pickup service",
        },
        {
          command: "select cleaning",
          action: () => {
            form.setValue("serviceType", "cleaning");
            speak("Selected home cleaning service");
          },
          description: "Select home cleaning service",
        },
        {
          command: "select fumigation",
          action: () => {
            form.setValue("serviceType", "fumigation");
            speak("Selected fumigation service");
          },
          description: "Select fumigation service",
        },
        {
          command: "select gardening",
          action: () => {
            form.setValue("serviceType", "gardening");
            speak("Selected gardening service");
          },
          description: "Select gardening service",
        },
        {
          command: "select morning time",
          action: () => {
            form.setValue("time", "morning");
            speak("Selected morning time slot");
          },
          description: "Select morning time slot",
        },
        {
          command: "select afternoon time",
          action: () => {
            form.setValue("time", "afternoon");
            speak("Selected afternoon time slot");
          },
          description: "Select afternoon time slot",
        },
        {
          command: "select evening time",
          action: () => {
            form.setValue("time", "evening");
            speak("Selected evening time slot");
          },
          description: "Select evening time slot",
        },
        {
          command: "select one time service",
          action: () => {
            form.setValue("frequency", "one-time");
            speak("Selected one time service");
          },
          description: "Select one time service",
        },
        {
          command: "select weekly service",
          action: () => {
            form.setValue("frequency", "weekly");
            speak("Selected weekly service");
          },
          description: "Select weekly service",
        },
        {
          command: "select monthly service",
          action: () => {
            form.setValue("frequency", "monthly");
            speak("Selected monthly service");
          },
          description: "Select monthly service",
        },
        {
          command: "get my location",
          action: () => {
            getUserLocation();
            speak("Getting your current location");
          },
          description: "Get your current location",
        },
        {
          command: "search for services",
          action: () => {
            speak("What service are you looking for?");
          },
          description: "Search for services",
        },
        {
          command: "apply coupon code *",
          action: (couponCode) => {
            form.setValue("couponCode", couponCode.toUpperCase());
            handleApplyCoupon();
          },
          description: "Apply a coupon code",
        },
        {
          command: "clear coupon code",
          action: () => {
            form.setValue("couponCode", "");
            calculateServicePrice();
            speak("Coupon code cleared");
            // Reset coupon validation message
            if (price?.couponValidation) {
              setPrice((prev) =>
                prev
                  ? {
                      ...prev,
                      couponValidation: undefined,
                    }
                  : null,
              );
            }
          },
          description: "Clear the coupon code",
        },
        {
          command: "next step",
          action: () => {
            form.handleSubmit(onSubmit)();
            speak("Moving to next step");
          },
          description: "Move to the next step in scheduling",
        },
        {
          command: "go back",
          action: () => {
            if (step > 1) {
              handleBack();
              speak("Going back to previous step");
            } else {
              speak("Already at the first step");
            }
          },
          description: "Go back to the previous step",
        },
        {
          command: "confirm schedule",
          action: () => {
            if (step >= 4) {
              form.handleSubmit(onSubmit)();
              speak("Confirming your service schedule");
            } else {
              speak("Please complete all steps before confirming");
            }
          },
          description: "Confirm your service schedule",
        },
      ]);
    }
  }, [open, form, step, registerCommands, speak]);

  // Get user's location when component mounts
  useEffect(() => {
    if (open) {
      getUserLocation();
    }
  }, [open]);

  // Get user's current location
  const getUserLocation = async () => {
    setIsLoadingLocation(true);
    setLocationError(null);
    try {
      const position = await getCurrentLocation();
      const { latitude, longitude } = position.coords;

      setUserLocation({ lat: latitude, lng: longitude });
      form.setValue("latitude", latitude);
      form.setValue("longitude", longitude);

      // Get address from coordinates
      const address = await getAddressFromCoordinates(latitude, longitude);
      setUserAddress(address);
      form.setValue("address", address);
      setUseManualAddress(false);

      // Recalculate price with new location
      calculateServicePrice();
    } catch (error) {
      console.error("Error getting location:", error);
      setLocationError(
        "Unable to access your location. Please enter your address manually.",
      );
      setUseManualAddress(true);
    } finally {
      setIsLoadingLocation(false);
    }
  };

  // Handle manual address lookup
  const handleManualAddressLookup = useCallback(async () => {
    const manualAddress = form.getValues().manualAddress;
    if (!manualAddress) {
      setLocationError("Please enter an address");
      return;
    }

    setIsLoadingAddress(true);
    setLocationError(null);

    try {
      // Get coordinates from address
      const coordinates = await getCoordinatesFromAddress(manualAddress);
      setUserLocation(coordinates);
      form.setValue("latitude", coordinates.lat);
      form.setValue("longitude", coordinates.lng);
      form.setValue("address", manualAddress);
      setUserAddress(manualAddress);

      // Recalculate price with new location
      await calculateServicePrice();

      console.log("Address lookup successful:", { manualAddress, coordinates });
    } catch (error) {
      console.error("Error getting coordinates from address:", error);
      setLocationError(
        "Unable to find coordinates for this address. Please try a different address.",
      );
    } finally {
      setIsLoadingAddress(false);
    }
  }, [form, calculateServicePrice]);

  // Recalculate price when relevant form fields change
  useEffect(() => {
    const subscription = form.watch((value, { name }) => {
      if (
        [
          "serviceType",
          "frequency",
          "volume",
          "areaSize",
          "duration",
          "sizeTier",
          "selectedAddOns",
          "couponCode",
        ].includes(name || "")
      ) {
        // Debounce price calculation to avoid excessive API calls
        const timeoutId = setTimeout(() => {
          calculateServicePrice();
        }, 300);

        return () => clearTimeout(timeoutId);
      }
    });

    return () => subscription.unsubscribe();
  }, [form.watch, calculateServicePrice]);

  // Get service icon component
  const getServiceIcon = (serviceType: string) => {
    if (!serviceType) return <Package className="h-5 w-5" />;

    const iconMap: Record<string, React.ReactNode> = {
      waste_pickup: <Trash2 className="h-5 w-5" />,
      scraps: <Leaf className="h-5 w-5" />,
      cleaning: <Sparkles className="h-5 w-5" />,
      fumigation: <Bug className="h-5 w-5" />,
      landscaping: <Flower className="h-5 w-5" />,
      painting: <Paintbrush className="h-5 w-5" />,
      gardening: <Scissors className="h-5 w-5" />,
      laundry: <Shirt className="h-5 w-5" />,
      house_help: <Home className="h-5 w-5" />,
      septic_tank: <Droplet className="h-5 w-5" />,
      water_supply: <Droplet className="h-5 w-5" />,
      scrap_mart: <Recycle className="h-5 w-5" />,
    };

    return iconMap[serviceType] || <Package className="h-5 w-5" />;
  };

  // Paystack payment configuration and handlers
  const handlePaystackSuccess = useCallback(
    (reference: any) => {
      setPaymentStatus("success");
      setIsProcessingPayment(false);

      // Add payment reference to form data and submit
      const data = form.getValues();
      const finalPrice = price?.totalPrice || 0;
      const finalData = {
        ...data,
        price: finalPrice,
        location: userLocation,
        address: userAddress,
        priceBreakdown: price,
        serviceFactors: {
          volume: data.volume,
          areaSize: data.areaSize,
          duration: data.duration,
          frequency: data.frequency,
        },
        payment: {
          reference: reference.reference,
          status: "success",
          amount: finalPrice,
          method: data.paymentMethod,
          date: new Date().toISOString(),
        },
      };

      setIsScheduleConfirmed(true);
      onScheduleConfirmed(finalData);
    },
    [form, price, userLocation, userAddress, onScheduleConfirmed],
  );

  const handlePaystackClose = useCallback(() => {
    setPaymentStatus("idle");
    setIsProcessingPayment(false);
  }, []);

  const getPaystackConfig = useCallback(() => {
    const amount = price?.totalPrice ? Math.round(price.totalPrice * 100) : 0; // Convert to smallest currency unit (pesewas)

    return {
      reference: `borla-${Date.now()}`,
      email: customerEmail,
      amount: amount,
      publicKey: paystackPublicKey,
      firstname: customerName.split(" ")[0],
      lastname: customerName.split(" ").slice(1).join(" "),
      phone: customerPhone,
      metadata: {
        service_type: form.getValues().serviceType,
        frequency: form.getValues().frequency,
        custom_fields: [
          {
            display_name: "Service Date",
            variable_name: "service_date",
            value: form.getValues().date
              ? format(form.getValues().date, "PPP")
              : "",
          },
          {
            display_name: "Service Time",
            variable_name: "service_time",
            value: form.getValues().time,
          },
        ],
      },
    };
  }, [
    price,
    customerEmail,
    customerName,
    customerPhone,
    paystackPublicKey,
    form,
  ]);

  const initializePaystack = usePaystackPayment(getPaystackConfig());

  const handlePayment = useCallback(async () => {
    console.log("Starting payment process");
    setIsProcessingPayment(true);
    setPaymentStatus("processing");

    const paymentMethod = form.getValues().paymentMethod;
    const amount = price?.totalPrice || 0;

    console.log("Payment details:", { paymentMethod, amount });

    try {
      // Simulate payment processing based on selected method
      const processingTime = paymentMethod === "mobile_money" ? 2000 : 1500;

      await new Promise((resolve, reject) => {
        setTimeout(() => {
          // Simulate 95% success rate
          if (Math.random() > 0.05) {
            const paymentReference = `${paymentMethod}-${Date.now()}`;
            console.log("Payment successful:", paymentReference);

            handlePaystackSuccess({
              reference: paymentReference,
              status: "success",
              message: `${paymentMethod} payment successful`,
              amount: amount,
              method: paymentMethod,
            });
            resolve(paymentReference);
          } else {
            // Simulate payment failure
            reject(new Error("Payment processing failed"));
          }
        }, processingTime);
      });

      // For production, replace with actual Paystack integration:
      /*
      if (paymentMethod === 'credit_card' || paymentMethod === 'mobile_money') {
        return new Promise((resolve, reject) => {
          initializePaystack({
            onSuccess: (reference) => {
              handlePaystackSuccess(reference);
              resolve(reference);
            },
            onClose: () => {
              handlePaystackClose();
              reject(new Error('Payment cancelled by user'));
            },
          });
        });
      } else {
        // Handle other payment methods (PayPal, Wallet, etc.)
        return handleAlternativePayment(paymentMethod);
      }
      */
    } catch (error) {
      console.error("Payment failed:", error);
      setPaymentStatus("failed");
      setIsProcessingPayment(false);
      setLocationError("Payment processing failed. Please try again.");
      throw error;
    }
  }, [handlePaystackSuccess, handlePaystackClose, form, price]);

  const onSubmit = useCallback(
    async (data: z.infer<typeof formSchema>) => {
      console.log("Form submitted with data:", data);
      console.log("Current step:", step);
      console.log("Form state:", form.formState);

      try {
        // Step-specific validation with proper error handling
        if (step === 1) {
          console.log("Validating step 1 - serviceType:", data.serviceType);
          if (!data.serviceType) {
            console.log("Service type validation failed");
            form.setError("serviceType", {
              type: "required",
              message: "Please select a service type",
            });
            return;
          }

          // Handle location setup with proper error handling
          if (!userLocation && !useManualAddress) {
            try {
              // Try to get user location first
              await getUserLocation();
            } catch (error) {
              console.log("Failed to get location, using default");
              // Set a default location for demo purposes
              const defaultLocation = { lat: 5.6037, lng: -0.187 };
              setUserLocation(defaultLocation);
              form.setValue("latitude", defaultLocation.lat);
              form.setValue("longitude", defaultLocation.lng);
              const defaultAddress = "14 Independence Ave, Accra, Ghana";
              setUserAddress(defaultAddress);
              form.setValue("address", defaultAddress);
              setLocationError(null);
            }
          } else if (useManualAddress && !userLocation && data.manualAddress) {
            try {
              await handleManualAddressLookup();
              if (!userLocation) {
                // If lookup fails, use default location
                const defaultLocation = { lat: 5.6037, lng: -0.187 };
                setUserLocation(defaultLocation);
                form.setValue("latitude", defaultLocation.lat);
                form.setValue("longitude", defaultLocation.lng);
                setUserAddress(data.manualAddress);
                form.setValue("address", data.manualAddress);
                setLocationError(null);
              }
            } catch (error) {
              console.error("Address lookup failed:", error);
              setLocationError("Failed to lookup address. Please try again.");
              return;
            }
          }
          console.log("Step 1 validation passed, moving to step 2");
          setStep(2);
          return;
        }

        // Step 2: Date and Time validation
        if (step === 2) {
          if (!data.date) {
            form.setError("date", {
              type: "required",
              message: "Please select a date",
            });
            return;
          }
          if (!data.time) {
            form.setError("time", {
              type: "required",
              message: "Please select a time slot",
            });
            return;
          }
          console.log("Step 2 validation passed, moving to step 3");
          setStep(3);
          return;
        }

        // Step 3: Frequency validation
        if (step === 3) {
          if (!data.frequency) {
            form.setError("frequency", {
              type: "required",
              message: "Please select a frequency",
            });
            return;
          }
          console.log("Step 3 validation passed, moving to step 4");
          setStep(4);
          // Calculate price when reaching the confirmation step
          try {
            await calculateServicePrice();
          } catch (error) {
            console.error("Price calculation failed:", error);
            // Continue anyway with default pricing
          }
          return;
        }

        // Step 4: Payment method validation (if payment required)
        if (step === 4 && isPaymentRequired) {
          if (!data.paymentMethod) {
            form.setError("paymentMethod", {
              type: "required",
              message: "Please select a payment method",
            });
            return;
          }
          console.log("Moving to payment step");
          setStep(5);
          return;
        }

        // Step 5: Process payment
        if (step === 5 && isPaymentRequired) {
          console.log("Processing payment");
          try {
            await handlePayment();
          } catch (error) {
            console.error("Payment processing failed:", error);
            setPaymentStatus("failed");
            setIsProcessingPayment(false);
            return;
          }
          return;
        }

        // Step 4: Complete scheduling (no payment required)
        if (step === 4 && !isPaymentRequired) {
          console.log("Completing service scheduling");
          try {
            const finalPrice = await calculateServicePrice();
            const finalData = {
              ...data,
              price: finalPrice,
              location: userLocation,
              address: userAddress,
              priceBreakdown: price,
              serviceFactors: {
                volume: data.volume || 1,
                areaSize: data.areaSize || 50,
                duration: data.duration || 1,
                frequency: data.frequency || "one-time",
              },
              payment: {
                status: "not_required",
                amount: finalPrice,
                method: "none",
                date: new Date().toISOString(),
              },
            };

            setIsScheduleConfirmed(true);
            onScheduleConfirmed(finalData);
          } catch (error) {
            console.error("Failed to complete scheduling:", error);
            setLocationError(
              "Failed to complete scheduling. Please try again.",
            );
          }
        }
      } catch (error) {
        console.error("Unexpected error in form submission:", error);
        setLocationError("An unexpected error occurred. Please try again.");
      }
    },
    [
      step,
      isPaymentRequired,
      userLocation,
      userAddress,
      price,
      form,
      handleManualAddressLookup,
      calculateServicePrice,
      useManualAddress,
      onScheduleConfirmed,
      handlePayment,
      getUserLocation,
    ],
  );

  const handleBack = useCallback(() => {
    if (step > 1) {
      console.log("Going back from step", step, "to step", step - 1);

      // Clear any errors when going back
      setLocationError(null);
      setPaymentStatus("idle");
      setIsProcessingPayment(false);

      // Reset step state
      setStep(step - 1);

      // Announce step change for accessibility
      speak(`Going back to step ${step - 1}`);
    }
  }, [step, speak]);

  // Define service factors for each service type
  const serviceFactors: Record<
    string,
    { volume?: boolean; areaSize?: boolean; duration?: boolean }
  > = {
    waste_pickup: { volume: true },
    scraps: { volume: true },
    cleaning: { areaSize: true, duration: true },
    fumigation: { areaSize: true },
    landscaping: { areaSize: true, duration: true },
    painting: { areaSize: true, duration: true },
    gardening: { areaSize: true, duration: true },
    laundry: { volume: true },
    house_help: { duration: true },
  };

  const renderStepContent = () => {
    switch (step) {
      case 1:
        return (
          <div className="space-y-4">
            <FormField
              control={form.control}
              name="serviceType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Service Type</FormLabel>
                  <div className="relative mb-2">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                      <Search className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <Input
                      type="text"
                      placeholder="Search for services..."
                      className="pl-10"
                      value={searchQuery}
                      onChange={handleSearchChange}
                    />
                  </div>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a service type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {filteredServiceTypes.length > 0 ? (
                        filteredServiceTypes.map(([key, config]) => {
                          console.log(
                            "Rendering service option:",
                            key,
                            getServiceTypeName(key),
                          );
                          return (
                            <SelectItem key={key} value={key}>
                              <div className="flex items-center">
                                {getServiceIcon(key)}
                                <span className="ml-2">
                                  {getServiceTypeName(key)}
                                </span>
                              </div>
                            </SelectItem>
                          );
                        })
                      ) : (
                        <div className="p-2 text-center text-muted-foreground">
                          No services found
                        </div>
                      )}
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    Select the type of service you need
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Location field */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <FormLabel className="text-sm font-medium">
                  Service Location *
                </FormLabel>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={getUserLocation}
                    disabled={isLoadingLocation}
                    className="h-8"
                  >
                    <MapPin className="mr-1 h-4 w-4" />
                    {isLoadingLocation
                      ? "Getting location..."
                      : "Get Current Location"}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setUseManualAddress(!useManualAddress);
                      setLocationError(null); // Clear errors when switching modes
                    }}
                    className="h-8"
                  >
                    {useManualAddress ? "Use GPS" : "Enter Manually"}
                  </Button>
                </div>
              </div>

              {useManualAddress ? (
                <div className="space-y-2">
                  <FormField
                    control={form.control}
                    name="manualAddress"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex space-x-2">
                          <FormControl>
                            <Input
                              placeholder="Enter your address"
                              {...field}
                              className={locationError ? "border-red-500" : ""}
                            />
                          </FormControl>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={handleManualAddressLookup}
                            disabled={isLoadingAddress || !field.value}
                          >
                            {isLoadingAddress ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              "Lookup"
                            )}
                          </Button>
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              ) : (
                <div
                  className={`flex items-center p-3 border rounded-md ${userAddress ? "bg-green-50 border-green-200" : "bg-muted/30"}`}
                >
                  <MapPin
                    className={`h-5 w-5 mr-2 flex-shrink-0 ${userAddress ? "text-green-600" : "text-muted-foreground"}`}
                  />
                  <span className="text-sm truncate">
                    {userAddress ||
                      "No location selected. Click 'Get Current Location' button."}
                  </span>
                  {userAddress && (
                    <CheckCircle className="h-4 w-4 text-green-600 ml-2 flex-shrink-0" />
                  )}
                </div>
              )}

              {locationError && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{locationError}</AlertDescription>
                </Alert>
              )}

              <FormDescription>
                This is where the service will be provided. Location is required
                to proceed.
              </FormDescription>
            </div>
          </div>
        );
      case 2:
        return (
          <div className="space-y-4">
            <FormField
              control={form.control}
              name="date"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Date</FormLabel>
                  <div className="p-2 border rounded-md">
                    <Calendar
                      mode="single"
                      selected={field.value}
                      onSelect={field.onChange}
                      disabled={(date) => date < new Date()}
                      initialFocus
                    />
                  </div>
                  <FormDescription>
                    Select the date for your service
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="time"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Time</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a time slot" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="morning">
                        Morning (8:00 AM - 12:00 PM)
                      </SelectItem>
                      <SelectItem value="afternoon">
                        Afternoon (12:00 PM - 4:00 PM)
                      </SelectItem>
                      <SelectItem value="evening">
                        Evening (4:00 PM - 8:00 PM)
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    Select your preferred time slot
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        );
      case 3:
        return (
          <div className="space-y-4">
            <FormField
              control={form.control}
              name="frequency"
              render={({ field }) => (
                <FormItem className="space-y-3">
                  <FormLabel>Service Frequency</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      className="flex flex-col space-y-1"
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="daily" id="daily" />
                        <label
                          htmlFor="daily"
                          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                        >
                          Daily
                        </label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="weekly" id="weekly" />
                        <label
                          htmlFor="weekly"
                          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                        >
                          Weekly
                        </label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="bi-weekly" id="bi-weekly" />
                        <label
                          htmlFor="bi-weekly"
                          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                        >
                          Bi-weekly
                        </label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="monthly" id="monthly" />
                        <label
                          htmlFor="monthly"
                          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                        >
                          Monthly
                        </label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="one-time" id="one-time" />
                        <label
                          htmlFor="one-time"
                          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                        >
                          One-time service
                        </label>
                      </div>
                    </RadioGroup>
                  </FormControl>
                  <FormDescription>
                    How often would you like this service?
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Service-specific pricing factors */}
            {selectedServiceConfig && (
              <div className="space-y-4 mt-6 p-4 border rounded-md bg-muted/20">
                <h3 className="font-medium">Service Details</h3>

                {/* Size tier selection */}
                {selectedServiceConfig.sizeTiers && (
                  <FormField
                    control={form.control}
                    name="sizeTier"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Size Tier</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select a size tier" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {selectedServiceConfig.sizeTiers && (
                              <>
                                <SelectItem value="small">
                                  {selectedServiceConfig.sizeTiers.small.name} -
                                  $
                                  {selectedServiceConfig.sizeTiers.small.price.toFixed(
                                    2,
                                  )}
                                </SelectItem>
                                <SelectItem value="medium">
                                  {selectedServiceConfig.sizeTiers.medium.name}{" "}
                                  - $
                                  {selectedServiceConfig.sizeTiers.medium.price.toFixed(
                                    2,
                                  )}
                                </SelectItem>
                                <SelectItem value="large">
                                  {selectedServiceConfig.sizeTiers.large.name} -
                                  $
                                  {selectedServiceConfig.sizeTiers.large.price.toFixed(
                                    2,
                                  )}
                                </SelectItem>
                              </>
                            )}
                          </SelectContent>
                        </Select>
                        <FormDescription>
                          Select the appropriate size for your service
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}

                {/* Add-ons selection */}
                {selectedServiceConfig.addOns &&
                  selectedServiceConfig.addOns.length > 0 && (
                    <FormField
                      control={form.control}
                      name="selectedAddOns"
                      render={({ field }) => (
                        <FormItem>
                          <div className="space-y-2">
                            <FormLabel>Add-on Services</FormLabel>
                            <div className="grid grid-cols-1 gap-2">
                              {selectedServiceConfig.addOns.map((addOn) => (
                                <div
                                  key={addOn.id}
                                  className={`p-3 border rounded-md cursor-pointer transition-colors ${field.value?.includes(addOn.id) ? "bg-primary/10 border-primary" : "hover:bg-muted/50"}`}
                                  onClick={() => {
                                    const currentAddOns = [
                                      ...(field.value || []),
                                    ];
                                    const index = currentAddOns.indexOf(
                                      addOn.id,
                                    );

                                    if (index > -1) {
                                      currentAddOns.splice(index, 1);
                                    } else {
                                      currentAddOns.push(addOn.id);
                                    }

                                    field.onChange(currentAddOns);
                                    // Recalculate price after selection
                                    calculateServicePrice();
                                  }}
                                >
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-2">
                                      <Checkbox
                                        checked={field.value?.includes(
                                          addOn.id,
                                        )}
                                        onCheckedChange={() => {}}
                                      />
                                      <div>
                                        <p className="font-medium text-sm">
                                          {addOn.name}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                          {addOn.description}
                                        </p>
                                      </div>
                                    </div>
                                    <Badge variant="outline">
                                      ${addOn.price.toFixed(2)}
                                    </Badge>
                                  </div>
                                </div>
                              ))}
                            </div>
                            <FormDescription>
                              Select any additional services you need
                            </FormDescription>
                          </div>
                        </FormItem>
                      )}
                    />
                  )}
              </div>
            )}

            {/* Coupon Code Input */}
            <div className="space-y-2 mt-4">
              <FormField
                control={form.control}
                name="couponCode"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center justify-between">
                      <FormLabel>Coupon Code</FormLabel>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 px-2"
                              onClick={handleApplyCoupon}
                              disabled={!field.value || isCalculatingPrice}
                            >
                              {isCalculatingPrice ? (
                                <>
                                  <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                                  Applying...
                                </>
                              ) : (
                                <>
                                  <Tag className="h-4 w-4 mr-1" />
                                  Apply
                                </>
                              )}
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Apply coupon code</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                    <div className="flex space-x-2">
                      <FormControl>
                        <Input
                          placeholder="Enter coupon code"
                          {...field}
                          className={`uppercase ${price?.couponValidation?.isValid ? "border-green-500 focus-visible:ring-green-500" : price?.couponValidation?.message ? "border-red-500 focus-visible:ring-red-500" : ""}`}
                          onChange={(e) => {
                            field.onChange(e.target.value.toUpperCase());
                            // Clear validation message when typing
                            if (price?.couponValidation) {
                              setPrice((prev) =>
                                prev
                                  ? {
                                      ...prev,
                                      couponValidation: undefined,
                                    }
                                  : null,
                              );
                            }
                          }}
                        />
                      </FormControl>
                    </div>
                    {price?.couponValidation?.message && (
                      <div
                        className={`mt-2 text-sm flex items-center ${price?.couponValidation?.isValid ? "text-green-600" : "text-red-600"} animate-in fade-in-50 duration-300`}
                      >
                        {price?.couponValidation?.isValid ? (
                          <CheckCircle className="h-4 w-4 mr-1" />
                        ) : (
                          <AlertCircle className="h-4 w-4 mr-1" />
                        )}
                        {price?.couponValidation?.message}
                      </div>
                    )}
                    <FormDescription>
                      Enter a valid coupon code to get a discount (e.g.,
                      WELCOME10, CLEAN5, GREEN20, WATER15)
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>
        );
      case 4:
        return (
          <div className="space-y-4">
            <div className="p-4 border rounded-md bg-muted/50">
              <h3 className="font-medium mb-2">Service Summary</h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">
                    Service Type:
                  </span>
                  <span className="text-sm font-medium">
                    {getServiceTypeName(form.getValues().serviceType)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Date:</span>
                  <span className="text-sm font-medium">
                    {form.getValues().date
                      ? format(form.getValues().date, "PPP")
                      : ""}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Time:</span>
                  <span className="text-sm font-medium">
                    {form.getValues().time === "morning"
                      ? "Morning (8:00 AM - 12:00 PM)"
                      : form.getValues().time === "afternoon"
                        ? "Afternoon (12:00 PM - 4:00 PM)"
                        : form.getValues().time === "evening"
                          ? "Evening (4:00 PM - 8:00 PM)"
                          : ""}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">
                    Frequency:
                  </span>
                  <span className="text-sm font-medium capitalize">
                    {form.getValues().frequency}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">
                    Location:
                  </span>
                  <span className="text-sm font-medium max-w-[250px] text-right truncate">
                    {userAddress || "Not specified"}
                  </span>
                </div>

                {/* Service-specific details */}
                {form.getValues().serviceType &&
                  serviceFactors[form.getValues().serviceType]?.volume &&
                  form.getValues().volume > 0 && (
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">
                        Volume:
                      </span>
                      <span className="text-sm font-medium">
                        {form.getValues().volume} m³
                      </span>
                    </div>
                  )}

                {form.getValues().serviceType &&
                  serviceFactors[form.getValues().serviceType]?.areaSize &&
                  form.getValues().areaSize > 0 && (
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">
                        Area Size:
                      </span>
                      <span className="text-sm font-medium">
                        {form.getValues().areaSize} m²
                      </span>
                    </div>
                  )}

                {form.getValues().serviceType &&
                  serviceFactors[form.getValues().serviceType]?.duration &&
                  form.getValues().duration > 0 && (
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">
                        Duration:
                      </span>
                      <span className="text-sm font-medium">
                        {form.getValues().duration} hour
                        {form.getValues().duration !== 1 ? "s" : ""}
                      </span>
                    </div>
                  )}
              </div>
            </div>

            {/* Price breakdown */}
            {price ? (
              <div className="p-4 border rounded-md bg-primary/5">
                <h3 className="font-medium mb-2 flex items-center">
                  <CreditCard className="h-4 w-4 mr-1" />
                  Price Breakdown
                </h3>
                <div className="space-y-1">
                  {price.breakdown.map((item, index) => (
                    <div key={index} className="flex justify-between text-sm">
                      <span className="text-muted-foreground">
                        {item.split(": ")[0]}
                      </span>
                      <span className="font-medium">{item.split(": ")[1]}</span>
                    </div>
                  ))}
                  {price.couponDiscount > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground flex items-center">
                        <Percent className="h-3 w-3 mr-1" />
                        Coupon Discount ({form.getValues().couponCode}):
                      </span>
                      <span className="font-medium text-green-600">
                        -${price.couponDiscount.toFixed(2)}
                      </span>
                    </div>
                  )}
                  <div className="border-t mt-2 pt-2 flex justify-between">
                    <span className="font-medium">Total Price:</span>
                    <span className="font-bold text-primary">
                      ${price.totalPrice.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-4 border rounded-md bg-muted/20">
                <div className="flex items-center justify-center space-x-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span className="text-sm text-muted-foreground">
                    Calculating price...
                  </span>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between p-4 border rounded-md">
              <div className="flex items-center space-x-2">
                <CreditCard className="h-5 w-5 text-muted-foreground" />
                <span className="font-medium">Payment Required</span>
              </div>
              <div className="flex items-center">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsPaymentRequired(!isPaymentRequired)}
                >
                  {isPaymentRequired
                    ? "Switch to Post-Payment"
                    : "Switch to Pre-Payment"}
                </Button>
              </div>
            </div>
          </div>
        );
      case 5:
        return (
          <div className="space-y-4">
            <FormField
              control={form.control}
              name="paymentMethod"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Payment Method</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a payment method" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="mobile_money">Mobile Money</SelectItem>
                      <SelectItem value="credit_card">
                        Credit/Debit Card
                      </SelectItem>
                      <SelectItem value="paypal">PayPal</SelectItem>
                      <SelectItem value="wallet">Wallet</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    Select your preferred payment method
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            {form.getValues().paymentMethod === "credit_card" && (
              <div className="mt-4 space-y-4">
                <div className="p-4 border rounded-md bg-primary/5">
                  <h3 className="font-medium mb-2">Payment Information</h3>
                  <div className="space-y-2">
                    <Input placeholder="Card number" className="mb-2" />
                    <div className="grid grid-cols-2 gap-2">
                      <Input placeholder="MM/YY" />
                      <Input placeholder="CVC" />
                    </div>
                    <Input
                      placeholder="Cardholder Name"
                      defaultValue={customerName}
                    />
                  </div>
                </div>
                <div className="p-4 border rounded-md bg-yellow-50">
                  <div className="flex items-center">
                    <AlertCircle className="h-5 w-5 text-yellow-500 mr-2" />
                    <p className="text-sm text-yellow-700">
                      This is a demo integration. No actual payment will be
                      processed.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {form.getValues().paymentMethod === "mobile_money" && (
              <div className="mt-4 space-y-4">
                <div className="p-4 border rounded-md bg-primary/5">
                  <h3 className="font-medium mb-2">Mobile Money Payment</h3>
                  <div className="space-y-2">
                    <Input
                      placeholder="Mobile Number"
                      defaultValue={customerPhone}
                    />
                    <Select defaultValue="mtn">
                      <SelectTrigger>
                        <SelectValue placeholder="Select Provider" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="mtn">MTN Mobile Money</SelectItem>
                        <SelectItem value="vodafone">Vodafone Cash</SelectItem>
                        <SelectItem value="airtel">AirtelTigo Money</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="p-4 border rounded-md bg-yellow-50">
                  <div className="flex items-center">
                    <AlertCircle className="h-5 w-5 text-yellow-500 mr-2" />
                    <p className="text-sm text-yellow-700">
                      This is a demo integration. No actual payment will be
                      processed.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      default:
        return null;
    }
  };

  const renderConfirmation = () => (
    <div className="flex flex-col items-center justify-center py-6 space-y-4 text-center">
      <div className="rounded-full bg-green-100 p-3">
        <CheckCircle className="h-10 w-10 text-green-600" />
      </div>
      <h3 className="text-xl font-semibold">Service Scheduled Successfully!</h3>
      <p className="text-muted-foreground max-w-md">
        Your{" "}
        {form.getValues().serviceType === "waste_pickup"
          ? "waste pickup"
          : "service"}{" "}
        has been scheduled for{" "}
        {form.getValues().date ? format(form.getValues().date, "PPP") : ""}{" "}
        during the {form.getValues().time} time slot.
      </p>

      {price && (
        <div className="bg-primary/5 p-3 rounded-md mt-2">
          <p className="font-medium">
            Total Price: ${price.totalPrice.toFixed(2)}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            {form.getValues().frequency !== "one-time"
              ? "Recurring payment"
              : "One-time payment"}
          </p>
        </div>
      )}

      <div className="flex flex-col w-full max-w-xs space-y-2 mt-4">
        <Button
          onClick={() => {
            setIsScheduleConfirmed(false);
            setStep(1);
            form.reset();
            if (onOpenChange) onOpenChange(false);
          }}
        >
          Done
        </Button>
      </div>
    </div>
  );

  const renderStepIndicator = () => {
    const steps = [
      { icon: <Package className="h-5 w-5" />, label: "Service" },
      { icon: <CalendarIcon className="h-5 w-5" />, label: "Date & Time" },
      { icon: <Repeat className="h-5 w-5" />, label: "Frequency" },
      { icon: <CheckCircle className="h-5 w-5" />, label: "Confirm" },
      { icon: <CreditCard className="h-5 w-5" />, label: "Payment" },
    ];

    return (
      <div className="flex justify-between mb-8">
        {steps.slice(0, isPaymentRequired ? 5 : 4).map((s, i) => (
          <div key={i} className="flex flex-col items-center">
            <div
              className={`rounded-full p-2 ${i + 1 === step ? "bg-primary text-primary-foreground" : i + 1 < step ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"}`}
            >
              {s.icon}
            </div>
            <span
              className={`text-xs mt-1 ${i + 1 === step ? "text-primary font-medium" : i + 1 < step ? "text-primary/80" : "text-muted-foreground"}`}
            >
              {s.label}
            </span>
          </div>
        ))}
      </div>
    );
  };

  // Announce dialog opening for screen readers and voice command users
  useEffect(() => {
    if (open) {
      speak(
        "Service scheduler opened. You can use voice commands to select service type, time, and frequency.",
      );
    }
  }, [open, speak]);

  // Announce step changes
  useEffect(() => {
    if (open) {
      const stepMessages = {
        1: "Step 1: Select service type and location",
        2: "Step 2: Select date and time",
        3: "Step 3: Select service frequency and details",
        4: "Step 4: Review and confirm your service",
        5: "Step 5: Payment information",
      };

      speak(stepMessages[step as keyof typeof stepMessages] || "");
    }
  }, [step, open, speak]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] bg-background">
        <DialogHeader>
          <DialogTitle>Schedule a Service</DialogTitle>
          <DialogDescription>
            Complete the form below to schedule your service.
          </DialogDescription>
        </DialogHeader>

        {!isScheduleConfirmed ? (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {renderStepIndicator()}
              {renderStepContent()}
              <DialogFooter className="flex justify-between">
                {step > 1 ? (
                  <Button type="button" variant="outline" onClick={handleBack}>
                    Back
                  </Button>
                ) : (
                  <div></div>
                )}
                <Button
                  type="submit"
                  disabled={
                    isProcessingPayment ||
                    isCalculatingPrice ||
                    isLoadingLocation ||
                    isLoadingAddress
                  }
                  onClick={(e) => {
                    console.log("Next button clicked, current step:", step);
                    console.log("Form values:", form.getValues());
                    console.log("Form errors:", form.formState.errors);

                    // Clear any previous location errors when trying to proceed
                    if (locationError && step === 1) {
                      setLocationError(null);
                    }

                    // Trigger validation for current step fields
                    const currentStepFields = {
                      1: ["serviceType"],
                      2: ["date", "time"],
                      3: ["frequency"],
                      4: ["paymentMethod"],
                      5: [],
                    };

                    const fieldsToValidate =
                      currentStepFields[
                        step as keyof typeof currentStepFields
                      ] || [];
                    fieldsToValidate.forEach((field) => {
                      form.trigger(field as any);
                    });
                  }}
                >
                  {isProcessingPayment ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Processing Payment...
                    </>
                  ) : isCalculatingPrice ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Calculating...
                    </>
                  ) : isLoadingLocation ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Getting Location...
                    </>
                  ) : isLoadingAddress ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Looking up Address...
                    </>
                  ) : step < 4 ? (
                    "Next"
                  ) : step === 4 && isPaymentRequired ? (
                    "Proceed to Payment"
                  ) : step === 5 && isPaymentRequired ? (
                    "Pay Now"
                  ) : (
                    "Confirm Schedule"
                  )}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        ) : (
          renderConfirmation()
        )}
      </DialogContent>
    </Dialog>
  );
};

export default ServiceScheduler;

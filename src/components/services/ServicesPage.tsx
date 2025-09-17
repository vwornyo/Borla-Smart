import React, { useState, useEffect } from "react";
import Header from "../layout/Header";
import Footer from "../layout/Footer";
import ServicesList from "./ServicesList";
import ServiceScheduler from "./ServiceScheduler";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle, Info } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

const ServicesPage: React.FC = () => {
  const [isSchedulerOpen, setIsSchedulerOpen] = useState(false);
  const [selectedServiceType, setSelectedServiceType] = useState("");
  const [customerInfo, setCustomerInfo] = useState({
    name: "John Doe",
    email: "john.doe@example.com",
    phone: "+233500000000",
  });

  const handleSelectService = (serviceType: string) => {
    setSelectedServiceType(serviceType);
    setIsSchedulerOpen(true);
  };

  const handleScheduleConfirmed = (data: any) => {
    console.log("Service scheduled:", data);
    setIsSchedulerOpen(false);
    // In a real implementation, this would save the scheduled service to a database
  };

  // Set the selected service type in the scheduler when it opens
  useEffect(() => {
    if (isSchedulerOpen && selectedServiceType) {
      // This would be handled by the scheduler component
      console.log("Opening scheduler for service type:", selectedServiceType);
    }
  }, [isSchedulerOpen, selectedServiceType]);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1">
        <div className="container mx-auto py-6">
          <Tabs defaultValue="services" className="w-full">
            <TabsList className="grid w-full grid-cols-3 mb-8">
              <TabsTrigger value="services">Available Services</TabsTrigger>
              <TabsTrigger value="pricing">Pricing Information</TabsTrigger>
              <TabsTrigger value="faq">FAQ</TabsTrigger>
            </TabsList>

            <TabsContent value="services">
              <ServicesList onSelectService={handleSelectService} />
            </TabsContent>

            <TabsContent value="pricing">
              <div className="max-w-4xl mx-auto">
                <h2 className="text-2xl font-bold mb-6">Pricing Information</h2>

                <Alert className="mb-6">
                  <Info className="h-4 w-4" />
                  <AlertTitle>Pricing Factors</AlertTitle>
                  <AlertDescription>
                    Our service prices are calculated based on several factors
                    including service type, frequency, volume, area size, and
                    location.
                  </AlertDescription>
                </Alert>

                <div className="grid gap-6">
                  <Card>
                    <CardContent className="pt-6">
                      <h3 className="text-lg font-semibold mb-4">
                        Base Pricing
                      </h3>
                      <p className="mb-4">
                        Each service has a base price that covers standard
                        service delivery:
                      </p>
                      <ul className="list-disc pl-6 space-y-2">
                        <li>
                          <span className="font-medium">Waste Pickup:</span>{" "}
                          $19.99 per service
                        </li>
                        <li>
                          <span className="font-medium">Recycling:</span> $14.99
                          per service
                        </li>
                        <li>
                          <span className="font-medium">Home Cleaning:</span>{" "}
                          $59.99 per service
                        </li>
                        <li>
                          <span className="font-medium">Fumigation:</span>{" "}
                          $49.99 per service
                        </li>
                        <li>
                          <span className="font-medium">Gardening:</span> $39.99
                          per service
                        </li>
                        <li>
                          <span className="font-medium">Plumbing:</span> $69.99
                          per service
                        </li>
                      </ul>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="pt-6">
                      <h3 className="text-lg font-semibold mb-4">
                        Frequency Discounts
                      </h3>
                      <p className="mb-4">
                        Regular scheduling provides discounts on the base price:
                      </p>
                      <ul className="list-disc pl-6 space-y-2">
                        <li>
                          <span className="font-medium">Daily:</span> 25%
                          discount on base price
                        </li>
                        <li>
                          <span className="font-medium">Weekly:</span> 15%
                          discount on base price
                        </li>
                        <li>
                          <span className="font-medium">Bi-weekly:</span> 10%
                          discount on base price
                        </li>
                        <li>
                          <span className="font-medium">Monthly:</span> 5%
                          discount on base price
                        </li>
                        <li>
                          <span className="font-medium">One-time:</span> No
                          discount (standard price)
                        </li>
                      </ul>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="pt-6">
                      <h3 className="text-lg font-semibold mb-4">
                        Additional Factors
                      </h3>
                      <p className="mb-4">
                        These factors may increase the final price:
                      </p>
                      <ul className="list-disc pl-6 space-y-2">
                        <li>
                          <span className="font-medium">Volume:</span> For waste
                          pickup and laundry services, larger volumes increase
                          the price
                        </li>
                        <li>
                          <span className="font-medium">Area Size:</span> For
                          cleaning, fumigation, gardening, painting, and
                          landscaping, larger areas increase the price
                        </li>
                        <li>
                          <span className="font-medium">Duration:</span> For
                          services charged by time (cleaning, gardening, etc.),
                          longer durations increase the price
                        </li>
                        <li>
                          <span className="font-medium">Distance:</span> Service
                          locations further from our service centers may incur
                          additional fees
                        </li>
                      </ul>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="faq">
              <div className="max-w-4xl mx-auto">
                <h2 className="text-2xl font-bold mb-6">
                  Frequently Asked Questions
                </h2>

                <div className="space-y-6">
                  <Card>
                    <CardContent className="pt-6">
                      <h3 className="text-lg font-semibold mb-2">
                        How do I schedule a service?
                      </h3>
                      <p>
                        Simply browse our available services, select the one you
                        need, and click "Schedule Now". Follow the steps to
                        select your preferred date, time, and service details.
                      </p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="pt-6">
                      <h3 className="text-lg font-semibold mb-2">
                        What payment methods do you accept?
                      </h3>
                      <p>
                        We accept credit/debit cards, mobile money payments,
                        PayPal, and wallet payments through our secure payment
                        system.
                      </p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="pt-6">
                      <h3 className="text-lg font-semibold mb-2">
                        Can I reschedule a service?
                      </h3>
                      <p>
                        Yes, you can reschedule a service up to 24 hours before
                        the scheduled time through your account dashboard
                        without any penalty.
                      </p>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </main>

      <Footer />

      <ServiceScheduler
        open={isSchedulerOpen}
        onOpenChange={setIsSchedulerOpen}
        onScheduleConfirmed={handleScheduleConfirmed}
        customerEmail={customerInfo.email}
        customerName={customerInfo.name}
        customerPhone={customerInfo.phone}
        paystackPublicKey="pk_test_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
      />
    </div>
  );
};

export default ServicesPage;

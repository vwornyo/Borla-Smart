import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  MapPin,
  Clock,
  CreditCard,
  Recycle,
  Truck,
  Calendar,
  Sparkles,
  Shield,
} from "lucide-react";

const features = [
  {
    icon: <Calendar className="h-10 w-10 text-primary" />,
    title: "Easy Scheduling",
    description:
      "Book services with a few clicks and choose from flexible time slots that fit your schedule.",
  },
  {
    icon: <Truck className="h-10 w-10 text-primary" />,
    title: "Real-time Tracking",
    description:
      "Track your service provider's location and get accurate ETAs for all scheduled services.",
  },
  {
    icon: <Recycle className="h-10 w-10 text-primary" />,
    title: "Sustainable Solutions",
    description:
      "Support eco-friendly waste management practices with proper segregation and recycling.",
  },
  {
    icon: <CreditCard className="h-10 w-10 text-primary" />,
    title: "Secure Payments",
    description:
      "Pay securely online with multiple payment options and get digital receipts instantly.",
  },
  {
    icon: <Sparkles className="h-10 w-10 text-primary" />,
    title: "Quality Service",
    description:
      "All service providers are vetted professionals committed to delivering excellent service.",
  },
  {
    icon: <Shield className="h-10 w-10 text-primary" />,
    title: "Service Guarantee",
    description:
      "Satisfaction guaranteed with our service quality promise and easy rescheduling options.",
  },
];

const FeaturesSection: React.FC = () => {
  return (
    <section className="py-16 bg-muted/50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold tracking-tight mb-2">
            Why Choose Borla
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Our platform offers a comprehensive solution for all your waste
            management and home service needs
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <Card
              key={index}
              className="border-none shadow-sm hover:shadow-md transition-shadow"
            >
              <CardHeader>
                <div className="mb-2">{feature.icon}</div>
                <CardTitle>{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base">
                  {feature.description}
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;

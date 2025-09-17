import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Trash2,
  Recycle,
  Bug,
  Scissors,
  Droplet,
  Home,
  Sparkles,
  Star,
} from "lucide-react";

interface ServiceCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  price: string;
  popular?: boolean;
  onSelect: () => void;
}

const ServiceCard: React.FC<ServiceCardProps> = ({
  icon,
  title,
  description,
  price,
  popular = false,
  onSelect,
}) => {
  return (
    <Card
      className={`overflow-hidden transition-all ${popular ? "border-primary shadow-md" : ""}`}
    >
      {popular && (
        <div className="bg-primary text-primary-foreground text-xs font-medium py-1 text-center">
          Most Popular
        </div>
      )}
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-full bg-primary/10 text-primary">
              {icon}
            </div>
            <CardTitle className="text-lg">{title}</CardTitle>
          </div>
          {popular && (
            <Star className="h-5 w-5 text-yellow-500 fill-yellow-500" />
          )}
        </div>
        <CardDescription className="pt-2">{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">
          {price}
          <span className="text-sm font-normal text-muted-foreground">
            {" "}
            /service
          </span>
        </div>
      </CardContent>
      <CardFooter>
        <Button onClick={onSelect} className="w-full">
          Schedule Now
        </Button>
      </CardFooter>
    </Card>
  );
};

interface ServicesListProps {
  onSelectService: (serviceType: string) => void;
}

const ServicesList: React.FC<ServicesListProps> = ({ onSelectService }) => {
  const services = [
    {
      id: "waste_pickup",
      icon: <Trash2 className="h-5 w-5" />,
      title: "Waste Pickup",
      description: "Regular collection of household waste from your doorstep",
      price: "$19.99",
      popular: true,
    },
    {
      id: "scraps",
      icon: <Recycle className="h-5 w-5" />,
      title: "Recycling Service",
      description: "Separate collection and processing of recyclable materials",
      price: "$14.99",
    },
    {
      id: "cleaning",
      icon: <Sparkles className="h-5 w-5" />,
      title: "Home Cleaning",
      description: "Thorough cleaning of your home by professional cleaners",
      price: "$59.99",
      popular: true,
    },
    {
      id: "fumigation",
      icon: <Bug className="h-5 w-5" />,
      title: "Fumigation",
      description: "Professional pest control and fumigation services",
      price: "$49.99",
    },
    {
      id: "gardening",
      icon: <Scissors className="h-5 w-5" />,
      title: "Gardening",
      description: "Lawn maintenance, trimming, and garden care services",
      price: "$39.99",
    },
    {
      id: "house_help",
      icon: <Droplet className="h-5 w-5" />,
      title: "Plumbing Service",
      description: "Repairs, maintenance and installation of plumbing systems",
      price: "$69.99",
    },
  ];

  return (
    <div className="container mx-auto py-12 px-4">
      <div className="text-center mb-12">
        <h1 className="text-3xl font-bold tracking-tight mb-2">Our Services</h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Choose from our range of professional home and waste management
          services, all available at your fingertips.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {services.map((service) => (
          <ServiceCard
            key={service.id}
            icon={service.icon}
            title={service.title}
            description={service.description}
            price={service.price}
            popular={service.popular}
            onSelect={() => onSelectService(service.id)}
          />
        ))}
      </div>
    </div>
  );
};

export default ServicesList;

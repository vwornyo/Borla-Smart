import React from "react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ShoppingBag, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface MarketplaceItemProps {
  id: string;
  name: string;
  price: number;
  image: string;
  category: string;
}

interface MarketplacePreviewProps {
  title?: string;
  description?: string;
  items?: MarketplaceItemProps[];
  onViewAll?: () => void;
  onItemClick?: (item: MarketplaceItemProps) => void;
}

const MarketplacePreview = ({
  title = "Marketplace",
  description = "Browse our featured products for waste management and home services",
  items = [
    {
      id: "1",
      name: "Premium Waste Bin",
      price: 89.99,
      image:
        "https://images.unsplash.com/photo-1610492219843-0f0a08af1987?w=400&q=80",
      category: "Waste Management",
    },
    {
      id: "2",
      name: "Compost Starter Kit",
      price: 49.99,
      image:
        "https://images.unsplash.com/photo-1621798751715-61d697b001a0?w=400&q=80",
      category: "Composting",
    },
    {
      id: "3",
      name: "Recycling Separator",
      price: 34.99,
      image:
        "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=400&q=80",
      category: "Recycling",
    },
    {
      id: "4",
      name: "Garden Tool Set",
      price: 79.99,
      image:
        "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?w=400&q=80",
      category: "Gardening",
    },
  ],
  onViewAll = () => console.log("View all marketplace items"),
  onItemClick = (item) => console.log("Item clicked:", item),
}: MarketplacePreviewProps) => {
  return (
    <Card className="w-full h-full bg-white overflow-hidden">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-xl font-bold">{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
          </div>
          <Button
            variant="ghost"
            className="flex items-center gap-1 text-primary"
            onClick={onViewAll}
          >
            View All <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="group cursor-pointer rounded-lg overflow-hidden border border-gray-200 transition-all hover:shadow-md"
              onClick={() => onItemClick(item)}
            >
              <div className="aspect-square relative overflow-hidden bg-gray-100">
                <img
                  src={item.image}
                  alt={item.name}
                  className="object-cover w-full h-full transition-transform group-hover:scale-105"
                />
              </div>
              <div className="p-3">
                <div className="text-xs text-gray-500 mb-1">
                  {item.category}
                </div>
                <h3 className="font-medium text-sm line-clamp-1">
                  {item.name}
                </h3>
                <div className="mt-1 font-semibold">
                  ${item.price.toFixed(2)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
      <CardFooter className="flex justify-center border-t pt-4">
        <Button onClick={onViewAll} className="gap-2">
          <ShoppingBag className="h-4 w-4" />
          Browse Marketplace
        </Button>
      </CardFooter>
    </Card>
  );
};

export default MarketplacePreview;

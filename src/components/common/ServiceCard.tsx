import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface ServiceCardProps {
  title: string;
  description: string;
  icon: LucideIcon;
  price?: string;
  badgeText?: string;
  badgeVariant?: "default" | "secondary" | "destructive" | "outline";
  buttonText?: string;
  onClick?: () => void;
  className?: string;
  iconClassName?: string;
}

const ServiceCard: React.FC<ServiceCardProps> = ({
  title,
  description,
  icon: Icon,
  price,
  badgeText,
  badgeVariant = "secondary",
  buttonText = "Select",
  onClick,
  className,
  iconClassName,
}) => {
  return (
    <Card className={cn("overflow-hidden h-full", className)}>
      <CardContent className="p-6">
        <div className="flex flex-col h-full">
          <div className="flex items-start gap-4">
            <div
              className={cn(
                "p-2 rounded-full bg-primary/10 text-primary",
                iconClassName,
              )}
            >
              <Icon className="h-6 w-6" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <h3 className="font-medium text-lg">{title}</h3>
                {badgeText && <Badge variant={badgeVariant}>{badgeText}</Badge>}
              </div>
              <p className="text-muted-foreground mt-2">{description}</p>
            </div>
          </div>

          {price && (
            <div className="mt-4 text-lg font-bold">Starting from {price}</div>
          )}

          <div className="mt-auto pt-4">
            <Button onClick={onClick} className="w-full">
              {buttonText}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ServiceCard;

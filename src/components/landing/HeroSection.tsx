import React from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight, Trash2, Sparkles, Calendar } from "lucide-react";

interface HeroSectionProps {
  onGetStarted: () => void;
}

const HeroSection: React.FC<HeroSectionProps> = ({ onGetStarted }) => {
  return (
    <div className="relative overflow-hidden bg-background">
      {/* Background pattern */}
      <div className="absolute inset-0 bg-grid-slate-100 [mask-image:linear-gradient(0deg,#fff,rgba(255,255,255,0.6))] dark:bg-grid-slate-700/25 dark:[mask-image:linear-gradient(0deg,rgba(255,255,255,0.1),rgba(255,255,255,0.5))]" />

      <div className="relative container mx-auto px-4 py-16 md:py-24 lg:py-32">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight mb-6">
              Smart Waste Management & Home Services
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-lg">
              Schedule waste collection, cleaning, and home services with just a
              few clicks. Track in real-time and manage everything from one
              platform.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button size="lg" onClick={onGetStarted} className="gap-2">
                Get Started <ArrowRight className="h-4 w-4" />
              </Button>
              <Button size="lg" variant="outline">
                Learn More
              </Button>
            </div>

            <div className="mt-12 flex flex-col sm:flex-row gap-6">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-full bg-primary/10 text-primary">
                  <Trash2 className="h-5 w-5" />
                </div>
                <span className="font-medium">Waste Collection</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-full bg-primary/10 text-primary">
                  <Sparkles className="h-5 w-5" />
                </div>
                <span className="font-medium">Home Cleaning</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-full bg-primary/10 text-primary">
                  <Calendar className="h-5 w-5" />
                </div>
                <span className="font-medium">Easy Scheduling</span>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="relative z-10 rounded-lg overflow-hidden shadow-xl">
              <img
                src="https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=800&q=80"
                alt="Waste management service"
                className="w-full h-auto"
              />
            </div>
            <div className="absolute -bottom-6 -left-6 z-0 w-64 h-64 rounded-full bg-primary/20 blur-3xl" />
            <div className="absolute -top-6 -right-6 z-0 w-64 h-64 rounded-full bg-secondary/20 blur-3xl" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default HeroSection;

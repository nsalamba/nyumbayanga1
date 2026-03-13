import React from "react";
import { Ruler, Bed, Bath, Download, ArrowRight } from "lucide-react";
import { useGetHousingPlans } from "@workspace/api-client-react";
import { formatZMW } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

export default function HousingPlans() {
  const { data: plans, isLoading } = useGetHousingPlans();

  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <div>
        <Badge variant="accent" className="mb-3">New Feature</Badge>
        <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-3">Architectural Plans</h1>
        <p className="text-lg text-muted-foreground max-w-2xl">
          Building your own home? Browse professional blueprints and house designs ready to build in Zambia.
        </p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-[400px] bg-secondary/50 animate-pulse rounded-3xl"></div>
          ))}
        </div>
      ) : plans && plans.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {plans.map(plan => (
            <div key={plan.id} className="bg-card rounded-3xl overflow-hidden border border-border shadow-sm group flex flex-col md:flex-row">
              {/* Image side */}
              <div className="w-full md:w-2/5 h-64 md:h-auto relative bg-secondary">
                {/* fallback floor plan architecture */}
                <img 
                  src={plan.imageUrl || "https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=800&h=800&fit=crop"} 
                  alt={plan.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                {plan.isPopular && (
                  <Badge variant="accent" className="absolute top-4 left-4 shadow-md font-bold">
                    Popular
                  </Badge>
                )}
              </div>
              
              {/* Content side */}
              <div className="w-full md:w-3/5 p-6 flex flex-col">
                <div className="mb-1 text-sm text-primary font-bold tracking-wider uppercase">
                  {plan.style} Design
                </div>
                <h3 className="text-2xl font-display font-bold text-foreground mb-2 group-hover:text-primary transition-colors">
                  {plan.title}
                </h3>
                <p className="text-muted-foreground text-sm line-clamp-2 mb-6">
                  {plan.description}
                </p>
                
                <div className="grid grid-cols-3 gap-4 mb-6">
                  <div className="flex flex-col items-center justify-center p-3 bg-secondary/50 rounded-xl">
                    <Bed className="w-5 h-5 text-muted-foreground mb-1" />
                    <span className="font-bold text-foreground">{plan.bedrooms}</span>
                  </div>
                  <div className="flex flex-col items-center justify-center p-3 bg-secondary/50 rounded-xl">
                    <Bath className="w-5 h-5 text-muted-foreground mb-1" />
                    <span className="font-bold text-foreground">{plan.bathrooms}</span>
                  </div>
                  <div className="flex flex-col items-center justify-center p-3 bg-secondary/50 rounded-xl">
                    <Ruler className="w-5 h-5 text-muted-foreground mb-1" />
                    <span className="font-bold text-foreground">{plan.floorArea}m²</span>
                  </div>
                </div>

                <div className="mt-auto flex items-center justify-between border-t border-border pt-4">
                  <div>
                    <div className="text-xs text-muted-foreground mb-0.5">Plan Price</div>
                    <div className="text-xl font-bold text-foreground">{formatZMW(plan.price)}</div>
                  </div>
                  <button className="flex items-center gap-2 bg-primary text-white px-5 py-2.5 rounded-xl font-semibold hover:bg-primary/90 transition-colors shadow-sm hover:shadow-primary/30">
                    <Download className="w-4 h-4" />
                    Buy Plan
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-24 bg-card rounded-3xl border border-dashed border-border">
          <Ruler className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
          <h3 className="text-xl font-medium text-foreground">Coming Soon</h3>
          <p className="text-muted-foreground max-w-md mx-auto mt-2">
            We are working with top Zambian architects to bring you the best housing plans. Check back soon.
          </p>
        </div>
      )}
    </div>
  );
}

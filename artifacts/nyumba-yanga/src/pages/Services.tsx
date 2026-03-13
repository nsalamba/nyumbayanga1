import React, { useState } from "react";
import { Search, Star, ShieldCheck, Wrench, Briefcase, ChevronDown } from "lucide-react";
import { useGetServices, GetServicesCategory } from "@workspace/api-client-react";
import { formatZMW } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

const CATEGORIES: { id: GetServicesCategory | '', label: string }[] = [
  { id: '', label: 'All Services' },
  { id: 'builder', label: 'Builders' },
  { id: 'plumber', label: 'Plumbers' },
  { id: 'electrician', label: 'Electricians' },
  { id: 'housekeeper', label: 'Housekeepers' },
  { id: 'architect', label: 'Architects' },
  { id: 'mover', label: 'Movers' },
  { id: 'cleaner', label: 'Cleaners' },
  { id: 'painter', label: 'Painters' }
];

export default function Services() {
  const [activeCategory, setActiveCategory] = useState<GetServicesCategory | ''>('');
  
  const { data: services, isLoading } = useGetServices(
    activeCategory ? { category: activeCategory } : {}
  );

  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <div className="bg-primary rounded-3xl p-8 sm:p-12 text-white relative overflow-hidden">
        <div className="absolute right-0 top-0 w-1/3 h-full bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-accent/20 to-transparent blur-3xl"></div>
        <div className="relative z-10 max-w-2xl">
          <Badge variant="accent" className="mb-4">Services Marketplace</Badge>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold leading-tight mb-4">
            Find Trusted Professionals for Your Home
          </h1>
          <p className="text-primary-foreground/80 text-lg mb-8">
            From quick repairs to full renovations, hire verified experts reviewed by the Nyumba Yanga community.
          </p>
          
          <div className="bg-white rounded-xl p-2 flex gap-2">
            <div className="flex-1 flex items-center gap-3 px-4 text-foreground">
              <Search className="w-5 h-5 text-muted-foreground" />
              <input 
                type="text" 
                placeholder="What service do you need?" 
                className="w-full bg-transparent border-none outline-none"
              />
            </div>
            <button className="bg-accent text-accent-foreground px-6 py-3 rounded-lg font-bold hover:bg-accent/90 transition-colors">
              Search
            </button>
          </div>
        </div>
      </div>

      {/* Categories Filter */}
      <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
        {CATEGORIES.map(cat => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`whitespace-nowrap px-5 py-2.5 rounded-xl text-sm font-semibold transition-all border ${
              activeCategory === cat.id 
                ? 'bg-primary text-primary-foreground border-primary shadow-md' 
                : 'bg-card text-foreground border-border hover:border-primary/50'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Results */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="h-48 bg-secondary/50 animate-pulse rounded-2xl"></div>
          ))}
        </div>
      ) : services && services.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {services.map(provider => (
            <div key={provider.id} className="bg-card rounded-2xl border border-border p-5 hover:shadow-xl hover:border-primary/30 transition-all duration-300 group">
              <div className="flex gap-4 mb-4">
                <div className="w-16 h-16 rounded-xl bg-secondary overflow-hidden shrink-0">
                  <img 
                    src={provider.imageUrl || `${import.meta.env.BASE_URL}images/avatar-placeholder.png`} 
                    alt={provider.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start gap-2">
                    <h3 className="font-bold text-lg text-foreground line-clamp-1 group-hover:text-primary transition-colors">
                      {provider.name}
                    </h3>
                    {provider.isVerified && (
                      <ShieldCheck className="w-5 h-5 text-green-500 shrink-0" />
                    )}
                  </div>
                  <p className="text-primary font-medium text-sm capitalize">{provider.category}</p>
                  
                  <div className="flex items-center gap-1.5 mt-1.5 text-sm">
                    <Star className="w-4 h-4 fill-accent text-accent" />
                    <span className="font-bold">{provider.rating}</span>
                    <span className="text-muted-foreground">({provider.reviewCount} reviews)</span>
                  </div>
                </div>
              </div>

              <div className="bg-secondary/40 rounded-xl p-3 mb-4 text-sm text-foreground/80 line-clamp-2">
                {provider.description}
              </div>

              <div className="flex items-center justify-between mt-auto pt-4 border-t border-border">
                <div>
                  <div className="text-xs text-muted-foreground mb-0.5">Est. Rate</div>
                  <div className="font-bold text-foreground">
                    {provider.priceFrom ? formatZMW(provider.priceFrom) : 'Varies'} 
                    {provider.priceUnit && <span className="text-muted-foreground font-normal text-sm"> / {provider.priceUnit}</span>}
                  </div>
                </div>
                <button className="px-4 py-2 bg-primary/10 text-primary hover:bg-primary hover:text-white rounded-lg font-semibold transition-colors text-sm">
                  Contact
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-card rounded-3xl border border-dashed border-border">
          <Wrench className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
          <h3 className="text-lg font-medium text-foreground">No service providers found</h3>
          <p className="text-muted-foreground">Try selecting a different category.</p>
        </div>
      )}
    </div>
  );
}

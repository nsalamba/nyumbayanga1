import React from "react";
import { Link } from "wouter";
import { MapPin, Bed, Bath, ShieldCheck, GraduationCap, Heart } from "lucide-react";
import { Property } from "@workspace/api-client-react";
import { formatZMW, cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

interface PropertyCardProps {
  property: Property;
  className?: string;
}

export function PropertyCard({ property, className }: PropertyCardProps) {
  // Use a fallback stock image if no imageUrl provided by API
  const imageUrl = property.imageUrl || "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&h=600&fit=crop";

  return (
    <Link href={`/properties/${property.id}`} className={cn(
      "group block bg-card rounded-2xl overflow-hidden border border-border shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1",
      className
    )}>
      <div className="relative aspect-[4/3] overflow-hidden">
        {/* fallback house real estate */}
        <img 
          src={imageUrl} 
          alt={property.title} 
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        
        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-2 items-start">
          <Badge variant="accent" className="font-bold shadow-md capitalize">
            For {property.type}
          </Badge>
          {property.isFeatured && (
            <Badge className="bg-primary/90 backdrop-blur-sm shadow-md">Featured</Badge>
          )}
        </div>
        
        {/* Favorite Button */}
        <button 
          className="absolute top-3 right-3 p-2 rounded-full bg-background/50 backdrop-blur-md text-foreground hover:bg-background hover:text-destructive transition-colors shadow-sm"
          onClick={(e) => {
            e.preventDefault();
            // Handle favorite mutation here
          }}
        >
          <Heart className="w-4 h-4" />
        </button>

        {/* Bottom Badges */}
        <div className="absolute bottom-3 left-3 flex flex-wrap gap-2">
          {property.landlordVerified && (
            <Badge variant="success" className="gap-1 backdrop-blur-md bg-green-500/90 text-white border-none shadow-md">
              <ShieldCheck className="w-3 h-3" />
              Verified
            </Badge>
          )}
          {property.isStudentFriendly && (
            <Badge variant="student" className="gap-1 backdrop-blur-md bg-purple-500/90 text-white border-none shadow-md">
              <GraduationCap className="w-3 h-3" />
              Student
            </Badge>
          )}
        </div>
      </div>

      <div className="p-4 sm:p-5 flex flex-col gap-3">
        <div>
          <div className="text-xl font-display font-bold text-primary mb-1">
            {formatZMW(property.price)}
            {property.type === 'rent' && <span className="text-sm font-sans font-normal text-muted-foreground">/mo</span>}
          </div>
          <h3 className="font-semibold text-foreground line-clamp-1 group-hover:text-primary transition-colors">
            {property.title}
          </h3>
          <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
            <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="line-clamp-1">{property.area}, {property.city}</span>
          </p>
        </div>

        <div className="flex items-center gap-4 text-sm text-muted-foreground pt-3 border-t border-border/50">
          <div className="flex items-center gap-1.5">
            <Bed className="w-4 h-4 text-foreground/70" />
            <span>{property.bedrooms} Beds</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Bath className="w-4 h-4 text-foreground/70" />
            <span>{property.bathrooms} Baths</span>
          </div>
        </div>
      </div>
    </Link>
  );
}

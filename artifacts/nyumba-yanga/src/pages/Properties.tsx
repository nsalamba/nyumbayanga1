import React, { useState } from "react";
import { Filter, SlidersHorizontal } from "lucide-react";
import { useGetProperties, GetPropertiesType } from "@workspace/api-client-react";
import { PropertyCard } from "@/components/PropertyCard";

export default function Properties() {
  const [filters, setFilters] = useState({
    type: '' as GetPropertiesType | '',
    location: '',
    bedrooms: ''
  });

  // Convert empty strings to undefined for API call
  const queryParams = {
    ...(filters.type ? { type: filters.type } : {}),
    ...(filters.location ? { location: filters.location } : {}),
    ...(filters.bedrooms ? { bedrooms: parseInt(filters.bedrooms) } : {})
  };

  const { data: properties, isLoading } = useGetProperties(queryParams);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Explore Properties</h1>
          <p className="text-muted-foreground mt-1">Find houses, apartments, and student rooms across Zambia.</p>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-card p-4 rounded-2xl border border-border shadow-sm flex flex-col sm:flex-row gap-3">
        <div className="flex-1 flex items-center gap-2 bg-secondary/50 px-3 py-2 rounded-xl">
          <Filter className="w-4 h-4 text-muted-foreground" />
          <select 
            value={filters.type} 
            onChange={(e) => setFilters(prev => ({ ...prev, type: e.target.value as GetPropertiesType | '' }))}
            className="bg-transparent border-none outline-none w-full text-sm font-medium"
          >
            <option value="">All Types</option>
            <option value="rent">For Rent</option>
            <option value="buy">For Sale</option>
            <option value="student">Student Housing</option>
          </select>
        </div>
        
        <div className="flex-1 flex items-center gap-2 bg-secondary/50 px-3 py-2 rounded-xl">
          <input 
            type="text" 
            placeholder="Location (e.g. Lusaka)" 
            value={filters.location}
            onChange={(e) => setFilters(prev => ({ ...prev, location: e.target.value }))}
            className="bg-transparent border-none outline-none w-full text-sm font-medium placeholder:text-muted-foreground"
          />
        </div>

        <div className="flex-1 flex items-center gap-2 bg-secondary/50 px-3 py-2 rounded-xl">
          <select 
            value={filters.bedrooms} 
            onChange={(e) => setFilters(prev => ({ ...prev, bedrooms: e.target.value }))}
            className="bg-transparent border-none outline-none w-full text-sm font-medium"
          >
            <option value="">Any Bedrooms</option>
            <option value="1">1+ Beds</option>
            <option value="2">2+ Beds</option>
            <option value="3">3+ Beds</option>
            <option value="4">4+ Beds</option>
          </select>
        </div>

        <button className="bg-primary text-white p-2.5 rounded-xl hover:bg-primary/90 transition-colors flex items-center justify-center shrink-0">
          <SlidersHorizontal className="w-5 h-5" />
        </button>
      </div>

      {/* Results Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-4">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="h-[380px] bg-secondary/50 animate-pulse rounded-2xl"></div>
          ))}
        </div>
      ) : properties && properties.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-4">
          {properties.map(property => (
            <PropertyCard key={property.id} property={property} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-card rounded-3xl border border-dashed border-border mt-4 flex flex-col items-center">
          <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center mb-4">
            <Filter className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-xl font-semibold text-foreground">No properties found</h3>
          <p className="text-muted-foreground mt-2 max-w-md">
            We couldn't find any properties matching your current filters. Try adjusting your search criteria.
          </p>
          <button 
            onClick={() => setFilters({ type: '', location: '', bedrooms: '' })}
            className="mt-6 px-6 py-2 rounded-full bg-secondary text-foreground font-medium hover:bg-secondary/80 transition-colors"
          >
            Clear Filters
          </button>
        </div>
      )}
    </div>
  );
}

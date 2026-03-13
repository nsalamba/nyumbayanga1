import React, { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { School, Hospital, ShoppingBag, Coffee, Trees, MapPin, Search, X, ChevronRight } from "lucide-react";
import { useGetProperties } from "@workspace/api-client-react";
import { formatZMW } from "@/lib/utils";

type AmenityType = "schools" | "hospitals" | "malls" | "restaurants" | "parks";

interface Amenity {
  name: string;
  type: AmenityType;
  lat: number;
  lng: number;
  info?: string;
}

const ZAMBIA_AMENITIES: Amenity[] = [
  { name: "University of Zambia", type: "schools", lat: -15.4135, lng: 28.3110, info: "State university, Lusaka" },
  { name: "Lusaka International School", type: "schools", lat: -15.3800, lng: 28.3200, info: "International curriculum" },
  { name: "Rhodes Park School", type: "schools", lat: -15.3950, lng: 28.3350, info: "K-12 school" },
  { name: "Copper Belt University", type: "schools", lat: -12.8200, lng: 28.2150, info: "Kitwe, Copperbelt" },
  { name: "Chalimbana University", type: "schools", lat: -15.3000, lng: 28.5200, info: "Teacher training university" },

  { name: "University Teaching Hospital", type: "hospitals", lat: -15.4150, lng: 28.3130, info: "Main referral hospital" },
  { name: "Levy Mwanawasa Hospital", type: "hospitals", lat: -15.4300, lng: 28.3400, info: "Government hospital" },
  { name: "Maina Soko Medical Centre", type: "hospitals", lat: -15.3500, lng: 28.3450, info: "Military hospital" },
  { name: "Kitwe Central Hospital", type: "hospitals", lat: -12.8050, lng: 28.2180, info: "Copperbelt regional hospital" },
  { name: "Ndola Central Hospital", type: "hospitals", lat: -12.9700, lng: 28.6200, info: "Ndola referral hospital" },

  { name: "Manda Hill Mall", type: "malls", lat: -15.3994, lng: 28.3230, info: "Lusaka's premier shopping centre" },
  { name: "Levy Junction Mall", type: "malls", lat: -15.4280, lng: 28.3490, info: "Multi-level retail & entertainment" },
  { name: "Arcades Shopping Centre", type: "malls", lat: -15.4100, lng: 28.3300, info: "Fashion & grocery stores" },
  { name: "East Park Mall", type: "malls", lat: -15.3900, lng: 28.3600, info: "East Lusaka shopping hub" },
  { name: "Cosmopolitan Mall", type: "malls", lat: -15.4500, lng: 28.3100, info: "Chilenje area shopping" },

  { name: "Rhapsody's Manda Hill", type: "restaurants", lat: -15.4010, lng: 28.3240, info: "Fine dining restaurant" },
  { name: "Mint Restaurant", type: "restaurants", lat: -15.3960, lng: 28.3340, info: "Continental cuisine" },
  { name: "Latitude 15 Bistro", type: "restaurants", lat: -15.4050, lng: 28.3450, info: "Rooftop dining" },
  { name: "Kilimanjaro Restaurant", type: "restaurants", lat: -15.4180, lng: 28.3310, info: "African specialties" },
  { name: "Lusaka Sports Club Grill", type: "restaurants", lat: -15.4070, lng: 28.3180, info: "Members & guests welcome" },

  { name: "Lusaka National Park", type: "parks", lat: -15.5200, lng: 28.4600, info: "Urban wildlife sanctuary" },
  { name: "Lusaka Botanic Garden", type: "parks", lat: -15.4000, lng: 28.2900, info: "Native plant collections" },
  { name: "Kalimba Reptile Park", type: "parks", lat: -15.4800, lng: 28.4800, info: "Reptile encounters & picnics" },
  { name: "Victoria Falls National Park", type: "parks", lat: -17.9240, lng: 25.8567, info: "World Heritage Site, Livingstone" },
];

const AMENITY_CONFIG: Record<AmenityType, { label: string; color: string; bg: string; icon: React.ReactNode; markerColor: string }> = {
  schools:     { label: "Schools",     color: "text-blue-600",   bg: "bg-blue-50 border-blue-200",    icon: <School className="w-4 h-4" />,       markerColor: "#2563EB" },
  hospitals:   { label: "Hospitals",   color: "text-red-600",    bg: "bg-red-50 border-red-200",       icon: <Hospital className="w-4 h-4" />,     markerColor: "#DC2626" },
  malls:       { label: "Malls",       color: "text-purple-600", bg: "bg-purple-50 border-purple-200", icon: <ShoppingBag className="w-4 h-4" />,  markerColor: "#9333EA" },
  restaurants: { label: "Restaurants", color: "text-orange-600", bg: "bg-orange-50 border-orange-200", icon: <Coffee className="w-4 h-4" />,       markerColor: "#EA580C" },
  parks:       { label: "Parks",       color: "text-green-600",  bg: "bg-green-50 border-green-200",   icon: <Trees className="w-4 h-4" />,        markerColor: "#16A34A" },
};

export default function MapExplorer() {
  const mapRef = useRef<HTMLDivElement>(null);
  const leafletMapRef = useRef<L.Map | null>(null);
  const amenityLayersRef = useRef<Record<AmenityType, L.LayerGroup>>({} as Record<AmenityType, L.LayerGroup>);
  const propLayerRef = useRef<L.LayerGroup | null>(null);

  const [activeFilters, setActiveFilters] = useState<Set<AmenityType>>(new Set(["schools", "hospitals"]));
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedAmenity, setSelectedAmenity] = useState<Amenity | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);

  const { data: properties } = useGetProperties({});

  useEffect(() => {
    if (!mapRef.current || leafletMapRef.current) return;

    let isMounted = true;
    import("leaflet").then((L) => {
      if (!isMounted || !mapRef.current) return;

      delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      });

      const map = L.map(mapRef.current!, { zoomControl: false }).setView([-15.4166, 28.2833], 12);
      leafletMapRef.current = map;

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "© OpenStreetMap contributors",
        maxZoom: 19,
      }).addTo(map);

      L.control.zoom({ position: "bottomright" }).addTo(map);

      const types: AmenityType[] = ["schools", "hospitals", "malls", "restaurants", "parks"];
      types.forEach((type) => {
        amenityLayersRef.current[type] = L.layerGroup();
        ZAMBIA_AMENITIES.filter((a) => a.type === type).forEach((amenity) => {
          const cfg = AMENITY_CONFIG[type];
          const icon = L.divIcon({
            html: `<div style="background:${cfg.markerColor};width:28px;height:28px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:2px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;"></div>`,
            iconSize: [28, 28],
            iconAnchor: [14, 28],
            className: "",
          });
          const marker = L.marker([amenity.lat, amenity.lng], { icon });
          marker.bindPopup(`<div style="min-width:160px"><strong style="color:#1e3a5f">${amenity.name}</strong><br/><span style="color:#666;font-size:12px">${amenity.info || ""}</span></div>`, { maxWidth: 220 });
          amenityLayersRef.current[type].addLayer(marker);
        });
      });

      propLayerRef.current = L.layerGroup().addTo(map);

      setMapLoaded(true);
    });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!leafletMapRef.current || !mapLoaded) return;
    import("leaflet").then((L) => {
      const map = leafletMapRef.current!;

      (Object.keys(amenityLayersRef.current) as AmenityType[]).forEach((type) => {
        if (activeFilters.has(type)) {
          amenityLayersRef.current[type].addTo(map);
        } else {
          map.removeLayer(amenityLayersRef.current[type]);
        }
      });
    });
  }, [activeFilters, mapLoaded]);

  useEffect(() => {
    if (!leafletMapRef.current || !mapLoaded || !propLayerRef.current) return;
    import("leaflet").then((L) => {
      propLayerRef.current!.clearLayers();
      if (!properties) return;

      const lusaka: [number, number] = [-15.4166, 28.2833];
      properties.forEach((prop, i) => {
        const spread = 0.18;
        const lat = lusaka[0] + (Math.sin(i * 2.4) * spread);
        const lng = lusaka[1] + (Math.cos(i * 2.4) * spread);

        const icon = L.divIcon({
          html: `<div style="background:#1e3a5f;color:white;padding:4px 8px;border-radius:20px;font-size:11px;font-weight:700;white-space:nowrap;box-shadow:0 2px 8px rgba(0,0,0,0.3);border:2px solid white">${formatZMW(prop.price)}</div>`,
          className: "",
          iconAnchor: [40, 16],
        });
        const marker = L.marker([lat, lng], { icon });
        marker.bindPopup(
          `<div style="min-width:180px">
            <img src="${prop.imageUrl || "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=300&h=160&fit=crop"}" style="width:100%;height:100px;object-fit:cover;border-radius:4px;margin-bottom:8px"/>
            <strong style="color:#1e3a5f">${prop.title}</strong><br/>
            <span style="color:#666;font-size:12px">📍 ${prop.location}</span><br/>
            <span style="color:#FFC107;font-weight:700">${formatZMW(prop.price)}/mo</span>
            <br/><a href="/properties/${prop.id}" style="color:#1e3a5f;font-size:12px;font-weight:600">View Details →</a>
          </div>`,
          { maxWidth: 220 }
        );
        propLayerRef.current!.addLayer(marker);
      });
    });
  }, [properties, mapLoaded]);

  const toggleFilter = (type: AmenityType) => {
    setActiveFilters((prev) => {
      const next = new Set(prev);
      if (next.has(type)) next.delete(type);
      else next.add(type);
      return next;
    });
  };

  const filteredAmenities = ZAMBIA_AMENITIES.filter(
    (a) => activeFilters.has(a.type) && (searchQuery === "" || a.name.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const focusAmenity = (amenity: Amenity) => {
    if (!leafletMapRef.current) return;
    import("leaflet").then((L) => {
      leafletMapRef.current!.setView([amenity.lat, amenity.lng], 15);
      setSelectedAmenity(amenity);
    });
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] md:h-[calc(100vh-6rem)] -mx-4 -mt-6 sm:mx-0 sm:mt-0 relative overflow-hidden rounded-none sm:rounded-2xl border border-border">
      <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />

      {/* Top Panel */}
      <div className="absolute top-0 left-0 right-0 z-[1000] p-3 sm:p-4">
        <div className="bg-background/95 backdrop-blur-md rounded-2xl shadow-lg border border-border p-3 flex flex-col gap-3">
          {/* Search */}
          <div className="flex items-center gap-2 bg-secondary/60 rounded-xl px-3 py-2">
            <Search className="w-4 h-4 text-muted-foreground shrink-0" />
            <input
              type="text"
              placeholder="Search schools, hospitals, malls..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent border-none outline-none text-sm text-foreground placeholder:text-muted-foreground w-full"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery("")}>
                <X className="w-4 h-4 text-muted-foreground" />
              </button>
            )}
          </div>

          {/* Filter Pills */}
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {(Object.keys(AMENITY_CONFIG) as AmenityType[]).map((type) => {
              const cfg = AMENITY_CONFIG[type];
              const active = activeFilters.has(type);
              return (
                <button
                  key={type}
                  onClick={() => toggleFilter(type)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition-all ${
                    active ? `${cfg.color} ${cfg.bg} shadow-sm` : "text-muted-foreground bg-secondary border-transparent"
                  }`}
                >
                  {cfg.icon}
                  {cfg.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Map Container */}
      <div ref={mapRef} className="flex-1 w-full z-0" style={{ minHeight: 0 }} />

      {/* Bottom Sheet - Amenity List */}
      {(searchQuery || filteredAmenities.length > 0) && (
        <div className="absolute bottom-0 left-0 right-0 z-[1000] max-h-64 overflow-y-auto bg-background/95 backdrop-blur-md border-t border-border rounded-t-3xl shadow-2xl">
          <div className="w-12 h-1 bg-border rounded-full mx-auto mt-3 mb-2" />
          <div className="px-4 pb-4">
            {filteredAmenities.length === 0 ? (
              <p className="text-center text-muted-foreground py-4 text-sm">No results for "{searchQuery}"</p>
            ) : (
              <div className="space-y-1">
                {filteredAmenities.slice(0, 8).map((amenity, i) => {
                  const cfg = AMENITY_CONFIG[amenity.type];
                  return (
                    <button
                      key={i}
                      onClick={() => focusAmenity(amenity)}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl hover:bg-secondary/70 transition-colors text-left ${selectedAmenity?.name === amenity.name ? "bg-primary/5 border border-primary/20" : ""}`}
                    >
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${cfg.bg} ${cfg.color} border shrink-0`}>
                        {cfg.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm text-foreground truncate">{amenity.name}</p>
                        <p className="text-xs text-muted-foreground truncate">{amenity.info}</p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Properties Count Badge */}
      {properties && properties.length > 0 && (
        <div className="absolute top-36 right-3 sm:right-4 z-[1000]">
          <Link href="/properties" className="bg-primary text-white text-xs font-bold px-3 py-2 rounded-xl shadow-lg flex items-center gap-1.5 hover:bg-primary/90 transition-colors">
            <MapPin className="w-3.5 h-3.5" />
            {properties.length} listings
          </Link>
        </div>
      )}
    </div>
  );
}

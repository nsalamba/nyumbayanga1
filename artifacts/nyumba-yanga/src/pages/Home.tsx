import React from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { 
  Search, 
  MapPin, 
  Home as HomeIcon, 
  ArrowRight,
  Building,
  Users,
  ShieldCheck,
  TrendingUp,
  Wrench,
  Play,
  Heart,
  Clapperboard
} from "lucide-react";
import { useGetFeaturedProperties, useGetStats, useGetReels } from "@workspace/api-client-react";
import { PropertyCard } from "@/components/PropertyCard";
import { Badge } from "@/components/ui/badge";
import { formatZMW } from "@/lib/utils";

export default function Home() {
  const { data: featuredProperties, isLoading: isPropertiesLoading } = useGetFeaturedProperties();
  const { data: stats, isLoading: isStatsLoading } = useGetStats();
  const { data: reels, isLoading: isReelsLoading } = useGetReels({});

  return (
    <div className="flex flex-col gap-12 sm:gap-16 lg:gap-24 -mt-6 sm:-mt-8">
      
      {/* Hero Section */}
      <section className="relative w-full h-[60vh] sm:h-[70vh] min-h-[500px] rounded-b-[2rem] sm:rounded-b-[3rem] overflow-hidden">
        {/* Background Image from requirements */}
        <div className="absolute inset-0">
          <img 
            src={`${import.meta.env.BASE_URL}images/hero-bg.png`}
            alt="Luxury African Home"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-900/90 via-slate-900/60 to-transparent"></div>
        </div>

        <div className="relative h-full flex items-center pt-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="max-w-2xl"
            >
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-bold text-white leading-tight mb-4">
                Housing Made <span className="text-accent">Simple</span> in Zambia
              </h1>
              <p className="text-lg sm:text-xl text-slate-200 mb-8 max-w-lg">
                Discover your perfect home, verified landlords, and trusted service professionals all in one place.
              </p>

              {/* Quick Search */}
              <div className="bg-background rounded-2xl p-2 shadow-2xl flex flex-col sm:flex-row gap-2 max-w-3xl">
                <div className="flex-1 flex items-center gap-3 px-4 py-3 bg-secondary/50 rounded-xl">
                  <MapPin className="text-muted-foreground w-5 h-5" />
                  <input 
                    type="text" 
                    placeholder="Lusaka, Kitwe, Ndola..." 
                    className="bg-transparent border-none outline-none w-full text-foreground placeholder:text-muted-foreground"
                  />
                </div>
                <div className="flex-1 flex items-center gap-3 px-4 py-3 bg-secondary/50 rounded-xl">
                  <HomeIcon className="text-muted-foreground w-5 h-5" />
                  <select className="bg-transparent border-none outline-none w-full text-foreground cursor-pointer appearance-none">
                    <option value="">Property Type</option>
                    <option value="rent">For Rent</option>
                    <option value="buy">For Sale</option>
                    <option value="student">Student Housing</option>
                  </select>
                </div>
                <button className="bg-primary hover:bg-primary/90 text-white rounded-xl px-8 py-4 font-semibold transition-colors flex items-center justify-center gap-2 shadow-lg shadow-primary/25 hover:shadow-primary/40">
                  <Search className="w-5 h-5" />
                  <span className="sm:hidden lg:inline">Search</span>
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          <StatCard 
            icon={<Building className="w-6 h-6 text-primary" />} 
            value={stats?.totalProperties?.toLocaleString() || "10,000+"} 
            label="Listed Properties" 
            isLoading={isStatsLoading}
          />
          <StatCard 
            icon={<MapPin className="w-6 h-6 text-primary" />} 
            value={stats?.citiesCovered?.toString() || "10+"} 
            label="Cities Covered" 
            isLoading={isStatsLoading}
          />
          <StatCard 
            icon={<ShieldCheck className="w-6 h-6 text-primary" />} 
            value={stats?.totalLandlords?.toLocaleString() || "5,000+"} 
            label="Verified Landlords" 
            isLoading={isStatsLoading}
          />
          <StatCard 
            icon={<Users className="w-6 h-6 text-primary" />} 
            value={stats?.totalServiceProviders?.toLocaleString() || "2,000+"} 
            label="Service Pros" 
            isLoading={isStatsLoading}
          />
        </div>
      </section>

      {/* Featured Properties */}
      <section className="px-4">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="text-3xl font-display font-bold text-foreground">Featured Properties</h2>
            <p className="text-muted-foreground mt-2">Handpicked premium listings across Zambia</p>
          </div>
          <Link href="/properties" className="hidden sm:flex items-center gap-2 text-primary font-medium hover:underline">
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {isPropertiesLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-[380px] bg-secondary/50 animate-pulse rounded-2xl"></div>
            ))}
          </div>
        ) : featuredProperties && featuredProperties.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredProperties.slice(0, 3).map((property, idx) => (
              <motion.div
                key={property.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
              >
                <PropertyCard property={property} />
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-secondary/30 rounded-2xl border border-dashed border-border">
            <Building className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <h3 className="text-lg font-medium text-foreground">No properties found</h3>
            <p className="text-muted-foreground">Please check back later for featured listings.</p>
          </div>
        )}
        
        <Link href="/properties" className="sm:hidden mt-6 flex items-center justify-center gap-2 w-full py-4 bg-secondary rounded-xl text-foreground font-medium">
          View All Properties <ArrowRight className="w-4 h-4" />
        </Link>
      </section>

      {/* Reels Section */}
      <section className="px-4">
        <div className="flex items-end justify-between mb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-7 h-7 bg-primary/10 rounded-lg flex items-center justify-center">
                <Clapperboard className="w-4 h-4 text-primary" />
              </div>
              <h2 className="text-3xl font-display font-bold text-foreground">Property Reels</h2>
            </div>
            <p className="text-muted-foreground">Swipe through homes across Zambia</p>
          </div>
          <Link href="/reels" className="flex items-center gap-1.5 text-primary font-medium hover:underline text-sm">
            See All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {isReelsLoading ? (
          <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="w-44 h-72 bg-secondary/50 animate-pulse rounded-2xl shrink-0" />
            ))}
          </div>
        ) : reels && reels.length > 0 ? (
          <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
            {reels.slice(0, 6).map((reel, idx) => (
              <motion.div
                key={reel.id}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.07 }}
              >
                <Link href="/reels">
                  <div className="w-44 h-72 rounded-2xl overflow-hidden relative shrink-0 cursor-pointer group shadow-md hover:shadow-xl transition-shadow">
                    <img
                      src={reel.thumbnailUrl || `https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=400&h=700&fit=crop&sig=${reel.id}`}
                      alt={reel.title}
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />

                    {/* Play button */}
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30">
                        <Play className="w-5 h-5 text-white ml-0.5" />
                      </div>
                    </div>

                    {/* Price tag */}
                    {reel.price && (
                      <div className="absolute top-3 left-3">
                        <span className="bg-primary/90 text-white text-[10px] font-bold px-2 py-1 rounded-lg backdrop-blur-sm">
                          {formatZMW(reel.price)}
                        </span>
                      </div>
                    )}

                    {/* Bottom info */}
                    <div className="absolute bottom-0 left-0 right-0 p-3 text-white">
                      <p className="text-xs font-bold leading-tight line-clamp-2 mb-1.5">{reel.title}</p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1 text-white/70">
                          <MapPin className="w-2.5 h-2.5" />
                          <span className="text-[10px] truncate max-w-[70px]">{reel.location}</span>
                        </div>
                        <div className="flex items-center gap-1 text-white/70">
                          <Heart className="w-2.5 h-2.5" />
                          <span className="text-[10px]">{reel.likes}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}

            {/* View All Card */}
            <Link href="/reels">
              <div className="w-44 h-72 rounded-2xl bg-primary/5 border-2 border-dashed border-primary/30 shrink-0 flex flex-col items-center justify-center gap-3 cursor-pointer hover:bg-primary/10 transition-colors group">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                  <Clapperboard className="w-6 h-6 text-primary" />
                </div>
                <div className="text-center px-3">
                  <p className="text-sm font-bold text-primary">Watch All</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Reels</p>
                </div>
                <ArrowRight className="w-4 h-4 text-primary" />
              </div>
            </Link>
          </div>
        ) : (
          <div className="text-center py-10 bg-secondary/30 rounded-2xl border border-dashed border-border">
            <Clapperboard className="w-10 h-10 text-muted-foreground mx-auto mb-2" />
            <p className="text-muted-foreground text-sm">No reels available yet</p>
          </div>
        )}
      </section>

      {/* Services Promo */}
      <section className="px-4 mb-12">
        <div className="bg-primary rounded-3xl overflow-hidden relative">
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=1200&h=600&fit=crop')] opacity-10 bg-cover bg-center mix-blend-overlay"></div>
          <div className="relative p-8 md:p-12 lg:p-16 flex flex-col md:flex-row items-center justify-between gap-8 text-white">
            <div className="max-w-xl">
              <Badge variant="accent" className="mb-4">Nyumba Yanga Services</Badge>
              <h2 className="text-3xl sm:text-4xl font-display font-bold mb-4">
                Need a Plumber, Builder, or Mover?
              </h2>
              <p className="text-primary-foreground/80 text-lg mb-8">
                Connect with verified professionals in your area. Read reviews, compare prices, and hire with confidence.
              </p>
              <Link href="/services" className="inline-flex items-center justify-center px-6 py-3 rounded-xl font-semibold bg-accent text-accent-foreground hover:bg-accent/90 transition-colors shadow-lg">
                Explore Services
              </Link>
            </div>
            
            {/* Visual element representing services */}
            <div className="grid grid-cols-2 gap-4 w-full max-w-sm">
              <ServiceMiniCard icon={<Wrench />} title="Plumbers" />
              <ServiceMiniCard icon={<Building />} title="Builders" />
              <ServiceMiniCard icon={<Users />} title="Movers" />
              <ServiceMiniCard icon={<ShieldCheck />} title="Cleaners" />
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}

function StatCard({ icon, value, label, isLoading }: { icon: React.ReactNode, value: string, label: string, isLoading: boolean }) {
  return (
    <div className="bg-card p-5 rounded-2xl border border-border shadow-sm flex flex-col items-center sm:items-start text-center sm:text-left hover:border-primary/30 transition-colors">
      <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-3">
        {icon}
      </div>
      {isLoading ? (
        <div className="h-8 w-20 bg-secondary animate-pulse rounded mb-1"></div>
      ) : (
        <div className="text-2xl sm:text-3xl font-display font-bold text-foreground mb-1">{value}</div>
      )}
      <div className="text-sm font-medium text-muted-foreground">{label}</div>
    </div>
  );
}

function ServiceMiniCard({ icon, title }: { icon: React.ReactNode, title: string }) {
  return (
    <div className="bg-white/10 backdrop-blur-md border border-white/20 p-4 rounded-2xl flex flex-col items-center justify-center gap-2 text-center hover:bg-white/20 transition-colors">
      <div className="text-accent">{icon}</div>
      <span className="font-medium text-sm">{title}</span>
    </div>
  );
}

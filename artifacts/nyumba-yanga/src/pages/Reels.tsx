import React, { useState, useEffect, useRef } from "react";
import { Heart, MessageCircle, Share2, MapPin, Play, MoreVertical } from "lucide-react";
import { useGetReels, GetReelsCategory } from "@workspace/api-client-react";
import { formatZMW, cn } from "@/lib/utils";

const CATEGORIES: { id: GetReelsCategory | '', label: string }[] = [
  { id: '', label: 'All' },
  { id: 'recommended', label: 'For You' },
  { id: 'near_you', label: 'Nearby' },
  { id: 'luxury', label: 'Luxury' },
  { id: 'student', label: 'Student' },
  { id: 'tips', label: 'Tips' }
];

export default function Reels() {
  const [activeCategory, setActiveCategory] = useState<GetReelsCategory | ''>('');
  
  const { data: reels, isLoading } = useGetReels(
    activeCategory ? { category: activeCategory } : {}
  );

  return (
    <div className="relative h-[100dvh] w-full bg-black overflow-hidden -mx-4 -mt-6 sm:mx-0 sm:mt-0 sm:rounded-3xl sm:h-[80vh]">
      
      {/* Category Overlay */}
      <div className="absolute top-0 left-0 right-0 z-20 bg-gradient-to-b from-black/80 to-transparent pt-safe pb-8 px-4">
        <div className="flex gap-4 overflow-x-auto no-scrollbar py-4 mt-2">
          {CATEGORIES.map(cat => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={cn(
                "whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-semibold transition-all backdrop-blur-md",
                activeCategory === cat.id 
                  ? "bg-white text-black" 
                  : "bg-white/20 text-white/90 hover:bg-white/30"
              )}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Feed Container */}
      <div className="h-full w-full overflow-y-scroll snap-y-mandatory no-scrollbar bg-black pb-16 sm:pb-0">
        {isLoading ? (
          <div className="h-full w-full flex items-center justify-center flex-col gap-4 text-white/50">
            <Play className="w-12 h-12 animate-pulse" />
            <p>Loading reels...</p>
          </div>
        ) : reels && reels.length > 0 ? (
          reels.map((reel) => (
            <div key={reel.id} className="h-[100dvh] sm:h-[80vh] w-full snap-always relative flex items-center justify-center bg-zinc-900 border-b border-white/10 sm:border-none">
              
              {/* Video Mock (Using an image for static frontend representation) */}
              {/* placeholder video thumbnail real estate interior */}
              <img 
                src={reel.thumbnailUrl || "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1080&h=1920&fit=crop"} 
                alt={reel.title}
                className="absolute inset-0 w-full h-full object-cover opacity-80"
              />
              
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent"></div>

              {/* Central Play Indicator (mock interactive feel) */}
              <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity cursor-pointer">
                <div className="w-16 h-16 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center text-white border border-white/20">
                  <Play className="w-8 h-8 ml-1" />
                </div>
              </div>

              {/* Bottom Info */}
              <div className="absolute bottom-20 sm:bottom-6 left-4 right-16 z-10 text-white">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-10 h-10 rounded-full bg-primary border border-white/50 overflow-hidden">
                    <img src={`${import.meta.env.BASE_URL}images/avatar-placeholder.png`} alt="" />
                  </div>
                  <div>
                    <div className="font-semibold text-sm">{reel.creatorName}</div>
                    <div className="text-xs text-white/70 flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> {reel.location}
                    </div>
                  </div>
                  <button className="ml-2 px-3 py-1 rounded-full border border-white/40 text-xs font-semibold backdrop-blur-md hover:bg-white/20">
                    Follow
                  </button>
                </div>
                
                <h3 className="font-bold text-lg mb-1">{reel.title}</h3>
                <p className="text-sm text-white/80 line-clamp-2 mb-4">
                  {reel.description}
                </p>

                {reel.price && (
                  <div className="inline-flex items-center gap-2 bg-primary/90 text-white px-4 py-2 rounded-xl font-bold mb-2 shadow-lg backdrop-blur-md">
                    {formatZMW(reel.price)}
                    <span className="text-xs font-normal">/mo</span>
                  </div>
                )}
              </div>

              {/* Right Sidebar Actions */}
              <div className="absolute bottom-24 sm:bottom-10 right-4 z-10 flex flex-col items-center gap-6 text-white">
                <ActionButton icon={<Heart className="w-7 h-7" />} label={reel.likes.toString()} />
                <ActionButton icon={<MessageCircle className="w-7 h-7" />} label="124" />
                <ActionButton icon={<Share2 className="w-7 h-7" />} label="Share" />
                <ActionButton icon={<MoreVertical className="w-7 h-7" />} label="" />
                
                {reel.propertyId && (
                  <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-white/50 mt-2 p-1 bg-white/10 backdrop-blur-md animate-spin-slow">
                    <div className="w-full h-full rounded-full bg-accent flex items-center justify-center text-accent-foreground font-bold text-[10px] text-center leading-tight">
                      View
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="h-full w-full flex items-center justify-center text-white/50">
            No reels found in this category.
          </div>
        )}
      </div>
    </div>
  );
}

function ActionButton({ icon, label }: { icon: React.ReactNode, label: string }) {
  return (
    <button className="flex flex-col items-center gap-1 group">
      <div className="p-3 rounded-full bg-black/20 backdrop-blur-md border border-white/10 group-hover:bg-black/40 transition-colors">
        {icon}
      </div>
      {label && <span className="text-xs font-semibold drop-shadow-md">{label}</span>}
    </button>
  );
}

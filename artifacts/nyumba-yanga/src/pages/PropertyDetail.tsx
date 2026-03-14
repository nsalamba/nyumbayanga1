import React, { useState } from "react";
import { useRoute, useLocation } from "wouter";
import { 
  MapPin, Bed, Bath, Square, ShieldCheck, 
  MessageCircle, Calendar, Share2, Heart, 
  ArrowLeft, CheckCircle2, GraduationCap, Building, Loader2
} from "lucide-react";
import { useGetProperty } from "@workspace/api-client-react";
import { formatZMW } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { CallButton } from "@/components/CallOverlay";
import { PaymentModal } from "@/components/PaymentModal";

export default function PropertyDetail() {
  const [, params] = useRoute("/properties/:id");
  const id = params?.id ? parseInt(params.id) : 0;
  const [, navigate] = useLocation();
  const [chatLoading, setChatLoading] = useState(false);
  const [payModal, setPayModal] = useState<{ type: string; description: string; amount?: number } | null>(null);
  
  const { data: property, isLoading, error } = useGetProperty(id, {
    query: { enabled: !!id }
  });

  const openChat = async () => {
    if (!property) return;
    setChatLoading(true);
    try {
      const res = await fetch(`${import.meta.env.BASE_URL}api/chat/rooms`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          propertyId: id,
          contactName: property.landlordName || "Property Owner",
          contactRole: property.landlordVerified ? "Verified Landlord" : "Landlord",
        }),
      });
      const room = await res.json();
      navigate(`/messages/${room.id}`);
    } catch {
    } finally {
      setChatLoading(false);
    }
  };

  if (isLoading) return (
    <div className="animate-pulse space-y-8">
      <div className="w-full h-[40vh] md:h-[60vh] bg-secondary rounded-3xl"></div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <div className="h-10 bg-secondary w-3/4 rounded-xl"></div>
          <div className="h-6 bg-secondary w-1/2 rounded-lg"></div>
        </div>
        <div className="h-64 bg-secondary rounded-3xl"></div>
      </div>
    </div>
  );

  if (error || !property) return (
    <div className="text-center py-24">
      <h2 className="text-2xl font-bold text-foreground">Property not found</h2>
      <p className="text-muted-foreground mt-2">The property you're looking for might have been removed.</p>
    </div>
  );

  // fallback image logic
  const mainImage = property.imageUrl || "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200&h=800&fit=crop";
  const gallery = property.images && property.images.length > 0 
    ? property.images 
    : [mainImage, "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=800&h=600&fit=crop", "https://images.unsplash.com/photo-1600566753086-00f18efc2291?w=800&h=600&fit=crop"];

  return (
    <div className="flex flex-col gap-8 pb-20 md:pb-0">
      
      {/* Top Nav / Actions (Mobile sticky, Desktop inline) */}
      <div className="flex items-center justify-between">
        <button onClick={() => window.history.back()} className="p-2.5 rounded-full bg-secondary text-foreground hover:bg-secondary/80 transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2">
          <button className="p-2.5 rounded-full bg-secondary text-foreground hover:bg-secondary/80 transition-colors">
            <Share2 className="w-5 h-5" />
          </button>
          <button className="p-2.5 rounded-full bg-secondary text-foreground hover:text-destructive hover:bg-secondary/80 transition-colors">
            <Heart className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Image Gallery */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 md:gap-4 h-[40vh] md:h-[60vh] min-h-[300px]">
        <div className="md:col-span-3 h-full rounded-3xl overflow-hidden relative group">
          <img src={gallery[0]} alt="Main" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
          <div className="absolute top-4 left-4 flex gap-2">
            <Badge variant="accent" className="font-bold shadow-md px-3 py-1 text-sm capitalize">
              For {property.type}
            </Badge>
          </div>
        </div>
        <div className="hidden md:flex flex-col gap-4 h-full">
          {gallery.slice(1, 3).map((img, idx) => (
            <div key={idx} className="flex-1 rounded-3xl overflow-hidden relative group cursor-pointer">
              <img src={img} alt="Gallery" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
              {idx === 1 && gallery.length > 3 && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center backdrop-blur-sm">
                  <span className="text-white font-bold text-lg">+{gallery.length - 3} Photos</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 md:gap-12">
        
        {/* Left Column - Details */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Header Info */}
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              {property.landlordVerified && (
                <Badge variant="success" className="gap-1"><ShieldCheck className="w-3 h-3" /> Verified Landlord</Badge>
              )}
              {property.isStudentFriendly && (
                <Badge variant="student" className="gap-1"><GraduationCap className="w-3 h-3" /> Student Friendly</Badge>
              )}
              <span className="text-sm text-muted-foreground flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" /> Listed 2 days ago
              </span>
            </div>
            
            <h1 className="text-3xl sm:text-4xl font-display font-bold text-foreground leading-tight mb-2">
              {property.title}
            </h1>
            <p className="text-lg text-muted-foreground flex items-center gap-1.5">
              <MapPin className="w-5 h-5" /> {property.location}, {property.area}, {property.city}
            </p>
          </div>

          {/* Key Specs */}
          <div className="flex flex-wrap gap-4 sm:gap-8 py-6 border-y border-border">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                <Bed className="w-6 h-6" />
              </div>
              <div>
                <div className="font-bold text-xl">{property.bedrooms}</div>
                <div className="text-sm text-muted-foreground">Bedrooms</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                <Bath className="w-6 h-6" />
              </div>
              <div>
                <div className="font-bold text-xl">{property.bathrooms}</div>
                <div className="text-sm text-muted-foreground">Bathrooms</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                <Square className="w-6 h-6" />
              </div>
              <div>
                <div className="font-bold text-xl">150</div>
                <div className="text-sm text-muted-foreground">Square Meters</div>
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <h3 className="text-xl font-bold font-display mb-4">Description</h3>
            <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
              {property.description}
            </p>
          </div>

          {/* Amenities */}
          {property.amenities && property.amenities.length > 0 && (
            <div>
              <h3 className="text-xl font-bold font-display mb-4">Amenities</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-3 gap-x-4">
                {property.amenities.map((amenity, i) => (
                  <div key={i} className="flex items-center gap-2 text-foreground">
                    <CheckCircle2 className="w-5 h-5 text-primary" />
                    <span>{amenity}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Nearby Amenities (Smart Map text fallback) */}
          <div className="bg-secondary/30 rounded-3xl p-6 border border-border">
            <h3 className="text-xl font-bold font-display mb-4 flex items-center gap-2">
              <MapPin className="text-primary" /> Nearby Places
            </h3>
            
            <div className="space-y-4">
              {property.nearbySchools && property.nearbySchools.length > 0 && (
                <div>
                  <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider mb-2">Schools</h4>
                  <div className="flex flex-wrap gap-2">
                    {property.nearbySchools.map((s, i) => <Badge key={i} variant="outline" className="bg-background">{s}</Badge>)}
                  </div>
                </div>
              )}
              {property.nearbyMalls && property.nearbyMalls.length > 0 && (
                <div>
                  <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider mb-2">Shopping</h4>
                  <div className="flex flex-wrap gap-2">
                    {property.nearbyMalls.map((s, i) => <Badge key={i} variant="outline" className="bg-background">{s}</Badge>)}
                  </div>
                </div>
              )}
              {property.distanceToUniversity && (
                <div className="flex items-center gap-2 text-primary font-medium bg-primary/5 p-3 rounded-xl border border-primary/10">
                  <GraduationCap className="w-5 h-5" />
                  {property.distanceToUniversity} from nearest University
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column - Booking Card (Sticky) */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 bg-card rounded-3xl border border-border shadow-xl p-6 flex flex-col gap-6">
            
            <div className="pb-6 border-b border-border">
              <span className="text-muted-foreground text-sm uppercase tracking-wider font-semibold block mb-1">
                {property.type === 'rent' ? 'Rent Price' : 'Asking Price'}
              </span>
              <div className="text-4xl font-display font-bold text-primary">
                {formatZMW(property.price)}
                {property.type === 'rent' && <span className="text-lg font-sans font-normal text-muted-foreground">/mo</span>}
              </div>
            </div>

            {/* Landlord Info */}
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-secondary border-2 border-primary/20 overflow-hidden relative">
                <img src={`${import.meta.env.BASE_URL}images/avatar-placeholder.png`} alt="Landlord" className="w-full h-full object-cover" />
                {property.landlordVerified && (
                  <div className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 rounded-full border-2 border-card z-10 flex items-center justify-center">
                    <ShieldCheck className="w-2 h-2 text-white" />
                  </div>
                )}
              </div>
              <div>
                <div className="font-bold text-lg text-foreground">{property.landlordName}</div>
                <div className="text-sm text-muted-foreground">
                  {property.landlordVerified ? 'Verified Landlord' : 'Property Owner'}
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3 mt-2">
              <button
                onClick={() => setPayModal({
                  type: "viewing_fee",
                  description: `Viewing fee — ${property.title}`,
                  amount: 50,
                })}
                className="w-full py-4 rounded-xl bg-primary text-primary-foreground font-semibold text-lg hover:bg-primary/90 transition-all hover:shadow-lg hover:shadow-primary/30 active:scale-[0.98]"
              >
                Book a Viewing — K50
              </button>

              <button
                onClick={() => setPayModal({
                  type: "deposit",
                  description: `Security deposit — ${property.title}`,
                  amount: property.price,
                })}
                className="w-full py-3 rounded-xl bg-accent/20 text-accent-foreground border border-accent/30 font-semibold hover:bg-accent/30 transition-colors"
              >
                Pay Deposit — {formatZMW(property.price)}
              </button>
              
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={openChat}
                  disabled={chatLoading}
                  className="flex items-center justify-center gap-2 py-3 rounded-xl bg-primary/10 text-primary hover:bg-primary/20 font-medium transition-colors border border-primary/20 disabled:opacity-60"
                >
                  {chatLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <MessageCircle className="w-5 h-5" />
                  )}
                  Message
                </button>
                <CallButton
                  contactName={property.landlordName || "Landlord"}
                  contactRole={property.landlordVerified ? "Verified Landlord" : "Landlord"}
                  className="w-full"
                />
              </div>
            </div>

            <p className="text-xs text-center text-muted-foreground mt-2">
              By clicking "Book a Viewing" you agree to our Terms of Service
            </p>
          </div>
        </div>

      </div>

      {payModal && (
        <PaymentModal
          onClose={() => setPayModal(null)}
          propertyId={id}
          recipientName={property.landlordName || "Landlord"}
          description={payModal.description}
          presetAmount={payModal.amount}
          type={payModal.type}
        />
      )}
    </div>
  );
}

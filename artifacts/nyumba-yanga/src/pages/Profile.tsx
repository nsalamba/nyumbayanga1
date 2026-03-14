import React from "react";
import { Link } from "wouter";
import { Settings, ShieldCheck, Heart, Building, Receipt, LogOut, ChevronRight, Wallet } from "lucide-react";
import { useGetUserProfile } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";

export default function Profile() {
  const { data: user, isLoading } = useGetUserProfile();

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="h-48 bg-secondary/50 animate-pulse rounded-3xl"></div>
        <div className="h-32 bg-secondary/50 animate-pulse rounded-2xl"></div>
        <div className="h-64 bg-secondary/50 animate-pulse rounded-2xl"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold">Please log in</h2>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto flex flex-col gap-6">
      
      {/* Profile Header Card */}
      <div className="bg-card rounded-3xl p-6 sm:p-8 border border-border shadow-sm flex flex-col sm:flex-row items-center sm:items-start gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-full -mr-10 -mt-10"></div>
        
        <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full border-4 border-background shadow-lg overflow-hidden shrink-0 relative z-10">
          <img 
            src={`${import.meta.env.BASE_URL}images/avatar-placeholder.png`}
            alt={user.name}
            className="w-full h-full object-cover"
          />
        </div>
        
        <div className="flex-1 text-center sm:text-left relative z-10">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 mb-2">
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-foreground">{user.name}</h1>
            {user.isVerified && (
              <Badge variant="success" className="mx-auto sm:mx-0 w-fit gap-1">
                <ShieldCheck className="w-3 h-3" /> Verified
              </Badge>
            )}
          </div>
          <p className="text-muted-foreground font-medium mb-4">{user.email} • {user.phone}</p>
          
          <div className="flex items-center justify-center sm:justify-start gap-2">
            <Badge variant="outline" className="capitalize text-sm px-4 py-1 border-primary/20 bg-primary/5 text-primary">
              {user.role} Account
            </Badge>
            {user.location && (
              <span className="text-sm text-muted-foreground ml-2">Based in {user.location}</span>
            )}
          </div>
        </div>

        <button className="absolute top-6 right-6 p-2 rounded-full hover:bg-secondary transition-colors text-muted-foreground">
          <Settings className="w-5 h-5" />
        </button>
      </div>

      {/* Dashboard Metrics (Role specific) */}
      <div className="grid grid-cols-2 gap-4">
        {user.role === 'landlord' ? (
          <>
            <MetricCard icon={<Building />} label="My Listings" value="4" />
            <MetricCard icon={<Receipt />} label="Enquiries" value="12" />
          </>
        ) : user.role === 'builder' || user.role === 'housekeeper' ? (
          <>
            <MetricCard icon={<ShieldCheck />} label="Completed Jobs" value="48" />
            <MetricCard icon={<Settings />} label="Profile Views" value="156" />
          </>
        ) : (
          <>
            <MetricCard icon={<Heart className="text-destructive" />} label="Saved Homes" value="8" />
            <MetricCard icon={<Receipt />} label="Applications" value="2" />
          </>
        )}
      </div>

      {/* Menu List */}
      <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden mt-4">
        <div className="px-6 py-4 font-bold text-sm text-muted-foreground uppercase tracking-wider bg-secondary/30">
          Account Settings
        </div>
        <div className="divide-y divide-border">
          <MenuItem icon={<UserIcon />} label="Personal Information" />
          
          {user.role === 'landlord' && (
            <MenuItem icon={<Building />} label="Manage Properties" badge="4 Active" />
          )}
          
          {user.role === 'tenant' && (
            <MenuItem icon={<Heart />} label="Favorites & Saved Searches" />
          )}
          
          <Link href="/payments" className="block">
            <MenuItem icon={<Wallet />} label="Payment History" />
          </Link>
          <MenuItem icon={<Receipt />} label="Payment Methods" />
          <MenuItem icon={<ShieldCheck />} label="Security & Verification" />
          <MenuItem icon={<Settings />} label="Preferences" />
          
          <button className="w-full flex items-center gap-4 p-5 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors text-destructive text-left">
            <div className="w-10 h-10 rounded-xl bg-destructive/10 flex items-center justify-center">
              <LogOut className="w-5 h-5" />
            </div>
            <span className="font-semibold text-base flex-1">Log Out</span>
          </button>
        </div>
      </div>
    </div>
  );
}

function MetricCard({ icon, label, value }: { icon: React.ReactNode, label: string, value: string }) {
  return (
    <div className="bg-card p-5 rounded-2xl border border-border shadow-sm flex items-center gap-4">
      <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
        {icon}
      </div>
      <div>
        <div className="text-2xl font-bold text-foreground leading-none mb-1">{value}</div>
        <div className="text-sm font-medium text-muted-foreground">{label}</div>
      </div>
    </div>
  );
}

function MenuItem({ icon, label, badge }: { icon: React.ReactNode, label: string, badge?: string }) {
  return (
    <button className="w-full flex items-center gap-4 p-5 hover:bg-secondary/50 transition-colors text-left group">
      <div className="w-10 h-10 rounded-xl bg-secondary text-foreground flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
        {icon}
      </div>
      <span className="font-semibold text-base text-foreground flex-1">{label}</span>
      {badge && <Badge variant="secondary">{badge}</Badge>}
      <ChevronRight className="w-5 h-5 text-muted-foreground" />
    </button>
  );
}

function UserIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinelinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
  );
}

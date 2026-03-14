import React from "react";
import { Link, useLocation } from "wouter";
import { 
  Home, 
  Search, 
  Clapperboard, 
  Wrench, 
  User, 
  Menu,
  Bell,
  Map,
  MessageCircle
} from "lucide-react";
import { cn } from "@/lib/utils";

interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const [location] = useLocation();

  const isReelsPage = location === "/reels";
  const isMapPage = location === "/map";

  return (
    <div className="min-h-screen bg-background flex flex-col w-full overflow-x-hidden">
      {/* Top Header */}
      {!isReelsPage && (
        <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-background/80 border-b border-border shadow-sm">
          <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Link href="/" className="flex items-center gap-2 group cursor-pointer">
                <div className="w-8 h-8 rounded-xl bg-primary flex items-center justify-center shadow-inner group-hover:scale-105 transition-transform">
                  <img 
                    src={`${import.meta.env.BASE_URL}images/logo-icon.png`} 
                    alt="Nyumba Yanga Logo" 
                    className="w-5 h-5 object-contain"
                  />
                </div>
                <span className="font-display font-bold text-xl tracking-tight text-foreground group-hover:text-primary transition-colors hidden sm:block">
                  Nyumba Yanga
                </span>
              </Link>
            </div>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-8">
              <NavLink href="/" current={location}>Home</NavLink>
              <NavLink href="/properties" current={location}>Properties</NavLink>
              <NavLink href="/map" current={location}>Map</NavLink>
              <NavLink href="/messages" current={location}>Messages</NavLink>
              <NavLink href="/housing-plans" current={location}>Plans</NavLink>
              <NavLink href="/services" current={location}>Services</NavLink>
            </nav>

            <div className="flex items-center gap-3">
              <button className="p-2 rounded-full hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground">
                <Search className="w-5 h-5" />
              </button>
              <button className="p-2 rounded-full hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground relative">
                <Bell className="w-5 h-5" />
                <span className="absolute top-2 right-2 w-2 h-2 bg-destructive rounded-full border-2 border-background"></span>
              </button>
              <div className="hidden md:block">
                <Link href="/profile" className="flex items-center gap-2 pl-2 cursor-pointer">
                  <img 
                    src={`${import.meta.env.BASE_URL}images/avatar-placeholder.png`}
                    alt="User"
                    className="w-8 h-8 rounded-full ring-2 ring-border object-cover"
                  />
                </Link>
              </div>
            </div>
          </div>
        </header>
      )}

      {/* Main Content Area */}
      <main className={cn(
        "flex-1 w-full max-w-7xl mx-auto",
        (isReelsPage || isMapPage) ? "p-0" : "px-4 py-6 md:py-8 md:px-8 pb-24 md:pb-8"
      )}>
        {children}
      </main>

      {/* Bottom Mobile Nav */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-background border-t border-border shadow-[0_-4px_20px_rgba(0,0,0,0.05)] pb-safe">
        <nav className="flex items-center justify-around h-16 px-2">
          <MobileNavLink href="/" icon={<Home />} label="Home" current={location} />
          <MobileNavLink href="/properties" icon={<Search />} label="Search" current={location} />
          <MobileNavLink href="/messages" icon={<MessageCircle />} label="Messages" current={location} />
          <MobileNavLink href="/reels" icon={<Clapperboard />} label="Reels" current={location} />
          <MobileNavLink href="/profile" icon={<User />} label="Profile" current={location} />
        </nav>
      </div>
    </div>
  );
}

function NavLink({ href, current, children }: { href: string, current: string, children: React.ReactNode }) {
  const isActive = current === href || (href !== '/' && current.startsWith(href));
  return (
    <Link href={href} className={cn(
      "text-sm font-medium transition-colors hover:text-primary relative py-1",
      isActive ? "text-primary" : "text-muted-foreground"
    )}>
      {children}
      {isActive && (
        <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-t-full"></span>
      )}
    </Link>
  );
}

function MobileNavLink({ href, icon, label, current }: { href: string, icon: React.ReactNode, label: string, current: string }) {
  const isActive = current === href || (href !== '/' && current.startsWith(href));
  
  return (
    <Link href={href} className={cn(
      "flex flex-col items-center justify-center w-16 h-full gap-1 transition-all duration-200",
      isActive ? "text-primary scale-110" : "text-muted-foreground hover:text-foreground"
    )}>
      <div className={cn(
        "[&>svg]:w-5 [&>svg]:h-5 transition-all duration-200",
        isActive ? "[&>svg]:fill-primary/20" : ""
      )}>
        {icon}
      </div>
      <span className="text-[10px] font-medium tracking-tight">{label}</span>
    </Link>
  );
}

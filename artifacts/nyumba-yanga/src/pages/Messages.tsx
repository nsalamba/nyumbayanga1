import React, { useEffect, useState } from "react";
import { Link } from "wouter";
import { MessageCircle, ChevronRight, Search, CheckCheck } from "lucide-react";
import { cn } from "@/lib/utils";

interface ChatRoom {
  id: number;
  contactName: string;
  contactRole: string;
  lastMessage: string | null;
  lastMessageAt: string | null;
  unreadCount: number;
  propertyId: number | null;
  serviceId: number | null;
}

function timeAgo(dateStr: string | null) {
  if (!dateStr) return "";
  const diff = (Date.now() - new Date(dateStr).getTime()) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

export default function Messages() {
  const [rooms, setRooms] = useState<ChatRoom[]>([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const fetchRooms = async () => {
    try {
      const res = await fetch(`${import.meta.env.BASE_URL}api/chat/rooms`);
      const data = await res.json();
      setRooms(data);
    } catch {
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
    const interval = setInterval(fetchRooms, 5000);
    return () => clearInterval(interval);
  }, []);

  const filtered = rooms.filter((r) =>
    r.contactName.toLowerCase().includes(search.toLowerCase()) ||
    (r.lastMessage || "").toLowerCase().includes(search.toLowerCase())
  );

  const initials = (name: string) =>
    name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);

  const COLORS = ["bg-primary", "bg-violet-500", "bg-emerald-500", "bg-amber-500", "bg-rose-500", "bg-sky-500"];
  const getColor = (name: string) => COLORS[name.charCodeAt(0) % COLORS.length];

  return (
    <div className="flex flex-col gap-6 max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Messages</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {rooms.filter((r) => r.unreadCount > 0).length > 0
              ? `${rooms.filter((r) => r.unreadCount > 0).length} unread conversation${rooms.filter((r) => r.unreadCount > 0).length > 1 ? "s" : ""}`
              : "All caught up!"}
          </p>
        </div>
        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
          <MessageCircle className="w-5 h-5 text-primary" />
        </div>
      </div>

      {/* Search */}
      <div className="flex items-center gap-2 bg-secondary/60 rounded-2xl px-4 py-3">
        <Search className="w-4 h-4 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search conversations..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="bg-transparent border-none outline-none text-sm text-foreground placeholder:text-muted-foreground w-full"
        />
      </div>

      {/* Rooms List */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-4 p-4 rounded-2xl bg-secondary/30 animate-pulse">
              <div className="w-14 h-14 rounded-full bg-secondary" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-secondary rounded w-1/3" />
                <div className="h-3 bg-secondary rounded w-2/3" />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 flex flex-col items-center gap-4">
          <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
            <MessageCircle className="w-10 h-10 text-primary/50" />
          </div>
          <div>
            <h3 className="font-bold text-lg text-foreground">No conversations yet</h3>
            <p className="text-muted-foreground text-sm mt-1 max-w-xs">
              Open a property or service and tap "Message" to start a conversation
            </p>
          </div>
          <Link
            href="/properties"
            className="px-6 py-3 bg-primary text-white rounded-xl font-semibold text-sm hover:bg-primary/90 transition-colors"
          >
            Browse Properties
          </Link>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((room) => (
            <Link key={room.id} href={`/messages/${room.id}`}>
              <div className={cn(
                "flex items-center gap-4 p-4 rounded-2xl cursor-pointer transition-all hover:bg-secondary/50 border",
                room.unreadCount > 0
                  ? "bg-primary/5 border-primary/20"
                  : "bg-card border-border"
              )}>
                {/* Avatar */}
                <div className={cn(
                  "w-14 h-14 rounded-full flex items-center justify-center text-white font-bold text-lg shrink-0 shadow-sm relative",
                  getColor(room.contactName)
                )}>
                  {initials(room.contactName)}
                  <span className="absolute bottom-0.5 right-0.5 w-3.5 h-3.5 bg-green-500 rounded-full border-2 border-background" />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-0.5">
                    <span className={cn(
                      "font-semibold text-base truncate",
                      room.unreadCount > 0 ? "text-foreground" : "text-foreground/80"
                    )}>
                      {room.contactName}
                    </span>
                    <span className="text-xs text-muted-foreground shrink-0">
                      {timeAgo(room.lastMessageAt)}
                    </span>
                  </div>
                  <div className="text-xs text-muted-foreground mb-1">{room.contactRole}</div>
                  <div className="flex items-center justify-between gap-2">
                    <p className={cn(
                      "text-sm truncate",
                      room.unreadCount > 0 ? "font-medium text-foreground" : "text-muted-foreground"
                    )}>
                      {room.lastMessage || "Start a conversation..."}
                    </p>
                    {room.unreadCount > 0 ? (
                      <span className="w-5 h-5 rounded-full bg-primary text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                        {room.unreadCount}
                      </span>
                    ) : (
                      <CheckCheck className="w-4 h-4 text-primary/50 shrink-0" />
                    )}
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

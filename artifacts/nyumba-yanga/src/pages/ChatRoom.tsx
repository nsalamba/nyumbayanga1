import React, { useState, useEffect, useRef } from "react";
import { useRoute, Link } from "wouter";
import { ArrowLeft, Send, Phone, MoreVertical, CheckCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { CallOverlay } from "@/components/CallOverlay";

interface ChatMessage {
  id: number;
  roomId: number;
  senderName: string;
  isOwn: boolean;
  content: string;
  createdAt: string;
  read: boolean;
}

interface ChatRoom {
  id: number;
  contactName: string;
  contactRole: string;
  propertyId: number | null;
  messages: ChatMessage[];
}

function formatTime(dateStr: string) {
  return new Date(dateStr).toLocaleTimeString("en-ZM", { hour: "2-digit", minute: "2-digit" });
}

const COLORS = ["bg-primary", "bg-violet-500", "bg-emerald-500", "bg-amber-500", "bg-rose-500", "bg-sky-500"];
const getColor = (name: string) => COLORS[name.charCodeAt(0) % COLORS.length];

export default function ChatRoom() {
  const [, params] = useRoute("/messages/:id");
  const roomId = params?.id ? parseInt(params.id) : 0;

  const [room, setRoom] = useState<ChatRoom | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [showCall, setShowCall] = useState(false);
  const [lastFetch, setLastFetch] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const fetchRoom = async () => {
    if (!roomId) return;
    const res = await fetch(`${import.meta.env.BASE_URL}api/chat/rooms/${roomId}`);
    const data = await res.json();
    setRoom(data);
    setMessages(data.messages || []);
    if (data.messages?.length > 0) {
      setLastFetch(data.messages[data.messages.length - 1].createdAt);
    }
  };

  const pollMessages = async () => {
    if (!roomId || !lastFetch) return;
    try {
      const res = await fetch(`${import.meta.env.BASE_URL}api/chat/rooms/${roomId}/messages?since=${encodeURIComponent(lastFetch)}`);
      const newMsgs: ChatMessage[] = await res.json();
      if (newMsgs.length > 0) {
        setMessages((prev) => [...prev, ...newMsgs]);
        setLastFetch(newMsgs[newMsgs.length - 1].createdAt);
      }
    } catch {}
  };

  useEffect(() => {
    fetchRoom();
  }, [roomId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (!lastFetch) return;
    const interval = setInterval(pollMessages, 2000);
    return () => clearInterval(interval);
  }, [lastFetch, roomId]);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || isSending) return;
    setInput("");
    setIsSending(true);

    const optimistic: ChatMessage = {
      id: Date.now(),
      roomId,
      senderName: "You",
      isOwn: true,
      content: text,
      createdAt: new Date().toISOString(),
      read: false,
    };
    setMessages((prev) => [...prev, optimistic]);

    try {
      await fetch(`${import.meta.env.BASE_URL}api/chat/rooms/${roomId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: text, senderName: "You" }),
      });
      setLastFetch(new Date().toISOString());
    } catch {}
    finally {
      setIsSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const initials = (name: string) =>
    name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);

  if (!room) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-5rem)] md:h-[calc(100vh-6rem)] -mx-4 -mt-6 sm:mx-0 sm:mt-0 relative bg-background">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 bg-background border-b border-border shadow-sm sticky top-0 z-10">
        <Link href="/messages">
          <button className="p-2 rounded-full hover:bg-secondary transition-colors">
            <ArrowLeft className="w-5 h-5 text-foreground" />
          </button>
        </Link>

        <div className={cn(
          "w-10 h-10 rounded-full flex items-center justify-center text-white font-bold shrink-0 relative",
          getColor(room.contactName)
        )}>
          {initials(room.contactName)}
          <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-background" />
        </div>

        <div className="flex-1 min-w-0">
          <p className="font-semibold text-foreground leading-tight">{room.contactName}</p>
          <p className="text-xs text-green-500 font-medium">Online</p>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => setShowCall(true)}
            className="p-2.5 rounded-full bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
          >
            <Phone className="w-5 h-5" />
          </button>
          <button className="p-2 rounded-full hover:bg-secondary transition-colors text-muted-foreground">
            <MoreVertical className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Property context banner */}
      {room.propertyId && (
        <Link href={`/properties/${room.propertyId}`}>
          <div className="px-4 py-2.5 bg-primary/5 border-b border-primary/10 flex items-center justify-between cursor-pointer hover:bg-primary/10 transition-colors">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-primary/20 flex items-center justify-center">
                <span className="text-[10px] font-bold text-primary">#</span>
              </div>
              <span className="text-xs font-medium text-primary">Re: Property listing</span>
            </div>
            <span className="text-xs text-primary/70">View →</span>
          </div>
        </Link>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-center py-12 text-muted-foreground text-sm">
            <p>Say hello to start the conversation!</p>
          </div>
        )}

        {messages.map((msg, i) => {
          const showAvatar = !msg.isOwn && (i === 0 || messages[i - 1].isOwn);
          return (
            <div key={msg.id} className={cn("flex gap-2", msg.isOwn ? "flex-row-reverse" : "flex-row")}>
              {!msg.isOwn && (
                <div className={cn(
                  "w-7 h-7 rounded-full flex items-center justify-center text-white text-[10px] font-bold shrink-0 self-end",
                  showAvatar ? getColor(room.contactName) : "opacity-0"
                )}>
                  {initials(room.contactName)}
                </div>
              )}
              <div className={cn(
                "max-w-[75%] flex flex-col gap-0.5",
                msg.isOwn ? "items-end" : "items-start"
              )}>
                <div className={cn(
                  "px-4 py-2.5 rounded-2xl text-sm leading-relaxed",
                  msg.isOwn
                    ? "bg-primary text-white rounded-br-md"
                    : "bg-secondary text-foreground rounded-bl-md"
                )}>
                  {msg.content}
                </div>
                <div className="flex items-center gap-1 px-1">
                  <span className="text-[10px] text-muted-foreground">{formatTime(msg.createdAt)}</span>
                  {msg.isOwn && <CheckCheck className="w-3 h-3 text-primary/60" />}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="px-4 py-3 border-t border-border bg-background">
        <div className="flex items-end gap-2 bg-secondary rounded-2xl px-3 py-2">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={`Message ${room.contactName}...`}
            rows={1}
            className="flex-1 bg-transparent border-none outline-none text-sm text-foreground placeholder:text-muted-foreground resize-none max-h-24 min-h-[28px]"
            style={{ height: "28px" }}
            onInput={(e) => {
              const t = e.currentTarget;
              t.style.height = "28px";
              t.style.height = Math.min(t.scrollHeight, 96) + "px";
            }}
          />
          <button
            onClick={sendMessage}
            disabled={!input.trim() || isSending}
            className="p-2 bg-primary text-white rounded-xl disabled:opacity-40 disabled:cursor-not-allowed hover:bg-primary/90 transition-colors shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>

      {showCall && (
        <CallOverlay
          contactName={room.contactName}
          contactRole={room.contactRole}
          onClose={() => setShowCall(false)}
        />
      )}
    </div>
  );
}

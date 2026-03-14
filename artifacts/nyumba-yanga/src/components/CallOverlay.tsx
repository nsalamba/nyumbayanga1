import React, { useState, useEffect, useRef } from "react";
import { PhoneOff, Mic, MicOff, Volume2, VolumeX, Phone } from "lucide-react";
import { cn } from "@/lib/utils";

interface CallOverlayProps {
  contactName: string;
  contactRole: string;
  onClose: () => void;
}

type CallStatus = "calling" | "connected" | "ended";

export function CallOverlay({ contactName, contactRole, onClose }: CallOverlayProps) {
  const [status, setStatus] = useState<CallStatus>("calling");
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeaker, setIsSpeaker] = useState(false);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const connectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    navigator.mediaDevices?.getUserMedia({ audio: true }).then((stream) => {
      streamRef.current = stream;
    }).catch(() => {});

    connectTimeoutRef.current = setTimeout(() => {
      setStatus("connected");
      timerRef.current = setInterval(() => setDuration((d) => d + 1), 1000);
    }, 3000 + Math.random() * 1500);

    return () => {
      if (connectTimeoutRef.current) clearTimeout(connectTimeoutRef.current);
      if (timerRef.current) clearInterval(timerRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const handleMute = () => {
    if (streamRef.current) {
      streamRef.current.getAudioTracks().forEach((t) => {
        t.enabled = isMuted;
      });
    }
    setIsMuted(!isMuted);
  };

  const handleEnd = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (connectTimeoutRef.current) clearTimeout(connectTimeoutRef.current);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
    }
    setStatus("ended");
    setTimeout(onClose, 1200);
  };

  const formatDuration = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, "0")}`;
  };

  const initials = contactName.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);

  return (
    <div className="fixed inset-0 z-[9999] bg-gradient-to-b from-slate-900 via-primary/90 to-slate-900 flex flex-col items-center justify-between pb-safe animate-in fade-in duration-300">
      {/* Top Info */}
      <div className="flex flex-col items-center gap-2 pt-20 px-6 text-center">
        <p className="text-white/60 text-sm font-medium tracking-widest uppercase">
          {status === "calling" ? "Calling..." : status === "connected" ? "Connected" : "Call Ended"}
        </p>
        <h2 className="text-4xl font-bold text-white mt-1">{contactName}</h2>
        <p className="text-white/60">{contactRole}</p>
        {status === "connected" && (
          <p className="text-accent font-mono font-bold text-xl mt-2">{formatDuration(duration)}</p>
        )}
      </div>

      {/* Avatar with pulse animation */}
      <div className="flex flex-col items-center justify-center flex-1">
        <div className={cn("relative", status === "calling" && "animate-pulse-slow")}>
          {status === "calling" && (
            <>
              <div className="absolute inset-0 rounded-full bg-white/10 animate-ping" style={{ animationDuration: "1.5s" }} />
              <div className="absolute -inset-4 rounded-full bg-white/5 animate-ping" style={{ animationDuration: "2s" }} />
            </>
          )}
          <div className="w-32 h-32 rounded-full bg-gradient-to-br from-white/20 to-white/10 border-4 border-white/30 flex items-center justify-center text-white font-bold text-4xl shadow-2xl relative z-10">
            {initials}
          </div>
          {status === "connected" && (
            <div className="absolute bottom-1 right-1 w-5 h-5 bg-green-400 rounded-full border-2 border-white z-20 flex items-center justify-center">
              <span className="w-2 h-2 bg-white rounded-full animate-pulse" />
            </div>
          )}
        </div>

        {status === "calling" && (
          <div className="flex items-center gap-1.5 mt-6">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="w-1.5 bg-white/60 rounded-full animate-bounce"
                style={{
                  height: "12px",
                  animationDelay: `${i * 0.15}s`,
                  animationDuration: "0.8s",
                }}
              />
            ))}
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="flex flex-col items-center gap-8 pb-16 px-6 w-full max-w-sm">
        {status !== "ended" && (
          <div className="flex items-center justify-center gap-8">
            <button
              onClick={handleMute}
              className={cn(
                "w-16 h-16 rounded-full flex flex-col items-center justify-center gap-1 transition-all",
                isMuted ? "bg-white text-slate-900" : "bg-white/20 text-white hover:bg-white/30"
              )}
            >
              {isMuted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
              <span className="text-[10px] font-medium">{isMuted ? "Unmute" : "Mute"}</span>
            </button>

            <button
              onClick={handleEnd}
              className="w-20 h-20 rounded-full bg-red-500 hover:bg-red-600 flex items-center justify-center shadow-2xl shadow-red-500/40 transition-all hover:scale-105 active:scale-95"
            >
              <PhoneOff className="w-8 h-8 text-white" />
            </button>

            <button
              onClick={() => setIsSpeaker(!isSpeaker)}
              className={cn(
                "w-16 h-16 rounded-full flex flex-col items-center justify-center gap-1 transition-all",
                isSpeaker ? "bg-white text-slate-900" : "bg-white/20 text-white hover:bg-white/30"
              )}
            >
              {isSpeaker ? <Volume2 className="w-6 h-6" /> : <VolumeX className="w-6 h-6" />}
              <span className="text-[10px] font-medium">Speaker</span>
            </button>
          </div>
        )}

        {status === "ended" && (
          <p className="text-white/60 text-lg animate-pulse">Call ended</p>
        )}
      </div>
    </div>
  );
}

interface CallButtonProps {
  contactName: string;
  contactRole: string;
  className?: string;
  variant?: "primary" | "secondary";
}

export function CallButton({ contactName, contactRole, className, variant = "secondary" }: CallButtonProps) {
  const [showCall, setShowCall] = useState(false);

  return (
    <>
      <button
        onClick={() => setShowCall(true)}
        className={cn(
          "flex items-center justify-center gap-2 py-3 rounded-xl font-medium transition-colors",
          variant === "primary"
            ? "bg-primary text-white hover:bg-primary/90"
            : "bg-secondary text-foreground hover:bg-secondary/80",
          className
        )}
      >
        <Phone className="w-5 h-5" />
        Call
      </button>
      {showCall && (
        <CallOverlay
          contactName={contactName}
          contactRole={contactRole}
          onClose={() => setShowCall(false)}
        />
      )}
    </>
  );
}

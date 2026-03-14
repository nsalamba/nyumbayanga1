import React, { useEffect, useState } from "react";
import { Wallet, ArrowDownLeft, ArrowUpRight, CheckCircle2, Clock, Filter } from "lucide-react";
import { formatZMW } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface Payment {
  id: number;
  type: string;
  method: string;
  amount: number;
  currency: string;
  status: string;
  reference: string;
  recipientName: string;
  description: string | null;
  createdAt: string;
}

function timeAgo(dateStr: string) {
  const diff = (Date.now() - new Date(dateStr).getTime()) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return new Date(dateStr).toLocaleDateString("en-ZM", { day: "numeric", month: "short", year: "numeric" });
}

const METHOD_LABELS: Record<string, string> = {
  airtel: "Airtel Money",
  mtn: "MTN MoMo",
  bank: "Bank Transfer",
  card: "Card Payment",
};

const TYPE_LABELS: Record<string, string> = {
  deposit: "Security Deposit",
  rent: "Monthly Rent",
  viewing_fee: "Viewing Fee",
  service_booking: "Service Booking",
  application_fee: "Application Fee",
};

const STATUS_CONFIG = {
  completed: { label: "Completed", color: "text-green-600", bg: "bg-green-100 dark:bg-green-950/30", icon: CheckCircle2 },
  processing: { label: "Processing", color: "text-amber-600", bg: "bg-amber-100 dark:bg-amber-950/30", icon: Clock },
  pending: { label: "Pending", color: "text-amber-600", bg: "bg-amber-100 dark:bg-amber-950/30", icon: Clock },
  failed: { label: "Failed", color: "text-red-500", bg: "bg-red-100 dark:bg-red-950/30", icon: Clock },
};

export default function Payments() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "completed" | "processing">("all");

  const fetchPayments = async () => {
    try {
      const res = await fetch(`${import.meta.env.BASE_URL}api/payments`);
      const data = await res.json();
      setPayments(data);
    } catch {
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
    const interval = setInterval(fetchPayments, 5000);
    return () => clearInterval(interval);
  }, []);

  const filtered = payments.filter((p) => filter === "all" || p.status === filter);
  const totalPaid = payments.filter((p) => p.status === "completed").reduce((s, p) => s + p.amount, 0);
  const pending = payments.filter((p) => p.status === "processing" || p.status === "pending").length;

  return (
    <div className="flex flex-col gap-6 max-w-2xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-display font-bold text-foreground">Payments</h1>
        <p className="text-muted-foreground text-sm mt-1">Your full payment history</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-primary/10 rounded-2xl p-4 border border-primary/20">
          <div className="flex items-center gap-2 mb-2">
            <ArrowUpRight className="w-4 h-4 text-primary" />
            <span className="text-xs font-semibold text-primary uppercase tracking-wider">Total Paid</span>
          </div>
          <div className="text-2xl font-display font-bold text-primary">{formatZMW(totalPaid)}</div>
          <div className="text-xs text-muted-foreground mt-0.5">{payments.filter((p) => p.status === "completed").length} transactions</div>
        </div>
        <div className={cn(
          "rounded-2xl p-4 border",
          pending > 0 ? "bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800" : "bg-secondary/50 border-border"
        )}>
          <div className="flex items-center gap-2 mb-2">
            <Clock className={cn("w-4 h-4", pending > 0 ? "text-amber-500" : "text-muted-foreground")} />
            <span className={cn("text-xs font-semibold uppercase tracking-wider", pending > 0 ? "text-amber-600" : "text-muted-foreground")}>Pending</span>
          </div>
          <div className={cn("text-2xl font-display font-bold", pending > 0 ? "text-amber-600" : "text-foreground")}>{pending}</div>
          <div className="text-xs text-muted-foreground mt-0.5">awaiting confirmation</div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2">
        {(["all", "completed", "processing"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={cn(
              "px-4 py-2 rounded-xl text-sm font-medium transition-all",
              filter === f
                ? "bg-primary text-white shadow-sm"
                : "bg-secondary text-muted-foreground hover:bg-secondary/80"
            )}
          >
            {f === "all" ? "All" : f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* Payments List */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-4 p-4 bg-secondary/30 rounded-2xl animate-pulse">
              <div className="w-12 h-12 bg-secondary rounded-xl" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-secondary rounded w-1/2" />
                <div className="h-3 bg-secondary rounded w-1/3" />
              </div>
              <div className="h-5 bg-secondary rounded w-20" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 flex flex-col items-center gap-4">
          <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
            <Wallet className="w-10 h-10 text-primary/50" />
          </div>
          <div>
            <h3 className="font-bold text-lg text-foreground">No payments yet</h3>
            <p className="text-muted-foreground text-sm mt-1 max-w-xs">
              Your payment history will appear here after you pay rent, deposits, or service fees.
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((p) => {
            const statusConf = STATUS_CONFIG[p.status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.pending;
            const StatusIcon = statusConf.icon;
            return (
              <div key={p.id} className="flex items-center gap-4 p-4 bg-card rounded-2xl border border-border hover:border-primary/30 transition-colors">
                {/* Icon */}
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <ArrowUpRight className="w-5 h-5 text-primary" />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold text-foreground truncate">
                      {TYPE_LABELS[p.type] || p.type.replace(/_/g, " ")}
                    </p>
                    <span className="font-bold text-foreground shrink-0">{formatZMW(p.amount)}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2 mt-0.5">
                    <p className="text-xs text-muted-foreground truncate">
                      {p.recipientName} · {METHOD_LABELS[p.method] || p.method}
                    </p>
                    <span className="text-xs text-muted-foreground shrink-0">{timeAgo(p.createdAt)}</span>
                  </div>
                  <div className="flex items-center justify-between mt-1.5">
                    <span className="font-mono text-[10px] text-muted-foreground">{p.reference}</span>
                    <span className={cn(
                      "flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full",
                      statusConf.bg, statusConf.color
                    )}>
                      <StatusIcon className="w-3 h-3" />
                      {statusConf.label}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

import React, { useState } from "react";
import { X, CheckCircle2, Loader2, ChevronRight, Phone, Building2, CreditCard, AlertCircle } from "lucide-react";
import { cn, formatZMW } from "@/lib/utils";

interface PaymentModalProps {
  onClose: () => void;
  propertyId?: number;
  serviceId?: number;
  recipientName: string;
  description: string;
  presetAmount?: number;
  type: string;
}

type PaymentMethod = "airtel" | "mtn" | "bank" | "card";
type PaymentStep = "method" | "details" | "processing" | "success";

const METHODS: { id: PaymentMethod; label: string; sub: string; icon: React.ReactNode; color: string; bg: string }[] = [
  {
    id: "airtel",
    label: "Airtel Money",
    sub: "Pay with Airtel mobile money",
    icon: <Phone className="w-5 h-5" />,
    color: "text-red-500",
    bg: "bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800",
  },
  {
    id: "mtn",
    label: "MTN Mobile Money",
    sub: "Pay with MTN MoMo",
    icon: <Phone className="w-5 h-5" />,
    color: "text-yellow-500",
    bg: "bg-yellow-50 dark:bg-yellow-950/30 border-yellow-200 dark:border-yellow-800",
  },
  {
    id: "bank",
    label: "Bank Transfer",
    sub: "ZANACO, FNB, Atlas Mara...",
    icon: <Building2 className="w-5 h-5" />,
    color: "text-primary",
    bg: "bg-primary/5 border-primary/20",
  },
  {
    id: "card",
    label: "Visa / Mastercard",
    sub: "Debit or credit card",
    icon: <CreditCard className="w-5 h-5" />,
    color: "text-violet-500",
    bg: "bg-violet-50 dark:bg-violet-950/30 border-violet-200 dark:border-violet-800",
  },
];

export function PaymentModal({
  onClose,
  propertyId,
  serviceId,
  recipientName,
  description,
  presetAmount,
  type,
}: PaymentModalProps) {
  const [step, setStep] = useState<PaymentStep>("method");
  const [method, setMethod] = useState<PaymentMethod | null>(null);
  const [amount, setAmount] = useState(presetAmount ? String(presetAmount) : "");
  const [phone, setPhone] = useState("");
  const [accountName, setAccountName] = useState("");
  const [bankName, setBankName] = useState("ZANACO");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [reference, setReference] = useState("");
  const [error, setError] = useState("");

  const handleSelectMethod = (m: PaymentMethod) => {
    setMethod(m);
    setStep("details");
  };

  const handlePay = async () => {
    const numAmount = parseFloat(amount);
    if (!numAmount || numAmount <= 0) {
      setError("Please enter a valid amount.");
      return;
    }
    if ((method === "airtel" || method === "mtn") && !phone) {
      setError("Please enter your mobile number.");
      return;
    }
    if (method === "bank" && (!accountName)) {
      setError("Please enter account details.");
      return;
    }
    if (method === "card" && (!cardNumber || !expiry || !cvv)) {
      setError("Please complete card details.");
      return;
    }
    setError("");
    setStep("processing");

    try {
      const res = await fetch(`${import.meta.env.BASE_URL}api/payments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          propertyId,
          serviceId,
          type,
          method,
          amount: numAmount,
          recipientName,
          description,
          phoneOrAccount: phone || accountName || cardNumber,
        }),
      });
      const data = await res.json();
      setReference(data.reference);
      await new Promise((r) => setTimeout(r, 3200));
      setStep("success");
    } catch {
      setStep("details");
      setError("Payment failed. Please try again.");
    }
  };

  const formatCard = (val: string) =>
    val.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim();

  const formatExpiry = (val: string) =>
    val.replace(/\D/g, "").slice(0, 4).replace(/^(.{2})(.+)/, "$1/$2");

  return (
    <div className="fixed inset-0 z-[9998] bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="w-full sm:max-w-md bg-background rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden animate-in slide-in-from-bottom-4 duration-300">

        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-border">
          <div>
            <h2 className="text-xl font-display font-bold text-foreground">
              {step === "success" ? "Payment Successful" : step === "processing" ? "Processing Payment" : "Make Payment"}
            </h2>
            <p className="text-sm text-muted-foreground mt-0.5">{description}</p>
          </div>
          {step !== "processing" && (
            <button onClick={onClose} className="p-2 rounded-full hover:bg-secondary transition-colors">
              <X className="w-5 h-5 text-muted-foreground" />
            </button>
          )}
        </div>

        <div className="px-6 py-5">

          {/* Step: Choose Method */}
          {step === "method" && (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground mb-4">Choose how you'd like to pay:</p>
              {METHODS.map((m) => (
                <button
                  key={m.id}
                  onClick={() => handleSelectMethod(m.id)}
                  className={cn(
                    "w-full flex items-center gap-4 p-4 rounded-2xl border-2 text-left transition-all hover:scale-[1.01] active:scale-[0.99]",
                    m.bg
                  )}
                >
                  <div className={cn("w-10 h-10 rounded-xl bg-background flex items-center justify-center shadow-sm", m.color)}>
                    {m.icon}
                  </div>
                  <div className="flex-1">
                    <div className={cn("font-semibold", m.color)}>{m.label}</div>
                    <div className="text-xs text-muted-foreground">{m.sub}</div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground" />
                </button>
              ))}
            </div>
          )}

          {/* Step: Payment Details */}
          {step === "details" && method && (
            <div className="space-y-4">
              <button
                onClick={() => { setStep("method"); setError(""); }}
                className="text-sm text-primary font-medium hover:underline"
              >
                ← Change method
              </button>

              {/* Amount */}
              <div>
                <label className="block text-sm font-semibold text-foreground mb-1.5">Amount (ZMW)</label>
                <div className="flex items-center gap-2 bg-secondary rounded-xl px-4 py-3 border-2 border-transparent focus-within:border-primary transition-colors">
                  <span className="text-muted-foreground font-bold">K</span>
                  <input
                    type="number"
                    min="1"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00"
                    className="bg-transparent outline-none text-foreground font-bold text-lg flex-1"
                  />
                </div>
              </div>

              {/* Mobile money fields */}
              {(method === "airtel" || method === "mtn") && (
                <div>
                  <label className="block text-sm font-semibold text-foreground mb-1.5">
                    {method === "airtel" ? "Airtel" : "MTN"} Mobile Number
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+260 9XX XXX XXX"
                    className="w-full bg-secondary rounded-xl px-4 py-3 outline-none text-foreground border-2 border-transparent focus:border-primary transition-colors"
                  />
                  <p className="text-xs text-muted-foreground mt-1.5">
                    You'll receive a prompt on your phone to confirm payment.
                  </p>
                </div>
              )}

              {/* Bank transfer fields */}
              {method === "bank" && (
                <>
                  <div>
                    <label className="block text-sm font-semibold text-foreground mb-1.5">Bank Name</label>
                    <select
                      value={bankName}
                      onChange={(e) => setBankName(e.target.value)}
                      className="w-full bg-secondary rounded-xl px-4 py-3 outline-none text-foreground border-2 border-transparent focus:border-primary transition-colors"
                    >
                      {["ZANACO", "FNB Zambia", "Atlas Mara", "Stanbic Bank", "Standard Chartered", "Absa Bank"].map((b) => (
                        <option key={b}>{b}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-foreground mb-1.5">Account Name</label>
                    <input
                      type="text"
                      value={accountName}
                      onChange={(e) => setAccountName(e.target.value)}
                      placeholder="Your full name as on the account"
                      className="w-full bg-secondary rounded-xl px-4 py-3 outline-none text-foreground border-2 border-transparent focus:border-primary transition-colors"
                    />
                  </div>
                </>
              )}

              {/* Card fields */}
              {method === "card" && (
                <>
                  <div>
                    <label className="block text-sm font-semibold text-foreground mb-1.5">Card Number</label>
                    <input
                      type="text"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(formatCard(e.target.value))}
                      placeholder="0000 0000 0000 0000"
                      className="w-full bg-secondary rounded-xl px-4 py-3 outline-none text-foreground font-mono border-2 border-transparent focus:border-primary transition-colors"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-semibold text-foreground mb-1.5">Expiry</label>
                      <input
                        type="text"
                        value={expiry}
                        onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                        placeholder="MM/YY"
                        className="w-full bg-secondary rounded-xl px-4 py-3 outline-none text-foreground font-mono border-2 border-transparent focus:border-primary transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-foreground mb-1.5">CVV</label>
                      <input
                        type="text"
                        maxLength={4}
                        value={cvv}
                        onChange={(e) => setCvv(e.target.value.replace(/\D/g, "").slice(0, 4))}
                        placeholder="•••"
                        className="w-full bg-secondary rounded-xl px-4 py-3 outline-none text-foreground font-mono border-2 border-transparent focus:border-primary transition-colors"
                      />
                    </div>
                  </div>
                </>
              )}

              {error && (
                <div className="flex items-center gap-2 bg-destructive/10 text-destructive rounded-xl px-4 py-3 text-sm">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  {error}
                </div>
              )}

              <button
                onClick={handlePay}
                className="w-full py-4 bg-primary text-white rounded-2xl font-bold text-lg hover:bg-primary/90 transition-all hover:shadow-lg hover:shadow-primary/30 active:scale-[0.98] mt-2"
              >
                Pay {amount ? formatZMW(parseFloat(amount)) : ""}
              </button>

              <p className="text-xs text-center text-muted-foreground">
                🔒 Payments are encrypted and secure
              </p>
            </div>
          )}

          {/* Step: Processing */}
          {step === "processing" && (
            <div className="flex flex-col items-center justify-center py-12 gap-6">
              <div className="relative">
                <div className="w-20 h-20 rounded-full border-4 border-primary/20 flex items-center justify-center">
                  <Loader2 className="w-10 h-10 text-primary animate-spin" />
                </div>
                <div className="absolute inset-0 rounded-full border-4 border-primary/40 animate-ping" style={{ animationDuration: "1.5s" }} />
              </div>
              <div className="text-center">
                <p className="font-bold text-lg text-foreground">Processing Payment...</p>
                <p className="text-sm text-muted-foreground mt-1">
                  {method === "airtel" || method === "mtn"
                    ? "Waiting for mobile money confirmation..."
                    : "Authorising your payment..."}
                </p>
              </div>
              <p className="text-xs text-muted-foreground">Please do not close this window</p>
            </div>
          )}

          {/* Step: Success */}
          {step === "success" && (
            <div className="flex flex-col items-center py-8 gap-4">
              <div className="w-20 h-20 rounded-full bg-green-100 dark:bg-green-950/40 flex items-center justify-center animate-in zoom-in duration-300">
                <CheckCircle2 className="w-10 h-10 text-green-500" />
              </div>
              <div className="text-center">
                <h3 className="font-bold text-xl text-foreground">Payment Complete!</h3>
                <p className="text-muted-foreground text-sm mt-1">
                  {formatZMW(parseFloat(amount))} sent to {recipientName}
                </p>
              </div>

              <div className="w-full bg-secondary/60 rounded-2xl p-4 space-y-2.5 mt-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Reference</span>
                  <span className="font-mono font-bold text-foreground">{reference}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Payment type</span>
                  <span className="font-medium text-foreground capitalize">{type.replace(/_/g, " ")}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Method</span>
                  <span className="font-medium text-foreground">{METHODS.find((m) => m.id === method)?.label}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Status</span>
                  <span className="font-semibold text-green-500">Completed ✓</span>
                </div>
              </div>

              <button
                onClick={onClose}
                className="w-full py-4 bg-primary text-white rounded-2xl font-bold hover:bg-primary/90 transition-colors mt-2"
              >
                Done
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

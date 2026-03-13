import React, { useState, useRef, useEffect } from "react";
import { MessageCircle, X, Send, Bot, Loader2, ChevronDown, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: Date;
}

const WELCOME = "Muli bwanji! 👋 I'm **Nyumba Mate**, your Zambian housing assistant. I can help you with:\n\n• Property price estimates in any Zambian city\n• Advice on renting vs buying in Lusaka\n• Tips for verifying landlords\n• Understanding tenancy agreements\n• Finding the right neighbourhood for your budget\n\nWhat would you like to know about housing in Zambia?";

const SYSTEM_PROMPT = `You are Nyumba Mate, a friendly and knowledgeable AI housing assistant for Nyumba Yanga — Zambia's all-in-one housing platform. Your role is to help users with:

1. Property price estimates across Zambian cities (Lusaka, Kitwe, Ndola, Livingstone, Chipata, Kasama, Kabwe, Solwezi)
2. Neighbourhood information and comparisons (Kabulonga, Ibex Hill, Roma, Woodlands, Emmasdale, Chilenje, Northmead, etc.)
3. Renting vs buying advice tailored to Zambian context
4. Tips on dealing with landlords and verifying property listings
5. Tenancy laws and tenant rights in Zambia
6. Housing finance options available in Zambia (NHIMA, banks, building societies)
7. Construction costs and architectural tips for Zambian homes
8. General housing market trends in Zambia

Always provide prices in ZMW (Zambian Kwacha). Be warm, helpful, and use simple language. Occasionally use Zambian greetings or phrases (muli bwanji, zikomo, bwana/madam) to feel local. Keep responses concise and practical. If you don't know something specific, provide general guidance and suggest they contact a professional.

Important price reference points (approximate, as of 2025-2026):
- Studio/1BR in Lusaka (Matero/Chilenje): ZMW 1,500–3,500/month rent
- 2BR apartment (Northmead/Emmasdale): ZMW 4,000–8,000/month rent
- 3BR house (Woodlands/Roma): ZMW 8,000–18,000/month rent
- Luxury 4BR (Kabulonga/Ibex Hill): ZMW 20,000–60,000/month rent
- Plot purchase in Lusaka (low density): ZMW 150,000–500,000
- Plot purchase in Lusaka (high density): ZMW 30,000–100,000
- House purchase 3BR (Woodlands): ZMW 800,000–2,000,000
- Kitwe/Ndola prices are generally 20–40% lower than Lusaka`;

export default function NyumbaMate() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content: WELCOME,
      createdAt: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [conversationId, setConversationId] = useState<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen, messages]);

  const ensureConversation = async (): Promise<number> => {
    if (conversationId) return conversationId;
    const res = await fetch(`${import.meta.env.BASE_URL}api/openai/conversations`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "Nyumba Mate Chat" }),
    });
    const data = await res.json();
    setConversationId(data.id);
    return data.id;
  };

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || isLoading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      content: text,
      createdAt: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    const assistantMsgId = (Date.now() + 1).toString();
    setMessages((prev) => [...prev, { id: assistantMsgId, role: "assistant", content: "", createdAt: new Date() }]);

    try {
      const convId = await ensureConversation();
      const res = await fetch(`${import.meta.env.BASE_URL}api/openai/conversations/${convId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: text }),
      });

      if (!res.body) throw new Error("No response body");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const data = line.slice(6);
          if (!data || data === "[DONE]") continue;
          try {
            const parsed = JSON.parse(data);
            if (parsed.content) {
              setMessages((prev) =>
                prev.map((m) => (m.id === assistantMsgId ? { ...m, content: m.content + parsed.content } : m))
              );
            }
          } catch {
          }
        }
      }
    } catch (err) {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantMsgId
            ? { ...m, content: "Sorry, I had trouble connecting. Please try again in a moment." }
            : m
        )
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const renderContent = (content: string) => {
    const parts = content.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, i) =>
      part.startsWith("**") && part.endsWith("**")
        ? <strong key={i}>{part.slice(2, -2)}</strong>
        : part
    );
  };

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setIsOpen(true)}
        className={cn(
          "fixed bottom-20 right-4 md:bottom-8 md:right-6 z-50 flex items-center gap-2 bg-primary text-white rounded-2xl shadow-2xl shadow-primary/30 transition-all duration-300",
          isOpen ? "opacity-0 pointer-events-none scale-90" : "opacity-100 scale-100 hover:scale-105 hover:shadow-primary/40",
          "px-4 py-3"
        )}
        aria-label="Open Nyumba Mate AI"
      >
        <div className="relative">
          <Bot className="w-5 h-5" />
          <Sparkles className="w-2.5 h-2.5 text-yellow-300 absolute -top-1 -right-1" />
        </div>
        <span className="font-semibold text-sm">Nyumba Mate</span>
      </button>

      {/* Chat Panel */}
      <div
        className={cn(
          "fixed bottom-20 right-4 md:bottom-8 md:right-6 z-50 w-[calc(100vw-2rem)] max-w-[380px] bg-background rounded-3xl shadow-2xl border border-border flex flex-col transition-all duration-300 origin-bottom-right",
          isOpen ? "opacity-100 scale-100" : "opacity-0 scale-90 pointer-events-none"
        )}
        style={{ maxHeight: "75vh", height: "520px" }}
      >
        {/* Header */}
        <div className="flex items-center gap-3 px-4 py-4 bg-primary rounded-t-3xl text-white">
          <div className="w-10 h-10 bg-white/20 rounded-2xl flex items-center justify-center shrink-0">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-base">Nyumba Mate</span>
              <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
            </div>
            <div className="flex items-center gap-1.5 text-white/70 text-xs">
              <span className="w-2 h-2 bg-green-400 rounded-full"></span>
              AI Housing Assistant • Online
            </div>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="p-2 hover:bg-white/20 rounded-xl transition-colors"
          >
            <ChevronDown className="w-5 h-5" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 scroll-smooth">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={cn(
                "flex gap-2 max-w-full",
                msg.role === "user" ? "flex-row-reverse" : "flex-row"
              )}
            >
              {msg.role === "assistant" && (
                <div className="w-7 h-7 bg-primary/10 rounded-xl flex items-center justify-center shrink-0 mt-0.5">
                  <Bot className="w-4 h-4 text-primary" />
                </div>
              )}
              <div
                className={cn(
                  "max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed",
                  msg.role === "user"
                    ? "bg-primary text-white rounded-tr-sm"
                    : "bg-secondary text-foreground rounded-tl-sm"
                )}
              >
                {msg.content === "" && msg.role === "assistant" ? (
                  <span className="flex items-center gap-1.5 text-muted-foreground">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span className="text-xs">Thinking...</span>
                  </span>
                ) : (
                  <span className="whitespace-pre-wrap">{renderContent(msg.content)}</span>
                )}
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Prompts */}
        {messages.length <= 1 && (
          <div className="px-4 pb-2">
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
              {[
                "Rent in Kabulonga?",
                "Buy or rent in Lusaka?",
                "Verify a landlord",
                "Cheap areas in Lusaka",
              ].map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => { setInput(prompt); setTimeout(() => inputRef.current?.focus(), 50); }}
                  className="whitespace-nowrap px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-medium hover:bg-primary/20 transition-colors border border-primary/20 shrink-0"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input */}
        <div className="px-4 pb-4 pt-2 border-t border-border">
          <div className="flex items-end gap-2 bg-secondary rounded-2xl px-3 py-2">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about housing in Zambia..."
              rows={1}
              className="flex-1 bg-transparent border-none outline-none text-sm text-foreground placeholder:text-muted-foreground resize-none max-h-20 min-h-[28px]"
              style={{ height: "28px" }}
              onInput={(e) => {
                const t = e.currentTarget;
                t.style.height = "28px";
                t.style.height = Math.min(t.scrollHeight, 80) + "px";
              }}
            />
            <button
              onClick={sendMessage}
              disabled={!input.trim() || isLoading}
              className="p-2 bg-primary text-white rounded-xl disabled:opacity-40 disabled:cursor-not-allowed hover:bg-primary/90 transition-colors shrink-0"
            >
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </button>
          </div>
          <p className="text-[10px] text-muted-foreground text-center mt-2">
            AI advice — verify important decisions with a professional
          </p>
        </div>
      </div>
    </>
  );
}

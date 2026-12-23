"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Bot, Loader2, Send, Sparkles, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
}

const STARTER_MESSAGES: ChatMessage[] = [
  {
    id: "welcome",
    role: "assistant",
    text: "Yo! I'm the ValkoraGaming AI assistant. Ask me about Bhavya's gaming content, dev stack, projects, or brand deals.",
  },
];

export default function AiAssistantWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>(STARTER_MESSAGES);
  const [streaming, setStreaming] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open]);

  if (pathname.startsWith("/admin")) {
    return null;
  }

  const sendMessage = async (e: FormEvent) => {
    e.preventDefault();
    const prompt = input.trim();
    if (!prompt || streaming) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: prompt,
    };
    const assistantId = `a-${Date.now() + 1}`;
    const nextHistory = [...messages, userMsg];

    setMessages([...nextHistory, { id: assistantId, role: "assistant", text: "" }]);
    setInput("");
    setStreaming(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextHistory.map((m) => ({ role: m.role, text: m.text })),
        }),
      });

      if (!res.ok) {
        let errorText = "Could not reach AI assistant right now.";
        try {
          const data = (await res.json()) as { error?: string };
          if (data.error) errorText = data.error;
        } catch {
          // Keep default error
        }
        setMessages((prev) =>
          prev.map((m) => (m.id === assistantId ? { ...m, text: errorText } : m))
        );
        return;
      }

      const reader = res.body?.getReader();
      if (!reader) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId ? { ...m, text: "No response stream returned." } : m
          )
        );
        return;
      }

      const decoder = new TextDecoder();
      let accumulated = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        accumulated += decoder.decode(value, { stream: true });
        setMessages((prev) =>
          prev.map((m) => (m.id === assistantId ? { ...m, text: accumulated } : m))
        );
      }
    } catch {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? { ...m, text: "Network error while contacting the AI assistant." }
            : m
        )
      );
    } finally {
      setStreaming(false);
    }
  };

  return (
    <div className="fixed right-4 bottom-4 z-50 sm:right-6 sm:bottom-6">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.94 }}
            transition={{ duration: 0.22 }}
            className="neon-border-glow mb-3 w-[calc(100vw-2rem)] max-w-sm overflow-hidden bg-[#11131B]/95 shadow-[0_24px_70px_rgba(0,0,0,0.85)] backdrop-blur-xl"
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#09090B] px-4 py-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#8B5CF6] text-white">
                  <Bot className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-display text-xs font-bold tracking-wider text-white">
                    VALKORA <span className="text-[#A78BFA]">AI</span>
                  </p>
                  <p className="text-[10px] text-[#A1A1AA]">Assistant</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close AI chat"
                className="rounded-lg border border-white/10 p-1.5 text-[#9296A5] transition hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div
              ref={scrollRef}
              className="max-h-72 space-y-3 overflow-y-auto px-4 py-4 text-sm"
            >
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${
                      msg.role === "user"
                        ? "bg-[#8B5CF6] text-white"
                        : "border border-white/10 bg-[#09090B] text-[#F4F4F5]"
                    }`}
                  >
                    {msg.text || (
                      <span className="inline-flex items-center gap-1.5 text-[#00D9FF]">
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        Thinking...
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <form
              onSubmit={sendMessage}
              className="flex items-center gap-2 border-t border-white/10 bg-[#08090D]/90 p-3"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about Bhavya or deals..."
                disabled={streaming}
                className="w-full rounded-xl border border-white/10 bg-[#11131B] px-3 py-2 text-xs text-white placeholder-[#9296A5]/60 outline-none focus:border-[#00D9FF]"
              />
              <button
                type="submit"
                disabled={streaming || !input.trim()}
                aria-label="Send message"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#A855F7] to-[#00D9FF] text-[#08090D] transition hover:brightness-110 disabled:opacity-50"
              >
                {streaming ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label="Open Valkora AI assistant"
          className="group inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#121216]/95 px-4 py-2.5 text-xs font-semibold text-[#F4F4F5] shadow-xl backdrop-blur-xl transition hover:-translate-y-0.5 hover:border-[#8B5CF6]/70"
        >
          <Sparkles className="h-3.5 w-3.5 text-[#A78BFA]" />
          <span>Valkora AI</span>
        </button>
      </div>
    </div>
  );
}

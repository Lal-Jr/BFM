"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Sparkles, AlertCircle } from "lucide-react";
import { MessageBubble } from "@/components/MessageBubble";
import { ReflectionCard, ChatResponse } from "@/components/ReflectionCard";

type Message = {
  id: string;
  sender: "user" | "ai";
  content?: string;
  reflectionData?: ChatResponse;
};

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome-msg",
      sender: "ai",
      content: "Hey, I'm BFM. No judgments here—just a space to think out loud. Need a sounding board for a decision, an impulse, or just a thought?",
    }
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };
  useEffect(() => { scrollToBottom(); }, [messages, isTyping]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isTyping) return;

    const userText = inputValue;
    setInputValue("");
    setErrorText(null);
    setIsTyping(true);

    // Add user message to UI immediately
    setMessages((prev) => [...prev, { id: crypto.randomUUID(), sender: "user", content: userText }]);

    try {
      const res = await fetch("/api/bfm/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userText }),
      });

      if (!res.ok) throw new Error("API responded with an error");

      const data: ChatResponse = await res.json();

      // Delay slightly for natural feel, then append reflection card
      setTimeout(() => {
        setMessages((prev) => [
          ...prev,
          { id: crypto.randomUUID(), sender: "ai", reflectionData: data }
        ]);
        setIsTyping(false);
      }, 600);

    } catch (_err) {
      setIsTyping(false);
      setErrorText("Failed to connect. Make sure the Go server is running.");
    }
  };

  return (
    <main className="min-h-screen bg-[#09090b] text-white font-sans flex flex-col relative overflow-hidden">

      {/* Soft Background */}
      <div className="fixed top-0 inset-x-0 h-[500px] bg-gradient-to-b from-purple-900/10 to-transparent pointer-events-none z-0" />
      <div className="fixed top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-purple-500/20 to-transparent" />

      {/* Header */}
      <header className="w-full flex justify-between items-center p-6 lg:p-8 z-10 shrink-0 mx-auto max-w-4xl">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-neutral-400">
            <Sparkles size={16} />
          </div>
          <span className="font-semibold tracking-tight text-neutral-200">Brother From Another Mother</span>
        </div>
        <div className="text-xs uppercase tracking-widest text-neutral-500 font-bold hidden sm:block">
          Calm • Reflective • Grounded
        </div>
      </header>

      {/* Main Chat Area */}
      <div className="flex-1 w-full max-w-3xl mx-auto overflow-y-auto no-scrollbar px-4 sm:px-6 relative z-10 pb-[120px]">
        <div className="flex flex-col pt-12">

          <AnimatePresence initial={false}>
            {messages.map((m) => (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
              >
                {m.content ? (
                  <MessageBubble sender={m.sender} content={m.content} />
                ) : m.reflectionData ? (
                  <ReflectionCard data={m.reflectionData} />
                ) : null}
              </motion.div>
            ))}

            {isTyping && (
              <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex justify-start mb-6 items-center gap-3 text-sm text-neutral-500 ml-2">
                <div className="flex gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-500/50 animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-500/50 animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-500/50 animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
                BFM is thinking...
              </motion.div>
            )}

            {errorText && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-3 text-rose-400 text-sm p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl w-full max-w-md mx-auto mb-6">
                <AlertCircle size={16} /> {errorText}
              </motion.div>
            )}
          </AnimatePresence>

          <div ref={messagesEndRef} className="h-4" />
        </div>
      </div>

      {/* Input Area */}
      <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-[#09090b] via-[#09090b]/95 to-transparent pt-12 pb-6 px-4 z-20">
        <div className="max-w-3xl mx-auto relative">
          <form onSubmit={handleSubmit} className="w-full relative shadow-2xl">
            <div className="relative overflow-hidden rounded-3xl border border-white/10 hover:border-white/20 transition-all bg-white/[0.02] backdrop-blur-xl focus-within:border-purple-500/30 focus-within:bg-white/[0.04] focus-within:ring-1 focus-within:ring-purple-500/20 group">
              <textarea
                rows={1}
                disabled={isTyping}
                value={inputValue}
                onChange={(e) => {
                  setInputValue(e.target.value);
                  e.target.style.height = 'auto';
                  e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`;
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmit(e);
                  }
                }}
                placeholder="Share a thought, impulse, or simply vent..."
                className="w-full bg-transparent px-6 py-4 text-neutral-200 placeholder:text-neutral-600 outline-none disabled:opacity-30 resize-none min-h-[56px] max-h-[120px]"
                style={{ scrollbarWidth: "none" }}
              />
              <button
                type="submit"
                disabled={!inputValue.trim() || isTyping}
                className="absolute right-2 bottom-2 p-2.5 rounded-2xl bg-white text-black hover:bg-neutral-200 transition-all disabled:opacity-20 disabled:pointer-events-none active:scale-95 flex items-center justify-center disabled:bg-white/10 disabled:text-white/30"
              >
                <Send size={16} className="translate-x-[1px] translate-y-[-1px]" />
              </button>
            </div>
          </form>
          <div className="text-center mt-3 text-[11px] text-neutral-600 font-medium">
            Shift + Enter to add a new line
          </div>
        </div>
      </div>

    </main>
  );
}

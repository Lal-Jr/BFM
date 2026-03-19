"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Sparkles, AlertCircle, Languages } from "lucide-react";
import { MessageBubble } from "@/components/MessageBubble";
import { ReflectionCard, ChatResponse } from "@/components/ReflectionCard";

type Message = {
  id: string;
  sender: "user" | "ai";
  content?: string;
  reflectionData?: ChatResponse;
};

export default function Home() {
  const [showEnglish, setShowEnglish] = useState(false);

  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome-msg",
      sender: "ai",
      content: showEnglish
        ? "What's wrong with you? Stepping out just to waste money? If you feel like buying or doing something stupid, tell me. I'll make you realize reality."
        : "എന്താടാ നിന്റെ പ്രശ്നം? ചുമ്മാ പൈസ കളയാൻ ഇറങ്ങിയിരിക്കുകയാണോ? എന്തെങ്കിലും വാങ്ങണമെന്നോ ചെയ്യണമെന്നോ തോന്നിയാൽ ഇവിടെ പറ. ഞാൻ നിന്നെക്കൊണ്ട് യാഥാർത്ഥ്യം മനസ്സിലാക്കിത്തരാം.",
    }
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  // Update initial message when toggled if it's the only message 
  useEffect(() => {
    setMessages(prev => {
      const newMsgs = [...prev];
      if (newMsgs.length > 0 && newMsgs[0].id === "welcome-msg") {
        newMsgs[0].content = showEnglish
          ? "What's wrong with you? Stepping out just to waste money? If you feel like buying or doing something stupid, tell me. I'll make you realize reality."
          : "എന്താടാ നിന്റെ പ്രശ്നം? ചുമ്മാ പൈസ കളയാൻ ഇറങ്ങിയിരിക്കുകയാണോ? എന്തെങ്കിലും വാങ്ങണമെന്നോ ചെയ്യണമെന്നോ തോന്നിയാൽ ഇവിടെ പറ. ഞാൻ നിന്നെക്കൊണ്ട് യാഥാർത്ഥ്യം മനസ്സിലാക്കിത്തരാം.";
      }
      return newMsgs;
    });
  }, [showEnglish]);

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
    <main className="min-h-screen bg-rose-600 text-black font-sans flex flex-col relative overflow-hidden">

      {/* Chaotic Background */}
      <div
        className="fixed inset-0 z-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage: "url('/bg.png')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundBlendMode: "multiply",
          filter: "saturate(1.5)"
        }}
      />
      <div className="fixed top-0 inset-x-0 h-4 bg-gradient-to-r from-pink-500 via-cyan-400 to-rose-600 z-10" />

      {/* Header */}
      <header className="w-full flex justify-between items-center p-6 lg:p-8 z-10 shrink-0 mx-auto max-w-4xl bg-white/40 backdrop-blur-md border-b-4 border-black shadow-lg rounded-b-3xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-black border-2 border-cyan-400 flex items-center justify-center text-rose-500 transform rotate-12 shadow-lg">
            <Sparkles size={20} />
          </div>
          <span className="font-extrabold text-2xl tracking-tighter text-black uppercase drop-shadow-md">ഞാൻ എല്ലാം<br />പച്ചയ്ക്ക് പറയാം</span>
        </div>
        <div className="flex flex-col items-end gap-2">
          <div className="text-[10px] uppercase font-black tracking-widest bg-cyan-400 text-black px-3 py-1.5 rounded-full border-2 border-black rotate-[-2deg] shadow-[4px_4px_0px_#000] hidden sm:block">
            Brutal • Honest • Roasting
          </div>
          <button
            onClick={() => setShowEnglish(!showEnglish)}
            className="flex items-center gap-2 bg-black text-white px-3 py-1.5 rounded-lg border-2 border-white shadow-[2px_2px_0px_#00ffff] hover:translate-y-px hover:shadow-[1px_1px_0px_#00ffff] transition-all text-xs font-bold uppercase"
          >
            <Languages size={14} />
            {showEnglish ? 'Malayalam' : 'Translate (EN)'}
          </button>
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
                  <ReflectionCard data={m.reflectionData} showEnglish={showEnglish} />
                ) : null}
              </motion.div>
            ))}

            {isTyping && (
              <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex justify-start mb-6 items-center gap-3 text-sm text-neutral-500 ml-2">
                <div className="flex gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500/50 animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500/50 animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500/50 animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
                Getting ready to roast you...
              </motion.div>
            )}

            {errorText && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-3 text-black text-sm p-4 bg-rose-500 border-4 border-black rounded-2xl w-full max-w-md mx-auto mb-6 shadow-[4px_4px_0px_#000] font-bold">
                <AlertCircle size={16} /> {errorText}
              </motion.div>
            )}
          </AnimatePresence>

          <div ref={messagesEndRef} className="h-4" />
        </div>
      </div>

      {/* Input Area */}
      <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-rose-600 via-rose-600/90 to-transparent pt-12 pb-6 px-4 z-20">
        <div className="max-w-3xl mx-auto relative">
          <form onSubmit={handleSubmit} className="w-full relative drop-shadow-2xl">
            <div className="relative overflow-hidden rounded-3xl border-4 border-black bg-white transition-all transform hover:-translate-y-1 hover:shadow-[8px_8px_0px_#ff00ff] focus-within:-translate-y-1 focus-within:shadow-[8px_8px_0px_#00ffff] group">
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
                placeholder={showEnglish ? "What's the stupidity today? Say it if you dare..." : "എന്താണ് നിന്റെ ഇന്നത്തെ വിഡ്ഢിത്തം? ധൈര്യമുണ്ടെങ്കിൽ പറ..."}
                className="w-full bg-transparent px-6 py-4 text-black font-bold placeholder:text-neutral-400 outline-none disabled:opacity-30 resize-none min-h-[60px] max-h-[120px]"
                style={{ scrollbarWidth: "none" }}
              />
              <button
                type="submit"
                disabled={!inputValue.trim() || isTyping}
                className="absolute right-2 bottom-2 p-3 rounded-2xl bg-black text-cyan-400 hover:bg-neutral-800 transition-all disabled:opacity-20 disabled:pointer-events-none active:scale-90 flex items-center justify-center shadow-lg hover:shadow-[0_0_15px_#00ffff]"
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

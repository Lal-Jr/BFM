"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Loader2 } from "lucide-react";
import { ChatBubble } from "@/components/ChatBubble";
import { ResultCard } from "@/components/ResultCard";

type Message = {
  id: string;
  sender: "user" | "ai";
  content: string;
};

// Response from Go backend
interface ImpulseResponse {
  impulse: string;
  category: string;
  reflection_questions: string[];
  ai_reflection: string;
  decision_score: number;
  recommendation: string;
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  // Workflow State Trackers
  const [evaluationData, setEvaluationData] = useState<ImpulseResponse | null>(null);
  const [questionIndex, setQuestionIndex] = useState(-1);
  const [isDone, setIsDone] = useState(false);

  // Auto scroll to bottom
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };
  useEffect(() => { scrollToBottom(); }, [messages, isTyping, isDone]);

  // Append question text from Backend sequentially
  useEffect(() => {
    if (evaluationData && questionIndex >= 0 && questionIndex < evaluationData.reflection_questions.length) {
      setIsTyping(true);
      const timer = setTimeout(() => {
        setIsTyping(false);
        setMessages((prev) => [
          ...prev,
          { id: crypto.randomUUID(), sender: "ai", content: evaluationData.reflection_questions[questionIndex] }
        ]);
      }, 800);
      return () => clearTimeout(timer);
    }

    // Evaluation Complete Phase
    if (evaluationData && questionIndex === evaluationData.reflection_questions.length && !isDone) {
      setIsTyping(true);
      const timer = setTimeout(() => {
        setIsTyping(false);
        setIsDone(true);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [questionIndex, evaluationData, isDone]);


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const userText = inputValue;
    setInputValue("");
    setErrorText(null);

    // Initial message submission
    if (!evaluationData) {
      setMessages([{ id: crypto.randomUUID(), sender: "user", content: userText }]);
      setIsTyping(true);

      try {
        const res = await fetch("/api/impulse", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ impulse: userText }),
        });

        if (!res.ok) throw new Error("API responded with an error");

        const data: ImpulseResponse = await res.json();
        setEvaluationData(data);
        setIsTyping(false);

        // Start asking the first reflection question
        setQuestionIndex(0);

      } catch (err) {
        setIsTyping(false);
        setErrorText("Failed to connection to backend. Make sure the Go server is running on localhost:8080.");
      }
      return;
    }

    // Answering intermediate questions
    if (evaluationData && questionIndex < evaluationData.reflection_questions.length) {
      setMessages((prev) => [...prev, { id: crypto.randomUUID(), sender: "user", content: userText }]);
      setQuestionIndex((prev) => prev + 1);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-between p-4 md:p-12 relative overflow-hidden bg-[#0A0A0A]">
      {/* Background gradients */}
      <div className="absolute top-0 w-[600px] h-[600px] bg-purple-500/10 rounded-full blur-[120px] -translate-y-1/2 opacity-50" />
      <div className="absolute top-1/2 -ml-96 w-[600px] h-[600px] bg-blue-500/5 rounded-full blur-[120px] opacity-40" />

      {/* Header Container */}
      <div className="z-10 w-full max-w-2xl flex flex-col items-center mt-4 mb-4">
        <div className="px-3 py-1 mt-4 text-xs font-semibold text-white/50 bg-white/5 border border-white/10 rounded-full uppercase tracking-widest mb-4">
          Buy Filter Machine
        </div>
        {!evaluationData && messages.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
            className="text-center mt-20"
          >
            <h1 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-br from-white to-white/40 mb-3 tracking-tight">
              Re-think Everything.
            </h1>
            <p className="text-neutral-400 text-sm md:text-base max-w-md mx-auto">
              Our AI assistant helps you evaluate impulsive purchases and habits before you act on them.
            </p>
          </motion.div>
        )}
      </div>

      {/* Chat Output Container */}
      <div className="flex-1 w-full max-w-2xl flex flex-col z-10 no-scrollbar mb-24 lg:mb-32">
        <AnimatePresence initial={false}>
          {messages.map((m) => (
            <ChatBubble key={m.id} sender={m.sender} content={m.content} />
          ))}

          {/* Typing Indicator */}
          {isTyping && (
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex justify-start mb-6 align-center text-white/40 gap-2 items-center text-sm bg-white/5 px-4 py-2 w-max rounded-full border border-white/5 shadow-2xl">
              <Loader2 className="animate-spin w-4 h-4" /> Thinking...
            </motion.div>
          )}

          {/* Final Result Card Sequence */}
          {isDone && evaluationData && (
            <ResultCard
              score={evaluationData.decision_score}
              recommendation={evaluationData.recommendation}
              reflectionSummary={evaluationData.ai_reflection}
            />
          )}

          {errorText && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-400 text-sm p-4 bg-red-500/10 border border-red-500/20 rounded-xl mt-4">
              {errorText}
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </div>

      {/* Input Overlay Container */}
      <div className="fixed bottom-0 left-0 right-0 w-full flex justify-center z-20 pb-6 pt-12 md:pb-12 px-4 bg-gradient-to-t from-[#0A0A0A] via-[#0A0A0A]/80 to-transparent">
        <form onSubmit={handleSubmit} className="w-full max-w-2xl relative shadow-2xl">
          <AnimatePresence>
            {evaluationData && !isDone && (
              <motion.div
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                className="absolute -top-10 left-0 text-xs font-semibold text-white/50 flex gap-2 w-full justify-between items-center px-2"
              >
                <span className="uppercase tracking-widest">Self Evaluation</span>
                <span>{questionIndex + 1} / {evaluationData.reflection_questions.length}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="relative group overflow-hidden rounded-3xl border border-white/10 hover:border-white/20 transition-all bg-black/40 backdrop-blur-xl">
            <input
              autoFocus
              disabled={isTyping || isDone}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={
                isDone ? "Evaluation complete."
                  : Array.isArray(messages) && messages.length === 0
                    ? "What are you about to do? e.g. I want to buy a new laptop..."
                    : "Type your reflection answer..."
              }
              className="w-full bg-transparent px-6 py-5 text-neutral-100 placeholder:text-neutral-500 placeholder:font-light outline-none disabled:opacity-50"
            />

            {/* Animated send button background pulse */}
            {!isTyping && !isDone && inputValue.trim().length > 0 && (
              <div className="absolute inset-y-0 right-2 w-12 bg-white/5 blur-xl pointer-events-none rounded-r-3xl" />
            )}

            <button
              type="submit"
              disabled={!inputValue.trim() || isTyping || isDone}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-white/10 hover:bg-white text-white/60 hover:text-black transition-all disabled:opacity-30 disabled:hover:bg-white/10 disabled:hover:text-white/60"
            >
              <Send size={18} className="translate-x-[1px]" />
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}

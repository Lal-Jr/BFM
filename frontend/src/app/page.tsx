"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Loader2 } from "lucide-react";
import { ChatBubble } from "@/components/ChatBubble";
import { ResultCard } from "@/components/ResultCard";
import { InsightsDashboard, InsightsData } from "@/components/InsightsDashboard";
import { HistoryPanel, DecisionHistoryItem } from "@/components/HistoryPanel";

type Message = {
  id: string;
  sender: "user" | "ai";
  content: string;
};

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

  // Dashboard States
  const [history, setHistory] = useState<DecisionHistoryItem[]>([]);
  const [insights, setInsights] = useState<InsightsData | null>(null);
  const [isDashboardLoading, setIsDashboardLoading] = useState(true);

  // Auto scroll
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };
  useEffect(() => { scrollToBottom(); }, [messages, isTyping, isDone]);

  // Fetch Dashboard Data
  const fetchDashboardData = useCallback(async () => {
    setIsDashboardLoading(true);
    try {
      const [histRes, insRes] = await Promise.all([
        fetch("/api/history"),
        fetch("/api/insights")
      ]);

      if (histRes.ok && insRes.ok) {
        const histData = await histRes.json();
        const insData = await insRes.json();
        setHistory(histData.history || []);
        setInsights(insData);
      }
    } catch (err) {
      console.error("Failed to load dashboard data", err);
    } finally {
      setIsDashboardLoading(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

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
        // Refresh dashboard to show the newly saved decision
        fetchDashboardData();
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [questionIndex, evaluationData, isDone, fetchDashboardData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const userText = inputValue;
    setInputValue("");
    setErrorText(null);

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
        setQuestionIndex(0);

      } catch (_err) {
        setIsTyping(false);
        setErrorText("Failed to connect to backend. Make sure the Go server is running on localhost:8080.");
      }
      return;
    }

    if (evaluationData && questionIndex < evaluationData.reflection_questions.length) {
      setMessages((prev) => [...prev, { id: crypto.randomUUID(), sender: "user", content: userText }]);
      setQuestionIndex((prev) => prev + 1);
    }
  };

  return (
    <main className="min-h-screen bg-[#0A0A0A] relative overflow-hidden">
      {/* Background gradients */}
      <div className="fixed top-0 w-[600px] h-[600px] bg-purple-500/10 rounded-full blur-[120px] -translate-y-1/2 opacity-50 z-0 pointer-events-none" />
      <div className="fixed top-1/2 -ml-96 w-[600px] h-[600px] bg-blue-500/5 rounded-full blur-[120px] opacity-40 z-0 pointer-events-none" />

      {/* Split Screen Layout */}
      <div className="max-w-[1400px] mx-auto w-full h-screen grid grid-cols-1 lg:grid-cols-2 relative z-10 selection:bg-purple-500/30">

        {/* LEFT PANEL: Chat Interface */}
        <div className="flex flex-col h-[100dvh] relative border-r border-white/5 border-dashed bg-[#0A0A0A]/50 w-full overflow-hidden">

          {/* Header */}
          <div className="p-6 md:p-8 shrink-0 flex items-center justify-between z-20">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-white to-white/60 flex items-center justify-center shadow-[0_0_15px_rgba(255,255,255,0.2)]">
                <span className="text-black font-bold text-xs uppercase tracking-tighter">Bfm</span>
              </div>
              <span className="text-lg font-semibold tracking-tight text-white/90">Buy Filter Machine</span>
            </div>

            {/* Mobile-only trigger placeholder */}
            <div className="lg:hidden text-xs text-neutral-500 uppercase font-semibold">
              Scroll down for Dashboard
            </div>
          </div>

          {!evaluationData && messages.length === 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="flex-1 flex flex-col items-center justify-center p-6 -mt-20 shrink-0"
            >
              <h1 className="text-4xl md:text-5xl lg:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-br from-white to-white/40 mb-3 tracking-tight text-center leading-[1.1]">
                Re-think Everything.
              </h1>
              <p className="text-neutral-400 text-sm md:text-base max-w-[360px] text-center mx-auto">
                Consult your AI assistant to evaluate impulsive purchases and habits before you act.
              </p>
            </motion.div>
          )}

          {/* Chat Messages */}
          <div className="flex-1 overflow-y-auto no-scrollbar pb-32 px-4 md:px-8 pt-4">
            <AnimatePresence initial={false}>
              {messages.map((m) => (
                <ChatBubble key={m.id} sender={m.sender} content={m.content} />
              ))}

              {isTyping && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex justify-start mb-6 align-center text-white/40 gap-2 items-center text-sm bg-white/5 px-4 py-3 w-max rounded-full border border-white/5 backdrop-blur-md">
                  <Loader2 className="animate-spin w-4 h-4 text-white/60" /> Analyzing metrics...
                </motion.div>
              )}

              {isDone && evaluationData && (
                <ResultCard
                  score={evaluationData.decision_score}
                  recommendation={evaluationData.recommendation}
                  reflectionSummary={evaluationData.ai_reflection}
                />
              )}

              {errorText && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-rose-400 text-sm p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl mt-4">
                  {errorText}
                </motion.div>
              )}
            </AnimatePresence>
            <div ref={messagesEndRef} className="h-4" />
          </div>

          {/* Input Area Overlay */}
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-[#0A0A0A] via-[#0A0A0A]/90 to-transparent pt-12 pb-6 md:pb-8 px-4 md:px-8">
            <form onSubmit={handleSubmit} className="w-full relative shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.5)]">
              <AnimatePresence>
                {evaluationData && !isDone && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                    className="absolute -top-10 left-0 text-[11px] font-semibold text-white/40 flex justify-between w-full px-2"
                  >
                    <span className="uppercase tracking-widest border border-white/10 rounded-full px-3 py-1 bg-black/40">Evaluation Phase</span>
                    <span className="flex items-center gap-2">
                      Step {questionIndex + 1} of {evaluationData.reflection_questions.length}
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="relative overflow-hidden rounded-2xl border border-white/10 hover:border-white/20 transition-all bg-white/[0.03] backdrop-blur-xl group focus-within:border-white/30 focus-within:ring-1 focus-within:ring-white/10">
                <input
                  autoFocus
                  disabled={isTyping || isDone}
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder={
                    isDone ? "Evaluation complete. Refresh to start new."
                      : Array.isArray(messages) && messages.length === 0
                        ? "I want to buy..."
                        : "Reply to question..."
                  }
                  className="w-full bg-transparent px-6 py-5 text-neutral-100 placeholder:text-neutral-600 outline-none disabled:opacity-30"
                />
                <button
                  type="submit"
                  disabled={!inputValue.trim() || isTyping || isDone}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 rounded-xl bg-white text-black hover:bg-neutral-200 transition-all disabled:opacity-20 disabled:hover:bg-white disabled:pointer-events-none active:scale-95 flex items-center justify-center shadow-[0_0_15px_rgba(255,255,255,0.4)] disabled:shadow-none"
                >
                  <Send size={16} className="translate-x-[1px] translate-y-[-1px]" />
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* RIGHT PANEL: History & Insights */}
        <div className="w-full h-auto lg:h-[100dvh] flex flex-col p-6 md:p-8 lg:p-10 gap-8 lg:overflow-y-auto no-scrollbar scroll-smooth bg-black/20 pb-20 lg:pb-10">

          {/* Header Title for Right Panel */}
          <div className="flex flex-col gap-1 hidden lg:flex">
            <h2 className="text-2xl font-semibold text-white tracking-tight">Analytics Dashboard</h2>
            <p className="text-sm text-neutral-500">Live evaluation insights tracked securely in PostgreSQL.</p>
          </div>

          <div className="flex flex-col gap-8 w-full max-w-xl xl:max-w-2xl mx-auto lg:mx-0">

            {/* Core Metrics */}
            <div className="flex flex-col gap-3">
              <h3 className="text-xs uppercase tracking-widest text-neutral-500 font-bold ml-1">Behavioral Insights</h3>
              <InsightsDashboard data={insights} isLoading={isDashboardLoading} />
            </div>

            {/* Recent History */}
            <div className="flex flex-col gap-3 flex-1 min-h-[400px]">
              <h3 className="text-xs uppercase tracking-widest text-neutral-500 font-bold ml-1">Decision Timeline</h3>
              <HistoryPanel history={history} isLoading={isDashboardLoading} />
            </div>

          </div>

        </div>

      </div>
    </main>
  );
}
